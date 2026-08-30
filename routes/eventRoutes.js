const express = require('express');
const {
  getEvents,
  getEvent,
  createEvent,
  updateEvent,
  deleteEvent,
} = require('../controllers/eventController');
const {
  registerForEvent,
  cancelRegistration,
  getAttendees,
  getEventStatus,
} = require('../controllers/registrationController');
const { getEventAnnouncements } = require('../controllers/messageController');
const {
  createEventValidator,
  updateEventValidator,
  listEventsValidator,
} = require('../validators/eventValidators');
const validate = require('../middleware/validate');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Task 3: CRUD + filtering/search/sort/pagination
router.get('/', listEventsValidator, validate, getEvents);
router.post('/', protect, authorize('admin'), createEventValidator, validate, createEvent);
router.get('/:id', getEvent);
router.patch('/:id', protect, authorize('admin'), updateEventValidator, validate, updateEvent);
router.delete('/:id', protect, authorize('admin'), deleteEvent);

// Task 4: Registration & capacity management
router.post('/:id/register', protect, authorize('attendee'), registerForEvent);
router.delete('/:id/register', protect, authorize('attendee'), cancelRegistration);
router.get('/:id/attendees', protect, authorize('admin'), getAttendees);
router.get('/:id/status', getEventStatus);

// Task 5: announcement history for an event
router.get('/:id/announcements', protect, getEventAnnouncements);

module.exports = router;
