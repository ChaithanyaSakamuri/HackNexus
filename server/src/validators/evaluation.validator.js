const { z } = require('zod');
const { sendError } = require('../utils/response');

const scoreItemSchema = z.object({
  criteriaName: z.string().min(1, { message: 'Criteria name is required' }).trim(),
  score: z.number().nonnegative({ message: 'Score must be a positive number' })
});

const submitEvaluationSchema = z.object({
  submissionId: z.string().regex(/^[0-9a-fA-F]{24}$/, {
    message: 'Invalid submission ID format'
  }),
  scores: z.array(scoreItemSchema).min(1, { message: 'At least one score entry is required' }),
  feedback: z.string().trim().optional()
});

const validateEvaluation = (req, res, next) => {
  const result = submitEvaluationSchema.safeParse(req.body);
  if (!result.success) {
    const errors = result.error.issues.map((err) => ({
      field: err.path[0],
      message: err.message
    }));
    return sendError(res, 'Validation failed', errors, 400);
  }
  req.body = result.data;
  next();
};

module.exports = {
  validateEvaluation
};
