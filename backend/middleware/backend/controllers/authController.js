// This file handles what happens when a user tries to register or login.
// Think of it as the reception desk.

const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Helper: make a login ticket for a user
const makeToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

// 1. REGISTER - create a new user
const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Check if all details were sent
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Please fill all fields' });
    }

    // Check if this email is already used
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Create the new user (password will be locked automatically)
    const user = await User.create({ name, email, password });

    // Send back the user + their ticket
    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: makeToken(user._id),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 2. LOGIN - let an existing user in
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user by email
    const user = await User.findOne({ email });

    // If no user, or password is wrong, stop here
    if (user && (await user.matchPassword(password))) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: makeToken(user._id),
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 3. GET MY PROFILE - show who is logged in
const getMe = async (req, res) => {
  res.json(req.user);
};

module.exports = { registerUser, loginUser, getMe };
