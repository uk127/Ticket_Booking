const { hash, compare } = require('bcryptjs');
const { signToken } = require('../utils/jwt');
const { getDB } = require('../db/connection');
const { ObjectId } = require('mongodb');

const USERS_COLLECTION = 'users';

const registerUser = async (input) => {
  const db = getDB();
  const { name, password, role = 'user' } = input;
  const email = input.email.trim().toLowerCase();
  const cleanName = name.trim();

  const existing = await db.collection(USERS_COLLECTION).findOne({ email });
  if (existing) {
    const err = new Error('Email already registered');
    err.statusCode = 409;
    throw err;
  }

  const passwordHash = await hash(password, 10);
  const now = new Date();

  const userDoc = {
    name: cleanName,
    email,
    password: passwordHash,
    role,
    createdAt: now,
  };

  const result = await db.collection(USERS_COLLECTION).insertOne(userDoc);
  const userId = result.insertedId;

  const token = signToken({
    userId: userId.toString(),
    email,
    role,
  });

  return {
    token,
    user: { id: userId.toString(), name: cleanName, email, role },
  };
};

const loginUser = async (input) => {
  const db = getDB();
  const email = input.email.trim().toLowerCase();
  const { password } = input;

  const user = await db.collection(USERS_COLLECTION).findOne({ email });
  if (!user) {
    const err = new Error('Invalid email or password');
    err.statusCode = 401;
    throw err;
  }

  const isMatch = await compare(password, user.password);
  if (!isMatch) {
    const err = new Error('Invalid email or password');
    err.statusCode = 401;
    throw err;
  }

  const token = signToken({
    userId: user._id.toString(),
    email: user.email,
    role: user.role,
  });

  return {
    token,
    user: {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
};

const getUserById = async (userId) => {
  const db = getDB();
  let _id;
  try {
    _id = new ObjectId(userId);
  } catch {
    return null;
  }

  const user = await db.collection(USERS_COLLECTION).findOne({ _id });
  if (!user) return null;

  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
  };
};

const seedAdminIfMissing = async () => {
  const db = getDB();
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@example.com').trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';

  const existing = await db.collection(USERS_COLLECTION).findOne({ email: adminEmail });
  if (existing) return;

  const passwordHash = await hash(adminPassword, 10);
  await db.collection(USERS_COLLECTION).insertOne({
    name: 'Administrator',
    email: adminEmail,
    password: passwordHash,
    role: 'admin',
    createdAt: new Date(),
  });
};

module.exports = {
  registerUser,
  loginUser,
  getUserById,
  seedAdminIfMissing,
};
