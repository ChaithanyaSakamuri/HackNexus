const express = require('express');
const {
  createSubmission,
  getMyTeamSubmission,
  getSubmissionById,
  getHackathonSubmissions,
  getPublicGallery,
  updateSubmission
} = require('../controllers/submission.controller');
const { validateSubmission } = require('../validators/submission.validator');
const { protect, restrictTo } = require('../middleware/auth.middleware');
const upload = require('../middleware/upload.middleware');

const router = express.Router();

// Public Gallery Endpoint (no session lock)
router.get('/public/gallery', getPublicGallery);

// All routes require authentication
router.use(protect);

/**
 * Project submission:
 * 1. upload.single('file') parses multipart request, populates req.body and req.file.
 * 2. validateSubmission runs Zod validations against req.body parameters.
 * 3. createSubmission runs business validations and writes to database.
 */
router.post(
  '/',
  restrictTo('participant'),
  upload.single('file'),
  validateSubmission,
  createSubmission
);

// Participant routes
router.get('/my-team/:hackathonId', restrictTo('participant'), getMyTeamSubmission);
router.put('/:id', restrictTo('participant'), upload.single('file'), updateSubmission);

// Public/Judge/Organizer detail route
router.get('/:id', getSubmissionById);

// Organizer/Judge index route for event submissions
router.get('/hackathon/:hackathonId', getHackathonSubmissions);

module.exports = router;
