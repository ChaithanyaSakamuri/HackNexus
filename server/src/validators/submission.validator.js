const { z } = require('zod');
const { sendError } = require('../utils/response');

const submissionSchema = z.object({
  hackathonId: z.string().regex(/^[0-9a-fA-F]{24}$/, {
    message: 'Invalid hackathon ID format'
  }),
  projectTitle: z.string()
    .min(3, { message: 'Project title must be at least 3 characters' })
    .max(100, { message: 'Project title cannot exceed 100 characters' })
    .trim(),
  projectDescription: z.string()
    .min(10, { message: 'Project description must be at least 10 characters' })
    .trim(),
  githubLink: z.string()
    .url({ message: 'GitHub link must be a valid URL' })
    .regex(/github\.com/, { message: 'GitHub link must be a valid github.com URL' })
    .trim(),
  demoVideoLink: z.string().url({ message: 'Demo video link must be a valid URL' }).or(z.literal('')).optional(),
  liveDemoLink: z.string().url({ message: 'Live demo link must be a valid URL' }).or(z.literal('')).optional()
});

const validateSubmission = (req, res, next) => {
  const result = submissionSchema.safeParse(req.body);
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
  validateSubmission
};
