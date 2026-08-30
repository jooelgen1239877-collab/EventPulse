const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const Event = require('../models/Event');

// @desc    Get all events (filter by category/city/date, text search, sort, paginate)
// @route   GET /api/events
// @access  Public
// Query params:
//   category, city, date (YYYY-MM-DD -> matches whole day), q (text search),
//   sort (e.g. "date" or "-date" or "title,-date"), page, limit
const getEvents = asyncHandler(async (req, res) => {
  const { category, city, date, q, sort } = req.query;
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 10;

  const filter = {};

  if (category) filter.category = category;
  if (city) filter.city = new RegExp(`^${city}$`, 'i');

  if (date) {
    const start = new Date(date);
    if (Number.isNaN(start.getTime())) {
      throw new ApiError(400, 'Invalid date format for filtering. Use YYYY-MM-DD');
    }
    const end = new Date(start);
    end.setDate(end.getDate() + 1);
    filter.date = { $gte: start, $lt: end };
  }

  if (q) {
    filter.$text = { $search: q };
  }

  let query = Event.find(filter).populate('category', 'name').populate('organizer', 'name email');

  if (sort) {
    query = query.sort(sort.split(',').join(' '));
  } else {
    query = query.sort('-createdAt');
  }

  const total = await Event.countDocuments(filter);
  const events = await query.skip((page - 1) * limit).limit(limit);

  res.status(200).json({
    success: true,
    count: events.length,
    total,
    page,
    pages: Math.ceil(total / limit) || 1,
    data: events,
  });
});

// @desc    Get a single event by id
// @route   GET /api/events/:id
// @access  Public
const getEvent = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id)
    .populate('category', 'name')
    .populate('organizer', 'name email');

  if (!event) throw new ApiError(404, 'Event not found');

  res.status(200).json({ success: true, data: event });
});

// @desc    Create an event
// @route   POST /api/events
// @access  Private/Admin
const createEvent = asyncHandler(async (req, res) => {
  const event = await Event.create({ ...req.body, organizer: req.user._id });
  res.status(201).json({ success: true, data: event });
});

// @desc    Update an event
// @route   PATCH /api/events/:id
// @access  Private/Admin
const updateEvent = asyncHandler(async (req, res) => {
  const event = await Event.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!event) throw new ApiError(404, 'Event not found');
  res.status(200).json({ success: true, data: event });
});

// @desc    Delete an event
// @route   DELETE /api/events/:id
// @access  Private/Admin
const deleteEvent = asyncHandler(async (req, res) => {
  const event = await Event.findByIdAndDelete(req.params.id);
  if (!event) throw new ApiError(404, 'Event not found');
  res.status(200).json({ success: true, message: 'Event deleted successfully' });
});

module.exports = { getEvents, getEvent, createEvent, updateEvent, deleteEvent };
