const { connectDB, closeDB } = require('../src/db/connection');

const TEST_MONGODB_URI = 'mongodb://127.0.0.1:27017';
const TEST_DB_NAME = 'ticket_booking_test';

process.env.MONGODB_URI = TEST_MONGODB_URI;
process.env.DB_NAME = TEST_DB_NAME;

module.exports = async () => {
  await connectDB(TEST_MONGODB_URI, TEST_DB_NAME);
};

module.exports.teardown = async () => {
  await closeDB();
};
