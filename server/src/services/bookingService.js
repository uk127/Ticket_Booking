const { getDB } = require('../db/connection');
const { ObjectId } = require('mongodb');
const { decreaseSeats, increaseSeats, getEventById } = require('./eventService');

const BOOKINGS_COLLECTION = 'bookings';

const normalizeBooking = (doc) => ({
  _id: doc._id,
  userId: doc.userId,
  eventId: doc.eventId,
  tickets: doc.tickets,
  totalPrice: doc.totalPrice,
  bookedAt: doc.bookedAt,
  status: doc.status,
});

const createBooking = async (userId, eventId, tickets) => {
  const db = getDB();

  if (!Number.isInteger(tickets) || tickets < 1) {
    const err = new Error('Tickets must be a whole number of at least 1');
    err.statusCode = 400;
    throw err;
  }

  let event;
  try {
    event = await getEventById(eventId);
  } catch {
    event = null;
  }
  if (!event) {
    const err = new Error('Event not found');
    err.statusCode = 404;
    throw err;
  }

  // No past events
  const eventDate = new Date(event.dateTime);
  if (eventDate < new Date()) {
    const err = new Error('Cannot book tickets for a past event');
    err.statusCode = 400;
    throw err;
  }

  // Sold out
  if (event.seatsAvailable < tickets) {
    const err = new Error('Not enough seats available');
    err.statusCode = 400;
    throw err;
  }

  const totalPrice = Math.round(event.price * tickets * 100) / 100;
  const bookedAt = new Date();

  const bookingDoc = {
    userId: new ObjectId(userId),
    eventId: new ObjectId(eventId),
    tickets,
    totalPrice,
    bookedAt,
    status: 'confirmed',
  };

  // Decrease seats atomically
  const seatsDecreased = await decreaseSeats(eventId, tickets);
  if (!seatsDecreased) {
    const err = new Error('Not enough seats available (concurrent booking)');
    err.statusCode = 400;
    throw err;
  }

  try {
    const result = await db.collection(BOOKINGS_COLLECTION).insertOne(bookingDoc);
    return { ...bookingDoc, _id: result.insertedId, id: result.insertedId.toString() };
  } catch (err) {
    await increaseSeats(eventId, tickets);
    throw err;
  }
};

const getMyBookings = async (userId, page, limit) => {
  const db = getDB();
  let uid;
  try {
    uid = new ObjectId(userId);
  } catch {
    return { bookings: [], total: 0, page, limit };
  }

  const skip = (page - 1) * limit;
  const [bookings, total] = await Promise.all([
    db.collection(BOOKINGS_COLLECTION)
      .find({ userId: uid })
      .sort({ bookedAt: -1 })
      .skip(skip)
      .limit(limit)
      .toArray(),
    db.collection(BOOKINGS_COLLECTION).countDocuments({ userId: uid }),
  ]);

  // Enrich with event details
  const enriched = [];
  for (const b of bookings) {
    const event = await getEventById(b.eventId.toString());
    enriched.push({
      ...normalizeBooking(b),
      id: b._id.toString(),
      event,
    });
  }

  return { bookings: enriched, total, page, limit };
};

const getBookingById = async (id) => {
  const db = getDB();
  let _id;
  try {
    _id = new ObjectId(id);
  } catch {
    return null;
  }

  const b = await db.collection(BOOKINGS_COLLECTION).findOne({ _id });
  if (!b) return null;

  const event = await getEventById(b.eventId.toString());
  return {
    ...normalizeBooking(b),
    id: b._id.toString(),
    event,
  };
};

const cancelBooking = async (id, userId) => {
  const db = getDB();
  let _id;
  let uid;
  try {
    _id = new ObjectId(id);
    uid = new ObjectId(userId);
  } catch {
    const err = new Error('Invalid booking or user id');
    err.statusCode = 400;
    throw err;
  }

  const booking = await db.collection(BOOKINGS_COLLECTION).findOne({ _id });
  if (!booking) {
    const err = new Error('Booking not found');
    err.statusCode = 404;
    throw err;
  }

  // Only the user who made it
  if (booking.userId.toString() !== uid.toString()) {
    const err = new Error('You can only cancel your own bookings');
    err.statusCode = 403;
    throw err;
  }

  // Already cancelled
  if (booking.status === 'cancelled') {
    const err = new Error('Booking is already cancelled');
    err.statusCode = 400;
    throw err;
  }

  // Only before event starts
  const event = await getEventById(booking.eventId.toString());
  if (!event) {
    const err = new Error('Event not found');
    err.statusCode = 404;
    throw err;
  }
  const eventDate = new Date(event.dateTime);
  if (eventDate < new Date()) {
    const err = new Error('Cannot cancel a booking after the event has started');
    err.statusCode = 400;
    throw err;
  }

  // Mark cancelled and return seats
  await db.collection(BOOKINGS_COLLECTION).updateOne(
    { _id },
    { $set: { status: 'cancelled' } }
  );
  await increaseSeats(booking.eventId.toString(), booking.tickets);

  return { ...booking, status: 'cancelled', id: booking._id.toString() };
};

module.exports = {
  createBooking,
  getMyBookings,
  getBookingById,
  cancelBooking,
};
