const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const express = require('express');
const cors = require('cors');
const { connectDB, closeDB } = require('./src/db/connection');
const { seedAdminIfMissing } = require('./src/services/authService');

const authRoutes = require('./src/routes/auth');
const eventRoutes = require('./src/routes/events');
const uploadRoutes = require('./src/routes/upload');
const bookingRoutes = require('./src/routes/bookings');

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017';
const DB_NAME = process.env.DB_NAME || 'ticket_booking';

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/v2/event', uploadRoutes);
app.use('/api/bookings', bookingRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

app.use('/api', (req, res) => {
  res.status(404).json({ error: 'API endpoint not found' });
});

app.use((err, req, res, next) => {
  console.error(err);
  const status = err.statusCode || err.status || 500;
  res.status(status).json({ error: err.message || 'Internal server error' });
});

let server;

const start = async () => {
  try {
    await connectDB(MONGODB_URI, DB_NAME, { serverSelectionTimeoutMS: 5000 });
    console.log(`Connected to MongoDB (${DB_NAME})`);
    await seedAdminIfMissing();
    await new Promise((resolve, reject) => {
      server = app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
        resolve();
      });
      server.once('error', (err) => {
        if (err.code === 'EADDRINUSE') {
          reject(new Error(`Port ${PORT} is already in use. Stop the other process using port ${PORT} or set a different PORT in backend/.env.`));
        } else {
          reject(err);
        }
      });
    });
  } catch (err) {
    console.error('Failed to start server:', err.message || err);
    await stop().catch(() => {});
    process.exit(1);
  }
};

const stop = async () => {
  if (server && server.listening) {
    await new Promise((res) => server.close(res));
  }
  server = null;
  await closeDB();
};

if (require.main === module) {
  start();
}

module.exports = { app, start, stop };
