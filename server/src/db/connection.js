const { MongoClient } = require('mongodb');

let client = null;
let db = null;

const connectDB = async (uri, dbName) => {
  if (db) return db;
  client = new MongoClient(uri);
  await client.connect();
  db = client.db(dbName);
  return db;
};

const getDB = () => {
  if (!db) throw new Error('Database not connected. Call connectDB first.');
  return db;
};

const closeDB = async () => {
  if (client) {
    await client.close();
    client = null;
    db = null;
  }
};

module.exports = { connectDB, getDB, closeDB };
