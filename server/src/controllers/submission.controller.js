const Submission = require('../models/submission.model');
const Team = require('../models/team.model');
const Hackathon = require('../models/hackathon.model');
const { sendSuccess, sendError } = require('../utils/response');
const Evaluation = require('../models/evaluation.model');

/**
 * @desc    Submit a project on behalf of the participant's team
 * @route   POST /api/submissions
 * @access  Private (Participant)
 */
const createSubmission = async (req, res, next) => {
  try {
    const { hackathonId, projectTitle, projectDescription, githubLink, demoVideoLink, liveDemoLink } = req.body;
    const userId = req.user._id;

    // 1. Enforce participant role
    if (req.user.role !== 'participant') {
      return sendError(res, 'Only participants can submit projects', [], 403);
    }

    // 2. Retrieve and verify Hackathon existence
    const hackathon = await Hackathon.findById(hackathonId);
    if (!hackathon) {
      return sendError(res, 'Hackathon not found', [], 404);
    }

    // 3. Verify timeline boundaries
    const now = new Date();
    if (now < new Date(hackathon.startDate)) {
      return sendError(res, 'Action blocked: Submissions are not open yet (Hackathon has not started)', [], 400);
    }
    if (now > new Date(hackathon.submissionDeadline)) {
      return sendError(res, 'Action blocked: The submission deadline for this hackathon has passed', [], 400);
    }

    // 4. Identify user's team for this hackathon
    const team = await Team.findOne({
      hackathonId,
      $or: [{ leader: userId }, { members: userId }]
    });

    if (!team) {
      return sendError(res, 'You are not part of any team in this hackathon. You must create or join a team to submit a project.', [], 400);
    }

    // 5. Prevent duplicate submissions per team
    const existingSubmission = await Submission.findOne({ teamId: team._id, hackathonId });
    if (existingSubmission) {
      return sendError(res, 'Your team has already submitted a project for this hackathon', [], 400);
    }

    // 6. Capture file attachment if uploaded
    let fileAttachment = '';
    if (req.file) {
      fileAttachment = req.file.filename;
    }

    // 7. Save Submission
    const submission = await Submission.create({
      hackathonId,
      teamId: team._id,
      submittedBy: userId,
      projectTitle,
      projectDescription,
      githubLink,
      demoVideoLink: demoVideoLink || '',
      liveDemoLink: liveDemoLink || '',
      fileAttachment
    });

    return sendSuccess(res, 'Project submitted successfully', { submission }, 201);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Retrieve active project submission details for requester's team
 * @route   GET /api/submissions/my-team/:hackathonId
 * @access  Private (Participant)
 */
const getMyTeamSubmission = async (req, res, next) => {
  try {
    const { hackathonId } = req.params;
    const userId = req.user._id;

    // Find requester's team
    const team = await Team.findOne({
      hackathonId,
      $or: [{ leader: userId }, { members: userId }]
    });

    if (!team) {
      return sendSuccess(res, 'No submission found (User is not part of a team)', { submission: null });
    }

    const submission = await Submission.findOne({ teamId: team._id, hackathonId })
      .populate('submittedBy', 'name email');

    return sendSuccess(res, 'Team submission loaded', { submission });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get detailed project submission specs by ID
 * @route   GET /api/submissions/:id
 * @access  Private (Participant, Judge, Organizer, Admin)
 */
const getSubmissionById = async (req, res, next) => {
  try {
    const submission = await Submission.findById(req.params.id)
      .populate('hackathonId', 'title organizer assignedJudges')
      .populate('teamId', 'name leader members')
      .populate('submittedBy', 'name email');

    if (!submission) {
      return sendError(res, 'Submission not found', [], 404);
    }

    // Authorization checks:
    const isTeamMember = submission.teamId.members.some((m) => m.toString() === req.user._id.toString()) ||
                          submission.teamId.leader.toString() === req.user._id.toString();
    const isOrganizer = submission.hackathonId.organizer.toString() === req.user._id.toString();
    const isJudge = submission.hackathonId.assignedJudges.some((j) => j.toString() === req.user._id.toString());
    const isAdmin = req.user.role === 'admin';

    if (!isTeamMember && !isOrganizer && !isJudge && !isAdmin) {
      return sendError(res, 'You are not authorized to view this submission details', [], 403);
    }

    return sendSuccess(res, 'Submission loaded successfully', { submission });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all project submissions for a specific hackathon
 * @route   GET /api/submissions/hackathon/:hackathonId
 * @access  Private (Organizer, Judge, Admin)
 */
const getHackathonSubmissions = async (req, res, next) => {
  try {
    const { hackathonId } = req.params;
    const hackathon = await Hackathon.findById(hackathonId);

    if (!hackathon) {
      return sendError(res, 'Hackathon not found', [], 404);
    }

    // Authorization checks:
    const isOrganizer = hackathon.organizer.toString() === req.user._id.toString();
    const isJudge = hackathon.assignedJudges.some((j) => j.toString() === req.user._id.toString());
    const isAdmin = req.user.role === 'admin';

    if (!isOrganizer && !isJudge && !isAdmin) {
      return sendError(res, 'You do not have permission to view submissions for this hackathon', [], 403);
    }

    const submissions = await Submission.find({ hackathonId })
      .populate('teamId', 'name members')
      .populate('submittedBy', 'name email')
      .sort({ createdAt: -1 });

    return sendSuccess(res, 'Submissions retrieved successfully', { submissions });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get public gallery of completed project submissions sorted by ranking score
 * @route   GET /api/submissions/public/gallery
 * @access  Public
 */
const getPublicGallery = async (req, res, next) => {
  try {
    // 1. Find all hackathons that have completed status OR have publishedResultStatus = true
    const hackathons = await Hackathon.find({
      $or: [
        { status: 'Completed' },
        { publishedResultStatus: true }
      ]
    }).select('_id title theme');

    const hackathonIds = hackathons.map((h) => h._id);

    // 2. Fetch submissions for these hackathons
    const submissions = await Submission.find({ hackathonId: { $in: hackathonIds } })
      .populate('hackathonId', 'title theme')
      .populate('teamId', 'name');

    const galleryData = [];

    // 3. Populate average scores per submission
    for (const sub of submissions) {
      const evals = await Evaluation.find({ submissionId: sub._id });
      let averageScore = 0;
      if (evals.length > 0) {
        const total = evals.reduce((sum, ev) => sum + ev.totalScore, 0);
        averageScore = total / evals.length;
      }

      galleryData.push({
        _id: sub._id,
        projectTitle: sub.projectTitle,
        projectDescription: sub.projectDescription,
        githubLink: sub.githubLink,
        demoVideoLink: sub.demoVideoLink,
        liveDemoLink: sub.liveDemoLink,
        fileAttachment: sub.fileAttachment,
        submittedAt: sub.submittedAt,
        hackathon: sub.hackathonId,
        teamName: sub.teamId ? sub.teamId.name : 'Individual/Disbanded',
        averageScore: parseFloat(averageScore.toFixed(2))
      });
    }

    // 4. Sort projects by average score descending
    galleryData.sort((a, b) => b.averageScore - a.averageScore);

    return sendSuccess(res, 'Public project gallery retrieved successfully', { gallery: galleryData });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update a project submission
 * @route   PUT /api/submissions/:id
 * @access  Private (Participant)
 */
const updateSubmission = async (req, res, next) => {
  try {
    const { projectTitle, projectDescription, githubLink, demoVideoLink, liveDemoLink } = req.body;
    const userId = req.user._id;
    const submissionId = req.params.id;

    const submission = await Submission.findById(submissionId).populate('teamId');
    if (!submission) {
      return sendError(res, 'Submission not found', [], 404);
    }

    // Check if evaluator has already evaluated
    if (submission.status === 'Evaluated') {
      return sendError(res, 'Cannot update submission after it has been evaluated', [], 400);
    }

    // Ownership check: must be team leader or the one who submitted
    const isLeader = submission.teamId && submission.teamId.leader.toString() === userId.toString();
    const isSubmitter = submission.submittedBy.toString() === userId.toString();
    
    if (!isLeader && !isSubmitter) {
      return sendError(res, 'Only the team leader or the original submitter can update the submission', [], 403);
    }

    const hackathon = await Hackathon.findById(submission.hackathonId);
    if (!hackathon) {
      return sendError(res, 'Hackathon not found', [], 404);
    }

    if (new Date() > new Date(hackathon.submissionDeadline)) {
      return sendError(res, 'Cannot update submission: the deadline for this hackathon has passed', [], 400);
    }

    if (projectTitle) submission.projectTitle = projectTitle;
    if (projectDescription) submission.projectDescription = projectDescription;
    if (githubLink) submission.githubLink = githubLink;
    if (demoVideoLink !== undefined) submission.demoVideoLink = demoVideoLink;
    if (liveDemoLink !== undefined) submission.liveDemoLink = liveDemoLink;
    
    if (req.file) {
      submission.fileAttachment = req.file.filename;
    }

    await submission.save();

    return sendSuccess(res, 'Submission updated successfully', { submission });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createSubmission,
  getMyTeamSubmission,
  getSubmissionById,
  getHackathonSubmissions,
  getPublicGallery,
  updateSubmission
};
