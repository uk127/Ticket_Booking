const { getDB } = require('../db/connection');
const { ObjectId } = require('mongodb');
const { VALID_CATEGORIES } = require('../models');

const EVENTS_COLLECTION = 'events';

const normalizeEvent = (doc) => ({
  _id: doc._id,
  eventCode: doc.eventCode,
  name: doc.name,
  venue: doc.venue,
  category: doc.category,
  dateTime: doc.dateTime,
  price: doc.price,
  seatsAvailable: doc.seatsAvailable,
  imageUrl: doc.imageUrl || null,
  createdAt: doc.createdAt,
  updatedAt: doc.updatedAt,
});

const createEvent = async (input) => {
  const db = getDB();
  const {
    eventCode,
    name,
    venue,
    category,
    dateTime,
    price,
    seatsAvailable,
    imageUrl,
  } = input;

  const existing = await db.collection(EVENTS_COLLECTION).findOne({ eventCode });
  if (existing) {
    const err = new Error(`Event code "${eventCode}" already exists`);
    err.statusCode = 409;
    throw err;
  }

  if (!VALID_CATEGORIES.includes(category)) {
    const err = new Error(`Invalid category. Must be one of: ${VALID_CATEGORIES.join(', ')}`);
    err.statusCode = 400;
    throw err;
  }

  if (typeof price !== 'number' || price < 0) {
    const err = new Error('Price must be a non-negative number');
    err.statusCode = 400;
    throw err;
  }
  if (!Number.isInteger(seatsAvailable) || seatsAvailable < 0) {
    const err = new Error('Seats available must be a whole number >= 0');
    err.statusCode = 400;
    throw err;
  }

  if (imageUrl !== undefined && imageUrl !== null && typeof imageUrl !== 'string') {
    const err = new Error('Image URL must be a string');
    err.statusCode = 400;
    throw err;
  }

  const dt = new Date(dateTime);
  if (isNaN(dt.getTime())) {
    const err = new Error('Invalid date/time');
    err.statusCode = 400;
    throw err;
  }

  const now = new Date();
  const eventDoc = {
    eventCode,
    name,
    venue,
    category,
    dateTime: dt,
    price,
    seatsAvailable,
    imageUrl: imageUrl || null,
    createdAt: now,
    updatedAt: now,
  };

  const result = await db.collection(EVENTS_COLLECTION).insertOne(eventDoc);
  return { ...eventDoc, _id: result.insertedId };
};

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const getEvents = async (filters, page = 1, limit = 10) => {
  const db = getDB();
  const now = new Date();
  const safePage = Math.max(1, page);
  const safeLimit = Math.min(100, Math.max(1, limit));

  const query = {
    dateTime: { $gte: now },
  };

  if (filters.name) {
    query.name = { $regex: escapeRegex(String(filters.name)), $options: 'i' };
  }
  if (filters.venue) {
    query.venue = { $regex: escapeRegex(String(filters.venue)), $options: 'i' };
  }
  if (filters.category) {
    query.category = filters.category;
  }
  if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
    query.price = {};
    if (filters.minPrice !== undefined) query.price.$gte = filters.minPrice;
    if (filters.maxPrice !== undefined) query.price.$lte = filters.maxPrice;
  }
  if (filters.minDate) {
    const minDt = new Date(filters.minDate);
    if (!Number.isNaN(minDt.getTime()) && minDt > now) {
      query.dateTime.$gte = minDt;
    }
  }
  if (filters.maxDate) {
    const raw = String(filters.maxDate);
    const maxDt = /^\d{4}-\d{2}-\d{2}$/.test(raw)
      ? new Date(`${raw}T23:59:59.999Z`)
      : new Date(raw);
    if (!Number.isNaN(maxDt.getTime())) {
      query.dateTime.$lte = maxDt;
    }
  }

  const skip = (safePage - 1) * safeLimit;

  const [events, total] = await Promise.all([
    db.collection(EVENTS_COLLECTION)
      .find(query)
      .sort({ dateTime: 1 })
      .skip(skip)
      .limit(safeLimit)
      .toArray(),
    db.collection(EVENTS_COLLECTION).countDocuments(query),
  ]);

  return {
    events: events.map(normalizeEvent),
    total,
    page: safePage,
    limit: safeLimit,
  };
};

const getEventById = async (id) => {
  const db = getDB();
  let _id;
  try {
    _id = new ObjectId(id);
  } catch {
    return null;
  }

  const doc = await db.collection(EVENTS_COLLECTION).findOne({ _id });
  return doc ? normalizeEvent(doc) : null;
};

const updateEvent = async (id, input) => {
  const db = getDB();
  let _id;
  try {
    _id = new ObjectId(id);
  } catch {
    return null;
  }

  const existing = await db.collection(EVENTS_COLLECTION).findOne({ _id });
  if (!existing) return null;

  if (input.eventCode && input.eventCode !== existing.eventCode) {
    const conflict = await db.collection(EVENTS_COLLECTION).findOne({ eventCode: input.eventCode });
    if (conflict) {
      const err = new Error(`Event code "${input.eventCode}" already exists`);
      err.statusCode = 409;
      throw err;
    }
  }

  if (input.category && !VALID_CATEGORIES.includes(input.category)) {
    const err = new Error(`Invalid category. Must be one of: ${VALID_CATEGORIES.join(', ')}`);
    err.statusCode = 400;
    throw err;
  }

  const update = { $set: { updatedAt: new Date() } };
  if (input.eventCode !== undefined) update.$set.eventCode = input.eventCode;
  if (input.name !== undefined) update.$set.name = input.name;
  if (input.venue !== undefined) update.$set.venue = input.venue;
  if (input.category !== undefined) update.$set.category = input.category;
  if (input.dateTime !== undefined) {
    const dt = new Date(input.dateTime);
    if (isNaN(dt.getTime())) {
      const err = new Error('Invalid date/time');
      err.statusCode = 400;
      throw err;
    }
    update.$set.dateTime = dt;
  }
  if (input.price !== undefined) {
    if (typeof input.price !== 'number' || input.price < 0) {
      const err = new Error('Price must be a non-negative number');
      err.statusCode = 400;
      throw err;
    }
    update.$set.price = input.price;
  }
  if (input.seatsAvailable !== undefined) {
    if (!Number.isInteger(input.seatsAvailable) || input.seatsAvailable < 0) {
      const err = new Error('Seats available must be a whole number >= 0');
      err.statusCode = 400;
      throw err;
    }
    update.$set.seatsAvailable = input.seatsAvailable;
  }
  if (input.imageUrl !== undefined) {
    if (input.imageUrl !== null && typeof input.imageUrl !== 'string') {
      const err = new Error('Image URL must be a string');
      err.statusCode = 400;
      throw err;
    }
    update.$set.imageUrl = input.imageUrl || null;
  }

  await db.collection(EVENTS_COLLECTION).updateOne({ _id }, update);
  return getEventById(id);
};

const deleteEvent = async (id) => {
  const db = getDB();
  let _id;
  try {
    _id = new ObjectId(id);
  } catch {
    return false;
  }

  const result = await db.collection(EVENTS_COLLECTION).deleteOne({ _id });
  return result.deletedCount === 1;
};

const addSeats = async (id, seats) => {
  const db = getDB();
  let _id;
  try {
    _id = new ObjectId(id);
  } catch {
    return null;
  }

  if (!Number.isInteger(seats) || seats < 1) {
    const err = new Error('Seats must be a whole number >= 1');
    err.statusCode = 400;
    throw err;
  }

  const event = await getEventById(id);
  if (!event) return null;

  await db.collection(EVENTS_COLLECTION).updateOne(
    { _id },
    { $set: { seatsAvailable: event.seatsAvailable + seats, updatedAt: new Date() } }
  );
  return getEventById(id);
};

const decreaseSeats = async (id, tickets) => {
  const db = getDB();
  let _id;
  try {
    _id = new ObjectId(id);
  } catch {
    return false;
  }

  const result = await db.collection(EVENTS_COLLECTION).updateOne(
    { _id, seatsAvailable: { $gte: tickets } },
    { $inc: { seatsAvailable: -tickets }, $set: { updatedAt: new Date() } }
  );
  return result.modifiedCount === 1;
};

const increaseSeats = async (id, tickets) => {
  const db = getDB();
  let _id;
  try {
    _id = new ObjectId(id);
  } catch {
    return;
  }

  await db.collection(EVENTS_COLLECTION).updateOne(
    { _id },
    { $inc: { seatsAvailable: tickets }, $set: { updatedAt: new Date() } }
  );
};

const generateNextEventCode = async () => {
    const db = getDB();

    // Fetch existing event codes
    const events = await db.collection("events")
        .find({}, { projection: { eventCode: 1, _id: 0 } })
        .toArray();

    // Extract numbers from valid EVT codes
    const numbers = events.map(event => {
        const match = event.eventCode?.match(/^EVT(\d+)[A-Z]?$/);
        return match ? Number(match[1]) : 0;
    });

    // Find the highest number and increment
    const nextNumber = Math.max(0, ...numbers) + 1;

    // Generate the next event code
    return `EVT${String(nextNumber).padStart(3, "0")}`;
};


module.exports = {
  createEvent,
  getEvents,
  getEventById,
  updateEvent,
  deleteEvent,
  addSeats,
  decreaseSeats,
  increaseSeats,
  generateNextEventCode
};

