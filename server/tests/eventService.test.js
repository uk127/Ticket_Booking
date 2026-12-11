const { connectTestDB, disconnectTestDB } = require('./helpers/dbHelper');
const { ObjectId } = require('mongodb');
const {
  createEvent,
  getEvents,
  getEventById,
  updateEvent,
  deleteEvent,
  addSeats,
  decreaseSeats,
  increaseSeats,
} = require('../src/services/eventService');
const { getDB } = require('../src/db/connection');

const baseEvent = {
  eventCode: 'EVT001',
  name: 'Rock Concert',
  venue: 'Madison Square Garden',
  category: 'concert',
  dateTime: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
  price: 50,
  seatsAvailable: 100,
};

describe('Event Service', () => {
  beforeAll(async () => {
    await connectTestDB();
  });
  afterAll(async () => {
    await disconnectTestDB();
  });

  beforeEach(async () => {
    const db = getDB();
    await db.collection('events').deleteMany({});
  });

  describe('createEvent', () => {
    it('should create a new event', async () => {
      const event = await createEvent(baseEvent);
      expect(event._id).toBeDefined();
      expect(event.eventCode).toBe('EVT001');
      expect(event.seatsAvailable).toBe(100);
    });

    it('should reject duplicate event code', async () => {
      await createEvent(baseEvent);
      await expect(createEvent(baseEvent)).rejects.toThrow('already exists');
    });

    it('should reject invalid category', async () => {
      await expect(
        createEvent({ ...baseEvent, eventCode: 'EVT002', category: 'invalid' })
      ).rejects.toThrow('Invalid category');
    });

    it('should reject negative price', async () => {
      await expect(
        createEvent({ ...baseEvent, eventCode: 'EVT002', price: -10 })
      ).rejects.toThrow('Price');
    });

    it('should reject non-integer seats', async () => {
      await expect(
        createEvent({ ...baseEvent, eventCode: 'EVT002', seatsAvailable: 10.5 })
      ).rejects.toThrow('Seats available');
    });
  });

  describe('getEvents', () => {
    it('should return only upcoming events', async () => {
      await createEvent(baseEvent);
      const pastEvent = { ...baseEvent, eventCode: 'PAST001', dateTime: new Date(Date.now() - 86400000).toISOString() };
      await createEvent(pastEvent);

      const result = await getEvents({}, 1, 10);
      expect(result.events.length).toBe(1);
      expect(result.events[0].eventCode).toBe('EVT001');
    });

    it('should filter by name', async () => {
      await createEvent(baseEvent);
      await createEvent({ ...baseEvent, eventCode: 'EVT002', name: 'Jazz Night' });
      const result = await getEvents({ name: 'Rock' }, 1, 10);
      expect(result.events.length).toBe(1);
      expect(result.events[0].name).toBe('Rock Concert');
    });

    it('should filter by category', async () => {
      await createEvent(baseEvent);
      await createEvent({ ...baseEvent, eventCode: 'EVT002', category: 'sports' });
      const result = await getEvents({ category: 'sports' }, 1, 10);
      expect(result.events.length).toBe(1);
      expect(result.events[0].category).toBe('sports');
    });

    it('should filter by price range', async () => {
      await createEvent(baseEvent);
      await createEvent({ ...baseEvent, eventCode: 'EVT002', price: 200 });
      const result = await getEvents({ minPrice: 100, maxPrice: 300 }, 1, 10);
      expect(result.events.length).toBe(1);
      expect(result.events[0].price).toBe(200);
    });

    it('should paginate', async () => {
      for (let i = 1; i <= 5; i++) {
        await createEvent({ ...baseEvent, eventCode: 'EVT' + i.toString().padStart(3, '0') });
      }
      const result = await getEvents({}, 1, 3);
      expect(result.events.length).toBe(3);
      expect(result.total).toBe(5);
    });
  });

  describe('getEventById', () => {
    it('should return event by id', async () => {
      const created = await createEvent(baseEvent);
      const found = await getEventById(created._id.toString());
      expect(found).not.toBeNull();
      expect(found.eventCode).toBe('EVT001');
    });

    it('should return null for invalid id', async () => {
      const found = await getEventById('invalid-id');
      expect(found).toBeNull();
    });
  });

  describe('updateEvent', () => {
    it('should update event details', async () => {
      const created = await createEvent(baseEvent);
      const updated = await updateEvent(created._id.toString(), { name: 'Updated Concert' });
      expect(updated.name).toBe('Updated Concert');
      expect(updated.eventCode).toBe('EVT001');
    });

    it('should reject duplicate event code on update', async () => {
      await createEvent(baseEvent);
      const second = await createEvent({ ...baseEvent, eventCode: 'EVT002' });
      await expect(
        updateEvent(second._id.toString(), { eventCode: 'EVT001' })
      ).rejects.toThrow('already exists');
    });

    it('should return null for missing event', async () => {
      const updated = await updateEvent(new ObjectId().toString(), { name: 'X' });
      expect(updated).toBeNull();
    });
  });

  describe('deleteEvent', () => {
    it('should delete an event', async () => {
      const created = await createEvent(baseEvent);
      const deleted = await deleteEvent(created._id.toString());
      expect(deleted).toBe(true);
      const found = await getEventById(created._id.toString());
      expect(found).toBeNull();
    });
  });

  describe('addSeats', () => {
    it('should add seats to an event', async () => {
      const created = await createEvent(baseEvent);
      const updated = await addSeats(created._id.toString(), 50);
      expect(updated.seatsAvailable).toBe(150);
    });

    it('should reject invalid seats', async () => {
      const created = await createEvent(baseEvent);
      await expect(addSeats(created._id.toString(), 0)).rejects.toThrow('Seats must be a whole number >= 1');
    });
  });

  describe('decreaseSeats / increaseSeats', () => {
    it('should decrease and increase seats atomically', async () => {
      const created = await createEvent(baseEvent);
      const ok = await decreaseSeats(created._id.toString(), 10);
      expect(ok).toBe(true);

      const event = await getEventById(created._id.toString());
      expect(event.seatsAvailable).toBe(90);

      await increaseSeats(created._id.toString(), 10);
      const event2 = await getEventById(created._id.toString());
      expect(event2.seatsAvailable).toBe(100);
    });

    it('should fail to decrease seats when not enough available', async () => {
      const created = await createEvent(baseEvent);
      const ok = await decreaseSeats(created._id.toString(), 200);
      expect(ok).toBe(false);
    });
  });
});
