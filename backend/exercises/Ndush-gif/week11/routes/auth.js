const express = require('express');
const { register, getMe } = require('../controllers/authController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.post('/register', register);
router.get('/me', protect, getMe); // Day 3: protected route

module.exports = router;
