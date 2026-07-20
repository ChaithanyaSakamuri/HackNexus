const { generateSubmissionDraft } = require('../services/ai.service');
const { sendSuccess, sendError } = require('../utils/response');

/**
 * @desc    Generate structured project overview draft using Gemini AI
 * @route   POST /api/ai/generate-draft
 * @access  Private (Participant)
 */
const generateDraft = async (req, res, next) => {
  try {
    // 1. Enforce feature flag check (Disabled by default)
    if (process.env.ENABLE_AI_ASSISTANT !== 'true') {
      return sendError(
        res,
        'The AI Submission Assistant is currently disabled. Please contact the administrator to enable this service.',
        [],
        503
      );
    }

    const { idea, theme } = req.body;

    if (!idea || idea.trim().length < 10) {
      return sendError(res, 'Project idea description is required and must be at least 10 characters long.', [], 400);
    }

    const draft = await generateSubmissionDraft(idea, theme);
    return sendSuccess(res, 'Draft generated successfully', { draft });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  generateDraft
};
