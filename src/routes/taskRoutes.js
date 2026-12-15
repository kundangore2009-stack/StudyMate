
const express = require('express');
const router = express.Router();

// Import task controller
const taskController = require('../controllers/taskController');

// Import authentication middleware
const requireAuth = require('../middleware/authMiddleware');

// All task routes require login
router.use(requireAuth);

// Get all tasks
router.get('/', taskController.getTasks);

// Add a new task
router.post('/', taskController.addTask);

// Update a task
router.put('/:id', taskController.updateTask);

// Delete a task
router.delete('/:id', taskController.deleteTask);

module.exports = router;