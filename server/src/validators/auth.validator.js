const { z } = require('zod');
const { sendError } = require('../utils/response');

// Schema for User Registration validation
const signupSchema = z.object({
  name: z.string()
    .min(2, { message: 'Name must be at least 2 characters' })
    .max(50, { message: 'Name cannot exceed 50 characters' })
    .trim(),
  email: z.string()
    .email({ message: 'Please enter a valid email address' })
    .trim(),
  password: z.string()
    .min(6, { message: 'Password must be at least 6 characters' }),
  role: z.enum(['participant', 'organizer', 'judge'], {
    errorMap: () => ({ message: 'Role must be participant, organizer, or judge' })
  }).default('participant')
});

// Schema for User Login validation
const loginSchema = z.object({
  email: z.string()
    .email({ message: 'Please enter a valid email address' })
    .trim(),
  password: z.string()
    .min(1, { message: 'Password is required' })
});

// Schema for Forgot Password validation
const forgotPasswordSchema = z.object({
  email: z.string()
    .email({ message: 'Please enter a valid email address' })
    .trim()
});

// Schema for Reset Password validation
const resetPasswordSchema = z.object({
  password: z.string()
    .min(6, { message: 'Password must be at least 6 characters' }),
  token: z.string()
    .min(1, { message: 'Reset token is required' })
});

/**
 * Validates request body against a Zod schema.
 * @param {z.ZodObject} schema - Zod schema to validate against
 */
const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);
  
  if (!result.success) {
    const errors = result.error.errors.map((err) => ({
      field: err.path[0],
      message: err.message
    }));
    return sendError(res, 'Validation failed', errors, 400);
  }
  
  // Replace req.body with the sanitized/parsed data from Zod
  req.body = result.data;
  next();
};

module.exports = {
  validateSignup: validate(signupSchema),
  validateLogin: validate(loginSchema),
  validateForgotPassword: validate(forgotPasswordSchema),
  validateResetPassword: validate(resetPasswordSchema)
};
