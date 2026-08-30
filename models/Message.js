const mongoose = require('mongoose');

const MessageSchema = new mongoose.Schema(
  {
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: true,
    },
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    senderRole: {
      type: String,
      enum: ['admin', 'attendee'],
      required: true,
    },
    message: {
      type: String,
      required: [true, 'Message content is required'],
      trim: true,
    },
  },
  { timestamps: true }
);

MessageSchema.index({ event: 1, createdAt: -1 });

module.exports = mongoose.model('Message', MessageSchema);
