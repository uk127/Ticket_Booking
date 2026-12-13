const express = require('express');
const router = express.Router();
const {
  createEventHandler,
  listEvents,
  getEvent,
  updateEventHandler,
  deleteEventHandler,
  addSeatsHandler,
  getNextEventCode
} = require('../controllers/eventController');
const { bookTickets } = require('../controllers/bookingController');
const { auth, admin } = require('../middleware/auth');

// Public
router.get('/', listEvents);
router.get("/next-code", auth, admin, getNextEventCode);
router.get('/:id', getEvent);

// Booking (protected, any authenticated user)
router.post('/:id/book', auth, bookTickets);

// Admin only
router.post('/', auth, admin, createEventHandler);
router.put('/:id', auth, admin, updateEventHandler);
router.delete('/:id', auth, admin, deleteEventHandler);
router.post('/:id/add-seats', auth, admin, addSeatsHandler);

module.exports = router;
