const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const Event = require('../models/Event');
const Message = require('../models/Message');
const { getIO } = require('../utils/socket');

// @desc    Create and broadcast an announcement for an event (admin only)
// @route   POST /api/announcements
// @access  Private/Admin
const createAnnouncement = asyncHandler(async (req, res) => {
  const { eventId, message } = req.body;

  const event = await Event.findById(eventId);
  if (!event) throw new ApiError(404, 'Event not found');

  const announcement = await Message.create({
    event: eventId,
    sender: req.user._id,
    senderRole: req.user.role,
    message,
  });

  const payload = {
    eventId,
    message: announcement.message,
    senderId: req.user._id,
    senderRole: req.user.role,
    createdAt: announcement.createdAt,
  };

  // Real-time delivery: only clients that joined this event's room receive it
  try {
    getIO().to(`event_${eventId}`).emit('announcement', payload);
  } catch (err) {
    // Socket.IO not initialized (e.g. running outside server.js context) - ignore
    if (process.env.NODE_ENV !== 'test') console.warn('Socket.IO emit skipped:', err.message);
  }

  res.status(201).json({ success: true, message: 'Announcement sent', data: announcement });
});

// @desc    Get announcement history for an event
// @route   GET /api/events/:id/announcements
// @access  Private (registered attendees & admin) — kept public-readable here per spec simplicity
const getEventAnnouncements = asyncHandler(async (req, res) => {
  const { id: eventId } = req.params;

  const event = await Event.findById(eventId);
  if (!event) throw new ApiError(404, 'Event not found');

  const announcements = await Message.find({ event: eventId })
    .sort('-createdAt')
    .populate('sender', 'name role');

  res.status(200).json({ success: true, count: announcements.length, data: announcements });
});

module.exports = { createAnnouncement, getEventAnnouncements };
