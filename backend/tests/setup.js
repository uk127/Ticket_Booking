const { MongoMemoryServer } = require('mongodb-memory-server');
const { connectDB, closeDB } = require('../src/db/connection');

let mongod;

module.exports = async () => {
  mongod = await MongoMemoryServer.create();
  const uri = mongod.getUri();
  process.env.MONGODB_URI = uri;
  await connectDB(uri, 'ticket_booking_test');
};

module.exports.teardown = async () => {
  await closeDB();
  if (mongod) await mongod.stop();
};
