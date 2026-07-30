const express = require('express');
const { body } = require('express-validator');
const { register, login, forgotPassword, getMe } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validationMiddleware');

const router = express.Router();

router.post(
  '/register',
  [
    body('name', 'Name is required').notEmpty(),
    body('email', 'Please include a valid email').isEmail(),
    body('password', 'Please enter a password with 6 or more characters').isLength({ min: 6 }),
    body('phone', 'Phone is required').notEmpty(),
    validate
  ],
  register
);

router.post(
  '/login',
  [
    body('email', 'Please include a valid email').isEmail(),
    body('password', 'Password is required').exists(),
    validate
  ],
  login
);

router.post(
  '/forgot-password',
  [
    body('email', 'Please include a valid email').isEmail(),
    validate
  ],
  forgotPassword
);

router.get('/me', protect, getMe);

module.exports = router;
