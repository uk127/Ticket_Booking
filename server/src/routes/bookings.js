const express = require('express');
const router = express.Router();
const { myBookings, cancelBookingHandler } = require('../controllers/bookingController');
const { auth } = require('../middleware/auth');

router.get('/me', auth, myBookings);
router.post('/:id/cancel', auth, cancelBookingHandler);

module.exports = router;
