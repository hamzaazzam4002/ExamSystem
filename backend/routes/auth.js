const express = require('express');
const { loginUser, registerUser } = require('../controllers/authController');
const router = express.Router();

// @route   POST /api/auth/register
// @desc    Register a new teacher
// @access  Public
router.post('/register', registerUser);

// @route   POST /api/auth/login
// @desc    Authenticate user & get token (or user object)
// @access  Public
router.post('/login', loginUser);

module.exports = router;