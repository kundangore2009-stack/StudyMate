
const express = require('express');
const router = express.Router();

// Import subject controller
const subjectController = require('../controllers/subjectController');

// Import authentication middleware
const requireAuth = require('../middleware/authMiddleware');

// All subject routes require login
router.use(requireAuth);

// Get all subjects
router.get('/', subjectController.getSubjects);

// Add a subject
router.post('/', subjectController.addSubject);

// Update a subject
router.put('/:id', subjectController.updateSubject);

// Delete a subject
router.delete('/:id', subjectController.deleteSubject);

module.exports = router;
