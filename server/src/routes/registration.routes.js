const express = require('express');
const {
  registerHackathon,
  cancelRegistration,
  getHackathonRegistrations,
  updateRegistrationStatus
} = require('../controllers/registration.controller');
const { validateRegister, validateUpdateStatus } = require('../validators/registration.validator');
const { protect, restrictTo } = require('../middleware/auth.middleware');

const router = express.Router();

// All routes require authentication
router.use(protect);

// Participant routes
router.post('/', restrictTo('participant'), validateRegister, registerHackathon);
router.post('/:id/cancel', restrictTo('participant'), cancelRegistration);

// Organizer/Admin routes
router.get('/hackathon/:hackathonId', restrictTo('organizer', 'admin'), getHackathonRegistrations);
router.put('/:id/status', restrictTo('organizer', 'admin'), validateUpdateStatus, updateRegistrationStatus);

module.exports = router;
