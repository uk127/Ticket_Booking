const { MongoClient } = require('mongodb');

let client = null;
let db = null;

const connectDB = async (uri, dbName, options = {}) => {
  if (db) {
    if (db.databaseName === dbName) return db;
    db = client.db(dbName);
    return db;
  }
  const nextClient = new MongoClient(uri, options);
  try {
    await nextClient.connect();
    client = nextClient;
    db = client.db(dbName);
    return db;
  } catch (err) {
    await nextClient.close().catch(() => {});
    throw err;
  }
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
