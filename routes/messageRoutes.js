const express = require('express');
const { createAnnouncement } = require('../controllers/messageController');
const { createAnnouncementValidator } = require('../validators/messageValidators');
const validate = require('../middleware/validate');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Task 5: Only admins can publish announcements
router.post('/', protect, authorize('admin'), createAnnouncementValidator, validate, createAnnouncement);

module.exports = router;
