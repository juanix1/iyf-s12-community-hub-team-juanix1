const express = require("express");
const router = express.Router();

// Get the register and login functions from the controller
const { register, login } = require("../controllers/auth/authController");

// When a new user wants to create an account
router.post("/register", register);

// When an old user wants to log in
router.post("/login", login);

module.exports = router;
