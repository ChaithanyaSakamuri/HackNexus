const express = require('express');
const {
  getAdminDashboard,
  getOrganizerDashboard,
  getParticipantDashboard,
  getJudgeDashboard,
  getPublicStats
} = require('../controllers/dashboard.controller');
const { protect, restrictTo } = require('../middleware/auth.middleware');

const router = express.Router();

// Public route
router.get('/public-stats', getPublicStats);

// All other dashboard routes require authentication
router.use(protect);

router.get('/admin', restrictTo('admin'), getAdminDashboard);
router.get('/organizer', restrictTo('organizer'), getOrganizerDashboard);
router.get('/participant', restrictTo('participant'), getParticipantDashboard);
router.get('/judge', restrictTo('judge'), getJudgeDashboard);

module.exports = router;
