const express = require('express');
const {
  submitEvaluation,
  getSubmissionEvaluations,
  getLeaderboard
} = require('../controllers/evaluation.controller');
const { validateEvaluation } = require('../validators/evaluation.validator');
const { protect, optionalProtect, restrictTo } = require('../middleware/auth.middleware');

const router = express.Router();

// Leaderboard query is publicly accessible if published (soft protected to check organizer/admin status if draft)
router.get('/hackathon/:hackathonId/leaderboard', optionalProtect, getLeaderboard);

// Protected routes (Require authentication)
router.post('/', protect, restrictTo('judge', 'admin'), validateEvaluation, submitEvaluation);
router.get('/submission/:submissionId', protect, getSubmissionEvaluations);

module.exports = router;
