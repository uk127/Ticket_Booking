const request = require('supertest');
const { connectTestDB, disconnectTestDB } = require('./helpers/dbHelper');
const { getDB } = require('../src/db/connection');
const { ObjectId } = require('mongodb');
const { app } = require('../server');

let adminToken;
let userToken;
let userId;
let eventId;

beforeAll(async () => {
  await connectTestDB();
  const db = getDB();
  const bcrypt = require('bcryptjs');

  const adminPass = await bcrypt.hash('admin123', 10);
  const adminRes = await db.collection('users').insertOne({
    name: 'Admin',
    email: 'admin@api.test',
    password: adminPass,
    role: 'admin',
    createdAt: new Date(),
  });
  const adminId = adminRes.insertedId.toString();

  const userPass = await bcrypt.hash('user123', 10);
  const userRes = await db.collection('users').insertOne({
    name: 'Regular User',
    email: 'user@api.test',
    password: userPass,
    role: 'user',
    createdAt: new Date(),
  });
  userId = userRes.insertedId.toString();

  const signToken = require('../src/utils/jwt').signToken;
  adminToken = signToken({ userId: adminId, email: 'admin@api.test', role: 'admin' });
  userToken = signToken({ userId, email: 'user@api.test', role: 'user' });

  const eventRes = await db.collection('events').insertOne({
    eventCode: 'API-EVT-001',
    name: 'API Concert',
    venue: 'API Venue',
    category: 'concert',
    dateTime: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    price: 50,
    seatsAvailable: 10,
    createdAt: new Date(),
    updatedAt: new Date(),
  });
  eventId = eventRes.insertedId.toString();
});

afterAll(async () => {
  await disconnectTestDB();
});

beforeEach(async () => {
  const db = getDB();
  await db.collection('events').updateOne(
    { _id: new ObjectId(eventId) },
    { $set: { seatsAvailable: 10 } }
  );
  await db.collection('bookings').deleteMany({});
});

describe('API Endpoints', () => {
  describe('POST /api/auth/register', () => {
    it('should register a new user', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ name: 'New', email: 'new@api.test', password: 'pass123' });
      expect(res.status).toBe(201);
      expect(res.body.token).toBeDefined();
      expect(res.body.user.email).toBe('new@api.test');
    });

    it('should reject duplicate email', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ name: 'Dup2', email: 'user@api.test', password: 'pass123' });
      expect(res.status).toBe(409);
    });

    it('should ignore role field on public registration and assign user role', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ name: 'Escalation', email: 'esc@api.test', password: 'pass123', role: 'admin' });
      expect(res.status).toBe(201);
      expect(res.body.user.role).toBe('user');
    });
  });

  describe('POST /api/auth/login', () => {
    it('should login and return a token', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'user@api.test', password: 'user123' });
      expect(res.status).toBe(200);
      expect(res.body.token).toBeDefined();
    });

    it('should reject wrong password', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'user@api.test', password: 'wrong' });
      expect(res.status).toBe(401);
    });
  });

  describe('GET /api/events', () => {
    it('should list upcoming events', async () => {
      const res = await request(app).get('/api/events');
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.events)).toBe(true);
      expect(res.body.events.length).toBeGreaterThan(0);
    });
  });

  describe('POST /api/events (admin)', () => {
    it('should create an event (admin)', async () => {
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', 'Bearer ' + adminToken)
        .send({
          eventCode: 'API-EVT-002',
          name: 'New Event',
          venue: 'Venue',
          category: 'concert',
          dateTime: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
          price: 30,
          seatsAvailable: 20,
        });
      expect(res.status).toBe(201);
      expect(res.body.event.eventCode).toBe('API-EVT-002');
    });

    it('should reject non-admin', async () => {
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', 'Bearer ' + userToken)
        .send({ eventCode: 'X', name: 'X', venue: 'X', category: 'concert', dateTime: new Date().toISOString(), price: 1, seatsAvailable: 1 });
      expect(res.status).toBe(403);
    });

    it('should reject duplicate event code', async () => {
      const res = await request(app)
        .post('/api/events')
        .set('Authorization', 'Bearer ' + adminToken)
        .send({
          eventCode: 'API-EVT-001',
          name: 'Dup',
          venue: 'V',
          category: 'concert',
          dateTime: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
          price: 1,
          seatsAvailable: 1,
        });
      expect(res.status).toBe(409);
    });
  });

  describe('POST /api/events/:id/book', () => {
    it('should book tickets and reduce seats', async () => {
      const res = await request(app)
        .post('/api/events/' + eventId + '/book')
        .set('Authorization', 'Bearer ' + userToken)
        .send({ tickets: 2 });
      expect(res.status).toBe(201);
      expect(res.body.booking.totalPrice).toBe(100);

      const db = getDB();
      const event = await db.collection('events').findOne({ _id: new ObjectId(eventId) });
      expect(event.seatsAvailable).toBe(8);
    });

    it('should reject booking more than available', async () => {
      const res = await request(app)
        .post('/api/events/' + eventId + '/book')
        .set('Authorization', 'Bearer ' + userToken)
        .send({ tickets: 100 });
      expect(res.status).toBe(400);
    });

    it('should require authentication', async () => {
      const res = await request(app)
        .post('/api/events/' + eventId + '/book')
        .send({ tickets: 1 });
      expect(res.status).toBe(401);
    });
  });

  describe('POST /api/events/:id/add-seats (admin)', () => {
    it('should add seats (admin)', async () => {
      const res = await request(app)
        .post('/api/events/' + eventId + '/add-seats')
        .set('Authorization', 'Bearer ' + adminToken)
        .send({ seats: 5 });
      expect(res.status).toBe(200);
      expect(res.body.event.seatsAvailable).toBe(15);
    });

    it('should reject non-admin', async () => {
      const res = await request(app)
        .post('/api/events/' + eventId + '/add-seats')
        .set('Authorization', 'Bearer ' + userToken)
        .send({ seats: 5 });
      expect(res.status).toBe(403);
    });
  });

  describe('GET /api/bookings/me', () => {
    it('should return user bookings', async () => {
      await request(app)
        .post('/api/events/' + eventId + '/book')
        .set('Authorization', 'Bearer ' + userToken)
        .send({ tickets: 2 });

      const res = await request(app)
        .get('/api/bookings/me')
        .set('Authorization', 'Bearer ' + userToken);
      expect(res.status).toBe(200);
      expect(res.body.bookings.length).toBe(1);
      expect(res.body.bookings[0].tickets).toBe(2);
    });
  });

  describe('POST /api/bookings/:id/cancel', () => {
    it('should cancel a booking and return seats', async () => {
      const bookRes = await request(app)
        .post('/api/events/' + eventId + '/book')
        .set('Authorization', 'Bearer ' + userToken)
        .send({ tickets: 2 });
      const bookingId = bookRes.body.booking.id;

      const res = await request(app)
        .post('/api/bookings/' + bookingId + '/cancel')
        .set('Authorization', 'Bearer ' + userToken);
      expect(res.status).toBe(200);
      expect(res.body.booking.status).toBe('cancelled');

      const db = getDB();
      const event = await db.collection('events').findOne({ _id: new ObjectId(eventId) });
      expect(event.seatsAvailable).toBe(10);
    });

    it('should not allow cancelling twice', async () => {
      const bookRes = await request(app)
        .post('/api/events/' + eventId + '/book')
        .set('Authorization', 'Bearer ' + userToken)
        .send({ tickets: 2 });
      const bookingId = bookRes.body.booking.id;

      await request(app)
        .post('/api/bookings/' + bookingId + '/cancel')
        .set('Authorization', 'Bearer ' + userToken);

      const res = await request(app)
        .post('/api/bookings/' + bookingId + '/cancel')
        .set('Authorization', 'Bearer ' + userToken);
      expect(res.status).toBe(400);
    });
  });

  describe('PUT /api/events/:id (admin)', () => {
    it('should update an event (admin)', async () => {
      const res = await request(app)
        .put('/api/events/' + eventId)
        .set('Authorization', 'Bearer ' + adminToken)
        .send({ name: 'Updated API Concert' });
      expect(res.status).toBe(200);
      expect(res.body.event.name).toBe('Updated API Concert');
    });
  });

  describe('DELETE /api/events/:id (admin)', () => {
    it('should delete an event (admin)', async () => {
      const db = getDB();
      const delEvent = await db.collection('events').insertOne({
        eventCode: 'TO-DELETE',
        name: 'To Delete',
        venue: 'V',
        category: 'concert',
        dateTime: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
        price: 10,
        seatsAvailable: 5,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      const res = await request(app)
        .delete('/api/events/' + delEvent.insertedId.toString())
        .set('Authorization', 'Bearer ' + adminToken);
      expect(res.status).toBe(200);
    });
  });

  describe('GET /api/events/search', () => {
    it('should filter by category via query', async () => {
      const res = await request(app)
        .get('/api/events')
        .query({ category: 'concert' });
      expect(res.status).toBe(200);
      expect(res.body.events.every((e) => e.category === 'concert')).toBe(true);
    });

    it('should safely handle regex special characters in name search', async () => {
      const res = await request(app)
        .get('/api/events')
        .query({ name: 'API (' });
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.events)).toBe(true);
    });
  });

  describe('Unknown API route', () => {
    it('should return 404 JSON for unknown /api route', async () => {
      const res = await request(app).get('/api/unknown-route');
      expect(res.status).toBe(404);
      expect(res.body.error).toBe('API endpoint not found');
    });
  });
});

