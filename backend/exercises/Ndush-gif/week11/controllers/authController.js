const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Create a signed token that proves who the user is
const generateToken = (userId) =>
  jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

const EMAIL_PATTERN = /^\S+@\S+\.\S+$/;

// Day 2: POST /api/auth/register
const register = async (req, res, next) => {
  try {
    const { username, email, password } = req.body;

    // 1. Validate input (Task 22.5: clear 400 errors)
    const errors = [];
    if (!username || typeof username !== 'string' || username.trim().length < 3) {
      errors.push('Username must be at least 3 characters');
    }
    if (!email || typeof email !== 'string' || !EMAIL_PATTERN.test(email.trim())) {
      errors.push('Please enter a valid email');
    }
    if (!password || typeof password !== 'string' || password.length < 6) {
      errors.push('Password must be at least 6 characters');
    }
    if (errors.length > 0) {
      return res.status(400).json({ errors });
    }

    // 2. Duplicate check
    const existingUser = await User.findOne({
      $or: [{ email: email.trim().toLowerCase() }, { username: username.trim() }],
    });
    if (existingUser) {
      return res.status(400).json({ error: 'User with this email or username already exists' });
    }

    // 3. Create the user; the model hashes the password before saving
    const user = await User.create({ username, email, password });

    // 4. Return a JWT
    res.status(201).json({
      message: 'User registered successfully',
      token: generateToken(user._id),
      user: { id: user._id, username: user.username, email: user.email, role: user.role },
    });
  } catch (error) {
    next(error);
  }
};

// Day 3: GET /api/auth/me - who am I? (needs a valid token)
const getMe = (req, res) => {
  const { _id, username, email, role, createdAt } = req.user;
  res.json({ id: _id, username, email, role, createdAt });
};

module.exports = { register, getMe, generateToken };
