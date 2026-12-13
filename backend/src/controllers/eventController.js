const {
  createEvent,
  getEvents,
  getEventById,
  updateEvent,
  deleteEvent,
  addSeats,
  generateNextEventCode
} = require('../services/eventService');

const createEventHandler = async (req, res) => {
  try {
    const event = await createEvent(req.body);
    return res.status(201).json({ message: 'Event created', event });
  } catch (err) {
    const status = err.statusCode || 500;
    return res.status(status).json({ error: err.message || 'Failed to create event' });
  }
};

const parseFiniteNumber = (val) => {
  if (val === undefined || val === '') return undefined;
  const num = parseFloat(val);
  return Number.isFinite(num) ? num : undefined;
};

const listEvents = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 10));
    const filters = {
      name: req.query.name,
      venue: req.query.venue,
      category: req.query.category,
      minPrice: parseFiniteNumber(req.query.minPrice),
      maxPrice: parseFiniteNumber(req.query.maxPrice),
      minDate: req.query.minDate,
      maxDate: req.query.maxDate,
    };
    const result = await getEvents(filters, page, limit);
    return res.status(200).json(result);
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Failed to fetch events' });
  }
};

const getEvent = async (req, res) => {
  try {
    const event = await getEventById(req.params.id);
    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }
    return res.status(200).json({ event });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Failed to fetch event' });
  }
};

const updateEventHandler = async (req, res) => {
  try {
    const event = await updateEvent(req.params.id, req.body);
    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }
    return res.status(200).json({ message: 'Event updated', event });
  } catch (err) {
    const status = err.statusCode || 500;
    return res.status(status).json({ error: err.message || 'Failed to update event' });
  }
};

const deleteEventHandler = async (req, res) => {
  try {
    const deleted = await deleteEvent(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Event not found' });
    }
    return res.status(200).json({ message: 'Event deleted' });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Failed to delete event' });
  }
};

const addSeatsHandler = async (req, res) => {
  try {
    const { seats } = req.body;
    if (!Number.isInteger(seats) || seats < 1) {
      return res.status(400).json({ error: 'Seats must be a whole number >= 1' });
    }
    const event = await addSeats(req.params.id, seats);
    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }
    return res.status(200).json({ message: 'Seats added', event });
  } catch (err) {
    const status = err.statusCode || 500;
    return res.status(status).json({ error: err.message || 'Failed to add seats' });
  }
};

const getNextEventCode = async (req, res) => {
    try {
        const eventCode = await generateNextEventCode();

        res.status(200).json({ eventCode });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
  createEventHandler,
  listEvents,
  getEvent,
  updateEventHandler,
  deleteEventHandler,
  addSeatsHandler,
  getNextEventCode
};
