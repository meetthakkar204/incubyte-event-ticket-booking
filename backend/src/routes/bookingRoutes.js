const express = require('express');
const { authenticate } = require('../middleware/auth');
const {
  bookTickets,
  getMyBookings,
  cancelBooking,
} = require('../controllers/bookingController');

const router = express.Router();

router.post('/events/:id/book', authenticate, bookTickets);
router.get('/bookings/me', authenticate, getMyBookings);
router.post('/bookings/:id/cancel', authenticate, cancelBooking);

module.exports = router;
