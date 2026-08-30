const mongoose = require('mongoose');

const EventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Category is required'],
    },
    organizer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Organizer is required'],
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
    },
    location: {
      type: String,
      trim: true,
      default: '',
    },
    date: {
      type: Date,
      required: [true, 'Date is required'],
    },
    capacity: {
      type: Number,
      required: [true, 'Capacity is required'],
      min: [1, 'Capacity must be at least 1'],
    },
    registeredCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    // Free Time / availability window related to the organizer or event
    freeTime: {
      start: { type: String, trim: true, default: '' }, // e.g. "09:00"
      end: { type: String, trim: true, default: '' }, // e.g. "17:00"
    },
    image: {
      type: String,
      trim: true,
      default: '',
    },
    status: {
      type: String,
      enum: ['upcoming', 'ongoing', 'completed', 'cancelled'],
      default: 'upcoming',
    },
  },
  { timestamps: true }
);

// Text index to support free-text search on title/description/city
EventSchema.index({ title: 'text', description: 'text', city: 'text' });

// Helpful compound indexes for common filters
EventSchema.index({ category: 1 });
EventSchema.index({ city: 1 });
EventSchema.index({ date: 1 });

// Virtual: is the event full?
EventSchema.virtual('isFull').get(function isFull() {
  return this.registeredCount >= this.capacity;
});

EventSchema.set('toJSON', { virtuals: true });
EventSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Event', EventSchema);
