const express = require('express');
const {
  signup,
  login,
  logout,
  getMe,
  forgotPassword,
  resetPassword,
  toggleBookmark,
  getBookmarks,
  updateProfile,
  updatePassword
} = require('../controllers/auth.controller');
const {
  validateSignup,
  validateLogin,
  validateForgotPassword,
  validateResetPassword
} = require('../validators/auth.validator');
const { protect } = require('../middleware/auth.middleware');

const router = express.Router();

// Public Auth Endpoints
router.post('/signup', validateSignup, signup);
router.post('/login', validateLogin, login);
router.post('/logout', logout);
router.post('/forgot-password', validateForgotPassword, forgotPassword);
router.post('/reset-password', validateResetPassword, resetPassword);

// Protected Auth Endpoints
router.get('/me', protect, getMe);
router.post('/bookmarks/:hackathonId', protect, toggleBookmark);
router.get('/bookmarks', protect, getBookmarks);
router.put('/profile', protect, updateProfile);
router.put('/password', protect, updatePassword);

module.exports = router;
