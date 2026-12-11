const { connectTestDB, disconnectTestDB } = require('./helpers/dbHelper');
const { registerUser, loginUser, getUserById, seedAdminIfMissing } = require('../src/services/authService');
const { getDB } = require('../src/db/connection');
const { ObjectId } = require('mongodb');

describe('Auth Service', () => {
  beforeAll(async () => {
    await connectTestDB();
  });
  afterAll(async () => {
    await disconnectTestDB();
  });

  beforeEach(async () => {
    const db = getDB();
    await db.collection('users').deleteMany({});
  });

  describe('registerUser', () => {
    it('should register a new user and return a token', async () => {
      const result = await registerUser({
        name: 'John Doe',
        email: 'john@example.com',
        password: 'password123',
        role: 'user',
      });

      expect(result.token).toBeDefined();
      expect(result.user.email).toBe('john@example.com');
      expect(result.user.role).toBe('user');
      expect(result.user.id).toBeDefined();
    });

    it('should reject registration with duplicate email', async () => {
      await registerUser({
        name: 'John Doe',
        email: 'john@example.com',
        password: 'password123',
      });

      await expect(
        registerUser({
          name: 'John Doe 2',
          email: 'john@example.com',
          password: 'password123',
        })
      ).rejects.toThrow('Email already registered');
    });

    it('should default role to user', async () => {
      const result = await registerUser({
        name: 'Jane',
        email: 'jane@example.com',
        password: 'password123',
      });
      expect(result.user.role).toBe('user');
    });
  });

  describe('loginUser', () => {
    it('should login with valid credentials and return a token', async () => {
      await registerUser({
        name: 'John Doe',
        email: 'john@example.com',
        password: 'password123',
      });

      const result = await loginUser({
        email: 'john@example.com',
        password: 'password123',
      });

      expect(result.token).toBeDefined();
      expect(result.user.email).toBe('john@example.com');
    });

    it('should reject invalid password', async () => {
      await registerUser({
        name: 'John Doe',
        email: 'john@example.com',
        password: 'password123',
      });

      await expect(
        loginUser({ email: 'john@example.com', password: 'wrongpassword' })
      ).rejects.toThrow('Invalid email or password');
    });

    it('should reject unknown email', async () => {
      await expect(
        loginUser({ email: 'nonexistent@example.com', password: 'password123' })
      ).rejects.toThrow('Invalid email or password');
    });
  });

  describe('getUserById', () => {
    it('should return user without password', async () => {
      const result = await registerUser({
        name: 'John Doe',
        email: 'john@example.com',
        password: 'password123',
      });

      const user = await getUserById(result.user.id);
      expect(user).not.toBeNull();
      expect(user.email).toBe('john@example.com');
      expect(user.password).toBeUndefined();
    });

    it('should return null for invalid id', async () => {
      const user = await getUserById(new ObjectId().toString());
      expect(user).toBeNull();
    });
  });

  describe('seedAdminIfMissing', () => {
    it('should create admin if none exists', async () => {
      process.env.ADMIN_EMAIL = 'admin@seed.com';
      process.env.ADMIN_PASSWORD = 'seedpass';
      await seedAdminIfMissing();

      const db = getDB();
      const admin = await db.collection('users').findOne({ email: 'admin@seed.com' });
      expect(admin).not.toBeNull();
      expect(admin.role).toBe('admin');

      // Idempotent
      await seedAdminIfMissing();
      const count = await db.collection('users').countDocuments({ email: 'admin@seed.com' });
      expect(count).toBe(1);
    });
  });
});
