const { z } = require('zod');
const { sendError } = require('../utils/response');

// Schema representing judging criteria
const criteriaValidationSchema = z.object({
  criteriaName: z.string().min(1, { message: 'Criteria name cannot be empty' }).trim(),
  maxMarks: z.number().min(1, { message: 'Max marks must be at least 1' })
});

// Primary Hackathon validation schema
const hackathonValidationSchema = z.object({
  title: z.string().min(2, { message: 'Title must be at least 2 characters' }).max(100).trim(),
  shortDescription: z.string().min(10, { message: 'Short description must be at least 10 characters' }).max(300).trim(),
  fullDescription: z.string().min(20, { message: 'Full description must be at least 20 characters' }).trim(),
  theme: z.string().min(2, { message: 'Theme must be at least 2 characters' }).trim(),
  mode: z.enum(['Online', 'Offline'], {
    errorMap: () => ({ message: 'Mode must be either Online or Offline' })
  }),
  venue: z.string().trim().optional(),
  startDate: z.coerce.date({ message: 'Start date must be a valid date' }),
  endDate: z.coerce.date({ message: 'End date must be a valid date' }),
  registrationDeadline: z.coerce.date({ message: 'Registration deadline must be a valid date' }),
  submissionDeadline: z.coerce.date({ message: 'Submission deadline must be a valid date' }),
  bannerImage: z.string().trim().optional(),
  prizePool: z.number().nonnegative({ message: 'Prize pool must be a non-negative number' }),
  minTeamSize: z.number().int().min(1, { message: 'Minimum team size must be at least 1' }).default(1),
  maxTeamSize: z.number().int().min(1, { message: 'Maximum team size must be at least 1' }).default(4),
  rules: z.string().min(10, { message: 'Rules must be at least 10 characters' }).trim(),
  eligibility: z.string().min(10, { message: 'Eligibility details must be at least 10 characters' }).trim(),
  judgingCriteria: z.array(criteriaValidationSchema).optional(),
  contactInformation: z.string().min(5, { message: 'Contact information must be at least 5 characters' }).trim(),
  status: z.enum(['Draft', 'Registration Open', 'Registration Closed', 'Ongoing', 'Judging', 'Completed', 'Cancelled']).optional(),
  featuredStatus: z.boolean().optional(),
  assignedJudges: z.array(z.string()).optional()
})
.refine((data) => {
  // Coerce string dates to actual Date objects for verification comparisons
  const regDeadline = new Date(data.registrationDeadline);
  const start = new Date(data.startDate);
  const end = new Date(data.endDate);
  const subDeadline = new Date(data.submissionDeadline);

  // 1. Registration deadline must be before or equal to start date
  if (regDeadline > start) return false;
  // 2. Start date must be before end date
  if (start >= end) return false;
  // 3. Submission deadline must be before or equal to end date
  if (subDeadline > end) return false;
  // 4. Submission deadline must be after or equal to start date
  if (subDeadline < start) return false;

  return true;
}, {
  message: 'Invalid dates sequence: Registration deadline must be <= Start date < End date, and Submission deadline must be between Start and End dates.',
  path: ['startDate'] // Bind date sequence errors to the startDate input
})
.refine((data) => data.minTeamSize <= data.maxTeamSize, {
  message: 'Minimum team size cannot exceed maximum team size',
  path: ['minTeamSize']
})
.refine((data) => {
  if (data.mode === 'Offline' && (!data.venue || data.venue.trim() === '')) {
    return false;
  }
  return true;
}, {
  message: 'Venue is required for offline hackathons',
  path: ['venue']
});

/**
 * Validates request body for Hackathon properties.
 */
const validateHackathon = (req, res, next) => {
  const result = hackathonValidationSchema.safeParse(req.body);
  
  if (!result.success) {
    const errors = result.error.issues.map((err) => ({
      field: err.path[0] || 'date',
      message: err.message
    }));
    return sendError(res, 'Validation failed', errors, 400);
  }

  req.body = result.data;
  next();
};

module.exports = {
  validateHackathon
};
