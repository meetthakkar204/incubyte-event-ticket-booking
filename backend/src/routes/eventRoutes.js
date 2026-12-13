const express = require('express');
const { authenticate, requireAdmin } = require('../middleware/auth');
const {
  getUpcomingEvents,
  searchEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
  addSeats,
} = require('../controllers/eventController');

const router = express.Router();

router.get('/', getUpcomingEvents);
router.get('/search', searchEvents);
router.get('/:id', getEventById);

router.post('/', authenticate, requireAdmin, createEvent);
router.put('/:id', authenticate, requireAdmin, updateEvent);
router.delete('/:id', authenticate, requireAdmin, deleteEvent);
router.post('/:id/add-seats', authenticate, requireAdmin, addSeats);

module.exports = router;
