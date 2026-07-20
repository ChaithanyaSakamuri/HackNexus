const { z } = require('zod');
const { sendError } = require('../utils/response');

const createTeamSchema = z.object({
  name: z.string()
    .min(2, { message: 'Team name must be at least 2 characters' })
    .max(30, { message: 'Team name cannot exceed 30 characters' })
    .trim(),
  hackathonId: z.string().regex(/^[0-9a-fA-F]{24}$/, {
    message: 'Invalid hackathon ID format'
  })
});

const inviteSchema = z.object({
  email: z.string()
    .min(1, { message: 'Invitee email is required' })
    .email({ message: 'Please enter a valid email address' })
    .trim(),
  hackathonId: z.string().regex(/^[0-9a-fA-F]{24}$/, {
    message: 'Invalid hackathon ID format'
  })
});

const validateCreateTeam = (req, res, next) => {
  const result = createTeamSchema.safeParse(req.body);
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

const validateInvite = (req, res, next) => {
  const result = inviteSchema.safeParse(req.body);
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
  validateCreateTeam,
  validateInvite
};
