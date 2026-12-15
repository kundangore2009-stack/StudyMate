
const express = require('express');
const router = express.Router();

// Import authentication controller
const authController = require('../controllers/authController');

// Import authentication middleware
const requireAuth = require('../middleware/authMiddleware');

// Registration
router.post('/register', authController.registerUser);

// Login
router.post('/login', authController.loginUser);

// Logout (login required)
router.post('/logout', requireAuth, authController.logoutUser);

// User profile (login required)
router.get('/profile', requireAuth, authController.getProfile);

module.exports = router;

