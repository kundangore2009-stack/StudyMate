
const express = require('express');
const router = express.Router();

const noteController = require('../controllers/noteController');
const requireAuth = require('../middleware/authMiddleware');

// Protect all note routes
router.use(requireAuth);

// Get all notes
router.get('/', noteController.getNotes);

// Add a note
router.post('/', noteController.addNote);

// Update a note
router.put('/:id', noteController.updateNote);

// Delete a note
router.delete('/:id', noteController.deleteNote);

module.exports = router;
