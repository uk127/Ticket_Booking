const { connectTestDB, disconnectTestDB } = require('./helpers/dbHelper');
const { createBooking, getMyBookings, getBookingById, cancelBooking } = require('../src/services/bookingService');
const { registerUser } = require('../src/services/authService');
const { createEvent, getEventById } = require('../src/services/eventService');
const { getDB } = require('../src/db/connection');

const futureDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

const createTestUser = async () => {
  const result = await registerUser({
    name: 'Test User',
    email: 'test@example.com',
    password: 'password123',
  });
  return result.user.id;
};

const createTestEvent = async (seatsAvailable = 10, price = 50) => {
  const event = await createEvent({
    eventCode: 'EVT' + Math.floor(Math.random() * 10000),
    name: 'Test Event',
    venue: 'Test Venue',
    category: 'concert',
    dateTime: futureDate,
    price,
    seatsAvailable,
  });
  return event._id.toString();
};

describe('Booking Service', () => {
  beforeAll(async () => {
    await connectTestDB();
  });
  afterAll(async () => {
    await disconnectTestDB();
  });

  beforeEach(async () => {
    const db = getDB();
    await db.collection('users').deleteMany({});
    await db.collection('events').deleteMany({});
    await db.collection('bookings').deleteMany({});
  });

  describe('createBooking', () => {
    it('should create a booking and reduce seats', async () => {
      const userId = await createTestUser();
      const eventId = await createTestEvent(10, 50);

      const booking = await createBooking(userId, eventId, 2);
      expect(booking.status).toBe('confirmed');
      expect(booking.tickets).toBe(2);
      expect(booking.totalPrice).toBe(100);
      expect(booking.bookedAt).toBeDefined();

      const event = await getEventById(eventId);
      expect(event.seatsAvailable).toBe(8);
    });

    it('should reject booking more than available seats', async () => {
      const userId = await createTestUser();
      const eventId = await createTestEvent(2, 50);

      await expect(createBooking(userId, eventId, 5)).rejects.toThrow('Not enough seats');
    });

    it('should reject ticket count less than 1', async () => {
      const userId = await createTestUser();
      const eventId = await createTestEvent(10, 50);

      await expect(createBooking(userId, eventId, 0)).rejects.toThrow('at least 1');
    });

    it('should reject booking a past event', async () => {
      const userId = await createTestUser();
      const pastEvent = await createEvent({
        eventCode: 'PAST-EVT',
        name: 'Past Event',
        venue: 'Venue',
        category: 'concert',
        dateTime: new Date(Date.now() - 86400000).toISOString(),
        price: 50,
        seatsAvailable: 10,
      });

      await expect(createBooking(userId, pastEvent._id.toString(), 1)).rejects.toThrow('past event');
    });

    it('should reject non-existent event', async () => {
      const userId = await createTestUser();
      await expect(createBooking(userId, '000000000000000000000000', 1)).rejects.toThrow('Event not found');
    });
  });

  describe('getMyBookings', () => {
    it('should return only the user bookings', async () => {
      const userId = await createTestUser();
      const eventId = await createTestEvent(10, 50);

      await createBooking(userId, eventId, 2);

      const user2 = await registerUser({ name: 'U2', email: 'u2@example.com', password: 'pw' });
      await createBooking(user2.user.id, eventId, 1);

      const result = await getMyBookings(userId, 1, 10);
      expect(result.bookings.length).toBe(1);
      expect(result.bookings[0].tickets).toBe(2);
    });
  });

  describe('cancelBooking', () => {
    it('should cancel a booking and return seats', async () => {
      const userId = await createTestUser();
      const eventId = await createTestEvent(10, 50);

      const booking = await createBooking(userId, eventId, 2);
      const cancelled = await cancelBooking(booking.id, userId);

      expect(cancelled.status).toBe('cancelled');

      const event = await getEventById(eventId);
      expect(event.seatsAvailable).toBe(10);
    });

    it('should not allow cancelling another user booking', async () => {
      const userId = await createTestUser();
      const user2 = await registerUser({ name: 'U2', email: 'u2@example.com', password: 'pw' });
      const eventId = await createTestEvent(10, 50);

      const booking = await createBooking(userId, eventId, 2);
      await expect(cancelBooking(booking.id, user2.user.id)).rejects.toThrow('your own bookings');
    });

    it('should not allow cancelling twice', async () => {
      const userId = await createTestUser();
      const eventId = await createTestEvent(10, 50);

      const booking = await createBooking(userId, eventId, 2);
      await cancelBooking(booking.id, userId);
      await expect(cancelBooking(booking.id, userId)).rejects.toThrow('already cancelled');
    });

    it('should not allow cancelling after event started', async () => {
      const userId = await createTestUser();
      const pastEvent = await createEvent({
        eventCode: 'STARTED-EVT',
        name: 'Started Event',
        venue: 'Venue',
        category: 'concert',
        dateTime: new Date(Date.now() - 86400000).toISOString(),
        price: 50,
        seatsAvailable: 10,
      });

      // Insert a confirmed booking directly (bypassing createBooking's past-event guard)
      const db = getDB();
      const bookingId = new (require('mongodb').ObjectId)();
      await db.collection('bookings').insertOne({
        _id: bookingId,
        userId: new (require('mongodb').ObjectId)(userId),
        eventId: new (require('mongodb').ObjectId)(pastEvent._id.toString()),
        tickets: 1,
        totalPrice: 50,
        bookedAt: new Date(),
        status: 'confirmed',
      });

      await expect(cancelBooking(bookingId.toString(), userId)).rejects.toThrow('started');
    });
  });
});
