const { z } = require('zod');
const { sendError } = require('../utils/response');

const registerSchema = z.object({
  hackathonId: z.string().regex(/^[0-9a-fA-F]{24}$/, {
    message: 'Invalid hackathon ID format'
  })
});

const updateRegistrationStatusSchema = z.object({
  status: z.enum(['Approved', 'Rejected'], {
    errorMap: () => ({ message: 'Status must be either Approved or Rejected' })
  }),
  rejectionReason: z.string().trim().optional()
})
.refine((data) => {
  if (data.status === 'Rejected' && (!data.rejectionReason || data.rejectionReason.trim() === '')) {
    return false;
  }
  return true;
}, {
  message: 'Rejection reason is required when rejecting a registration',
  path: ['rejectionReason']
});

const validateRegister = (req, res, next) => {
  const result = registerSchema.safeParse(req.body);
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

const validateUpdateStatus = (req, res, next) => {
  const result = updateRegistrationStatusSchema.safeParse(req.body);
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
  validateRegister,
  validateUpdateStatus
};
