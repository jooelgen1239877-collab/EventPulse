const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const Event = require('../models/Event');
const Registration = require('../models/Registration');

// @desc    Register the authenticated user for an event
// @route   POST /api/events/:id/register
// @access  Private (attendee)
const registerForEvent = asyncHandler(async (req, res) => {
  const { id: eventId } = req.params;
  const userId = req.user._id;

  const event = await Event.findById(eventId);
  if (!event) throw new ApiError(404, 'Event not found');

  // Duplicate-registration prevention: check for an existing user-event record first
  const existing = await Registration.findOne({ user: userId, event: eventId });
  if (existing) {
    throw new ApiError(409, 'Already registered for this event');
  }

  // Capacity enforcement: block registration when the event is full
  if (event.registeredCount >= event.capacity) {
    throw new ApiError(400, 'Event is full');
  }

  // Atomically increment registeredCount only if still under capacity - this
  // is safe under concurrent requests without requiring a replica-set/transaction,
  // so it works the same on standalone MongoDB, MongoDB Atlas, and in tests.
  const updatedEvent = await Event.findOneAndUpdate(
    { _id: eventId, $expr: { $lt: ['$registeredCount', '$capacity'] } },
    { $inc: { registeredCount: 1 } },
    { new: true }
  );

  if (!updatedEvent) {
    throw new ApiError(400, 'Event is full');
  }

  let registration;
  try {
    registration = await Registration.create({ user: userId, event: eventId });
  } catch (err) {
    // Roll back the seat increment if creating the registration record failed
    await Event.findByIdAndUpdate(eventId, { $inc: { registeredCount: -1 } });
    if (err.code === 11000) {
      throw new ApiError(409, 'Already registered for this event');
    }
    throw err;
  }

  res.status(201).json({
    success: true,
    message: 'Registered for event successfully',
    data: registration,
  });
});

// @desc    Cancel the authenticated user's registration for an event
// @route   DELETE /api/events/:id/register
// @access  Private (attendee)
const cancelRegistration = asyncHandler(async (req, res) => {
  const { id: eventId } = req.params;
  const userId = req.user._id;

  const registration = await Registration.findOneAndDelete({ user: userId, event: eventId });
  if (!registration) {
    throw new ApiError(404, 'Registration not found');
  }

  await Event.findByIdAndUpdate(eventId, { $inc: { registeredCount: -1 } });

  res.status(200).json({ success: true, message: 'Registration cancelled successfully' });
});

// @desc    Get list of attendees for an event
// @route   GET /api/events/:id/attendees
// @access  Private/Admin
const getAttendees = asyncHandler(async (req, res) => {
  const { id: eventId } = req.params;

  const event = await Event.findById(eventId);
  if (!event) throw new ApiError(404, 'Event not found');

  const registrations = await Registration.find({ event: eventId }).populate(
    'user',
    'name email phone'
  );

  res.status(200).json({
    success: true,
    count: registrations.length,
    data: registrations.map((r) => r.user),
  });
});

// @desc    Get seats/capacity status for an event
// @route   GET /api/events/:id/status
// @access  Public
const getEventStatus = asyncHandler(async (req, res) => {
  const { id: eventId } = req.params;

  const event = await Event.findById(eventId);
  if (!event) throw new ApiError(404, 'Event not found');

  res.status(200).json({
    success: true,
    data: {
      eventId: event._id,
      capacity: event.capacity,
      registered: event.registeredCount,
      seatsAvailable: Math.max(event.capacity - event.registeredCount, 0),
      isFull: event.registeredCount >= event.capacity,
    },
  });
});

module.exports = { registerForEvent, cancelRegistration, getAttendees, getEventStatus };
