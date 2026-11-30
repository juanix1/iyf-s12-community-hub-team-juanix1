const User = require('../models/User');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

// create token for user
function makeToken(id) {
  return jwt.sign({ id: id }, process.env.JWT_SECRET, { expiresIn: '30d' });
}

// REGISTER - create new user
async function registerUser(req, res) {
  const { name, email, password, role } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Please fill all fields' });
  }

  try {
    const alreadyThere = await User.findOne({ email: email });
    if (alreadyThere) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash(password, salt);

    const newUser = await User.create({
      name: name,
      email: email,
      password: hashed,
      role: role || 'student'
    });

    res.status(201).json({
      _id: newUser._id,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
      token: makeToken(newUser._id)
    });

  } catch (err) {
    console.log(err);
    res.status(500).json({ message: 'Something went wrong, try again' });
  }
}

// LOGIN - user login
async function loginUser(req, res) {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email: email });
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: makeToken(user._id)
    });

  } catch (err) {
    console.log(err);
    res.status(500).json({ message: 'Something went wrong, try again' });
  }
}

// GET ME - get logged in user
async function getMe(req, res) {
  try {
    const user = await User.findById(req.user.id).select('-password');
    res.json(user);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: 'Something went wrong' });
  }
}

module.exports = { registerUser, loginUser, getMe };
