const {
  createBooking,
  getMyBookings,
  getBookingById,
  cancelBooking,
} = require('../services/bookingService');

const bookTickets = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { id: eventId } = req.params;
    const { tickets } = req.body;

    const booking = await createBooking(userId, eventId, tickets);
    return res.status(201).json({ message: 'Tickets booked', booking });
  } catch (err) {
    const status = err.statusCode || 500;
    return res.status(status).json({ error: err.message || 'Failed to book tickets' });
  }
};

const myBookings = async (req, res) => {
  try {
    const userId = req.user.userId;
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const result = await getMyBookings(userId, page, limit);
    return res.status(200).json(result);
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Failed to fetch bookings' });
  }
};

const cancelBookingHandler = async (req, res) => {
  try {
    const userId = req.user.userId;
    const result = await cancelBooking(req.params.id, userId);
    return res.status(200).json({ message: 'Booking cancelled', booking: result });
  } catch (err) {
    const status = err.statusCode || 500;
    return res.status(status).json({ error: err.message || 'Failed to cancel booking' });
  }
};

module.exports = {
  bookTickets,
  myBookings,
  cancelBookingHandler,
};
