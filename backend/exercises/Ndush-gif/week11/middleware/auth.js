const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Day 3 / Task 22.3: only let a request through if it carries a valid token
const protect = async (req, res, next) => {
  try {
    // 1. Read the token from the header: "Authorization: Bearer <token>"
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Access denied. No token provided.' });
    }
    const token = authHeader.split(' ')[1];

    // 2. Verify it was signed with our secret and has not expired
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 3. Find the user it belongs to
    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({ error: 'User no longer exists' });
    }

    // 4. Attach the user to the request for the next function
    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token expired' });
    }
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ error: 'Invalid token' });
    }
    next(error);
  }
};

module.exports = { protect };
