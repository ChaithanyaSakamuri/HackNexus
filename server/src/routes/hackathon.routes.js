const express = require('express');
const {
  createHackathon,
  getHackathons,
  getHackathonBySlug,
  updateHackathon,
  deleteHackathon,
  assignJudges,
  updateHackathonStatus,
  publishResults
} = require('../controllers/hackathon.controller');
const { validateHackathon } = require('../validators/hackathon.validator');
const { protect, optionalProtect, restrictTo } = require('../middleware/auth.middleware');

const router = express.Router();

// Public Routes
router.get('/', getHackathons);
router.get('/:slug', optionalProtect, getHackathonBySlug);

// Protected Routes (Required roles: organizer, admin)
router.post('/', protect, restrictTo('organizer', 'admin'), validateHackathon, createHackathon);
router.put('/:id', protect, restrictTo('organizer', 'admin'), validateHackathon, updateHackathon);
router.delete('/:id', protect, restrictTo('organizer', 'admin'), deleteHackathon);
router.put('/:id/judges', protect, restrictTo('organizer', 'admin'), assignJudges);
router.patch('/:id/status', protect, restrictTo('organizer', 'admin'), updateHackathonStatus);
router.patch('/:id/publish-results', protect, restrictTo('organizer', 'admin'), publishResults);

module.exports = router;
