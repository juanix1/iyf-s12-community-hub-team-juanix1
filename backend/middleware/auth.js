// This file is our security guard.
// It checks if a user is logged in before letting them in.

const jwt = require('jsonwebtoken');
const User = require('../models/User');

// This guard protects private pages
const protect = async (req, res, next) => {
  let token;

  // 1. Look for the login ticket
  // It comes like this: "Bearer abc123"
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  // 2. No ticket? Stop here.
  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token' });
  }

  try {
    // 3. Check if the ticket is real
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 4. Find the owner of the ticket, without their password
    req.user = await User.findById(decoded.id).select('-password');

    // 5. If user was deleted, stop here
    if (!req.user) {
      return res.status(401).json({ message: 'Not authorized, user not found' });
    }

    // 6. Let them go inside
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Not authorized, token failed' });
  }
};

// This second guard is only for admins
const admin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    return res.status(403).json({ message: 'Not authorized as admin' });
  }
};

module.exports = { protect, admin };
