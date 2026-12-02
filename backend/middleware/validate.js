const mongoose = require('mongoose');

// Returns 400 if a route parameter is not a valid MongoDB id,
// instead of letting Mongoose throw a CastError (500)
const validateObjectId = (paramName = 'id') => (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params[paramName])) {
    return res.status(400).json({ success: false, message: 'Invalid id.' });
  }
  next();
};

module.exports = { validateObjectId };
