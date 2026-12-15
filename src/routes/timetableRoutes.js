
const express = require('express');
const router = express.Router();

// Import timetable controller
const timetableController = require('../controllers/timetableController');

// Import authentication middleware
const requireAuth = require('../middleware/authMiddleware');

// All timetable routes require login
router.use(requireAuth);

// Get all timetable entries
router.get('/', timetableController.getTimetable);

// Add timetable entry
router.post('/', timetableController.addTimetable);

// Update timetable entry
router.put('/:id', timetableController.updateTimetable);

// Delete timetable entry
router.delete('/:id', timetableController.deleteTimetable);

module.exports = router;
