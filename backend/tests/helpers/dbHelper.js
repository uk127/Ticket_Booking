const { connectDB, getDB, closeDB } = require('../../src/db/connection');

const TEST_MONGODB_URI = 'mongodb://127.0.0.1:27017';
const TEST_DB_NAME = 'ticket_booking_test';

const connectTestDB = async () => {
  const db = await connectDB(TEST_MONGODB_URI, TEST_DB_NAME);
  // await db.dropDatabase();
  return TEST_MONGODB_URI;
};

const disconnectTestDB = async () => {
  // try {
  //   const db = getDB();
  //   await db.dropDatabase();
  // } catch {
  //   // Ignore if already disconnected
  // }
  await closeDB();
};

module.exports = { connectTestDB, disconnectTestDB };
