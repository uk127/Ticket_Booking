const { MongoMemoryServer } = require('mongodb-memory-server');
const { connectDB, closeDB } = require('../../src/db/connection');

let mongod;

const connectTestDB = async () => {
  mongod = await MongoMemoryServer.create();
  const uri = mongod.getUri();
  await connectDB(uri, 'ticket_booking_test');
  return uri;
};

const disconnectTestDB = async () => {
  await closeDB();
  if (mongod) await mongod.stop();
};

module.exports = { connectTestDB, disconnectTestDB };
