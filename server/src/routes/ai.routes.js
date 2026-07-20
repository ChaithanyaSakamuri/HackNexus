const express = require('express');
const { generateDraft } = require('../controllers/ai.controller');
const { protect } = require('../middleware/auth.middleware');

const router = express.Router();

// AI Assistant requires logged in user
router.post('/generate-draft', protect, generateDraft);

module.exports = router;
