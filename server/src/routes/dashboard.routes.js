const express = require('express');
const {
  getAdminDashboard,
  getOrganizerDashboard,
  getParticipantDashboard,
  getJudgeDashboard
} = require('../controllers/dashboard.controller');
const { protect, restrictTo } = require('../middleware/auth.middleware');

const router = express.Router();

// All routes require authentication
router.use(protect);

router.get('/admin', restrictTo('admin'), getAdminDashboard);
router.get('/organizer', restrictTo('organizer'), getOrganizerDashboard);
router.get('/participant', restrictTo('participant'), getParticipantDashboard);
router.get('/judge', restrictTo('judge'), getJudgeDashboard);

module.exports = router;
