require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { connectDB, closeDB } = require('./src/db/connection');
const { seedAdminIfMissing } = require('./src/services/authService');

const authRoutes = require('./src/routes/auth');
const eventRoutes = require('./src/routes/events');
const bookingRoutes = require('./src/routes/bookings');

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017';
const DB_NAME = process.env.DB_NAME || 'ticket_booking';

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/bookings', bookingRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

app.use((err, req, res, next) => {
  console.error(err);
  const status = err.statusCode || 500;
  res.status(status).json({ error: err.message || 'Internal server error' });
});

let server;

const start = async () => {
  try {
    await connectDB(MONGODB_URI, DB_NAME);
    await seedAdminIfMissing();
    server = app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
};

const stop = async () => {
  if (server) await new Promise((res) => server.close(res));
  await closeDB();
};

start();

module.exports = { app, start, stop };
