const Evaluation = require('../models/evaluation.model');
const Submission = require('../models/submission.model');
const Hackathon = require('../models/hackathon.model');
const Team = require('../models/team.model');
const { sendSuccess, sendError } = require('../utils/response');

/**
 * @desc    Submit score points and feedback for a project submission
 * @route   POST /api/evaluations
 * @access  Private (Judge, Admin)
 */
const submitEvaluation = async (req, res, next) => {
  try {
    const { submissionId, scores, feedback } = req.body;
    const judgeId = req.user._id;

    // 1. Retrieve project submission
    const submission = await Submission.findById(submissionId);
    if (!submission) {
      return sendError(res, 'Submission record not found', [], 404);
    }

    const hackathonId = submission.hackathonId;

    // 2. Retrieve Hackathon specs
    const hackathon = await Hackathon.findById(hackathonId);
    if (!hackathon) {
      return sendError(res, 'Hackathon associated with submission not found', [], 404);
    }

    // 3. Enforce Judging status check
    if (hackathon.status !== 'Judging') {
      return sendError(res, `Judging is not active for this hackathon (Current status: ${hackathon.status})`, [], 400);
    }

    // 4. Enforce Judge assignment guard
    const isAssigned = hackathon.assignedJudges.some((id) => id.toString() === judgeId.toString());
    const isAdmin = req.user.role === 'admin';

    if (!isAssigned && !isAdmin) {
      return sendError(res, 'You are not authorized as an assigned judge for this hackathon', [], 403);
    }

    // 5. Prevent duplicate evaluations by the same judge
    const existingEval = await Evaluation.findOne({ submissionId, judgeId });
    if (existingEval) {
      return sendError(res, 'You have already evaluated this project submission', [], 400);
    }

    // 6. Validate each score against the Hackathon's judging criteria max marks
    for (const scoreItem of scores) {
      const criteria = hackathon.judgingCriteria.find(
        (c) => c.criteriaName.toLowerCase() === scoreItem.criteriaName.toLowerCase()
      );

      if (!criteria) {
        return sendError(
          res,
          `Invalid criteria name: "${scoreItem.criteriaName}". Must be one of the defined hackathon criteria.`,
          [],
          400
        );
      }

      if (scoreItem.score > criteria.maxMarks) {
        return sendError(
          res,
          `Score for "${scoreItem.criteriaName}" (${scoreItem.score}) exceeds the maximum allowed marks (${criteria.maxMarks})`,
          [],
          400
        );
      }
    }

    // 7. Save Evaluation (pre-save hook automatically caches totalScore)
    const evaluation = await Evaluation.create({
      submissionId,
      judgeId,
      hackathonId,
      scores,
      feedback: feedback || ''
    });

    return sendSuccess(res, 'Evaluation submitted successfully', { evaluation }, 201);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Retrieve detailed evaluation scorecards for a project submission
 * @route   GET /api/evaluations/submission/:submissionId
 * @access  Private (Organizer, Judge who evaluated, Admin)
 */
const getSubmissionEvaluations = async (req, res, next) => {
  try {
    const { submissionId } = req.params;

    const submission = await Submission.findById(submissionId)
      .populate('hackathonId', 'organizer');
    
    if (!submission) {
      return sendError(res, 'Submission not found', [], 404);
    }

    const isOrganizer = submission.hackathonId.organizer.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    const isJudge = req.user.role === 'judge';

    // Retrieve all evaluations for this project
    const evaluations = await Evaluation.find({ submissionId })
      .populate('judgeId', 'name email');

    // Security Gate:
    // Organizers and Admins can see all evaluations.
    // Judges can ONLY see their own evaluations.
    // Participants are blocked from viewing individual score sheets.
    if (!isOrganizer && !isAdmin) {
      if (isJudge) {
        const filtered = evaluations.filter((ev) => ev.judgeId._id.toString() === req.user._id.toString());
        return sendSuccess(res, 'Evaluations loaded', { evaluations: filtered });
      }
      return sendError(res, 'You are not authorized to view evaluations for this submission', [], 403);
    }

    return sendSuccess(res, 'Evaluations loaded successfully', { evaluations });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Generate dynamic leaderboard standings with average scores and tiebreakers
 * @route   GET /api/evaluations/hackathon/:hackathonId/leaderboard
 * @access  Public (if published) or Private (Organizer, Admin)
 */
const getLeaderboard = async (req, res, next) => {
  try {
    const { hackathonId } = req.params;
    const hackathon = await Hackathon.findById(hackathonId);

    if (!hackathon) {
      return sendError(res, 'Hackathon not found', [], 404);
    }

    // 1. Enforce Leaderboard privacy check
    if (!hackathon.publishedResultStatus) {
      const isOrganizer = req.user && hackathon.organizer.toString() === req.user._id.toString();
      const isAdmin = req.user && req.user.role === 'admin';

      if (!isOrganizer && !isAdmin) {
        return sendError(res, 'Results for this hackathon have not been published yet. Please check back later.', [], 403);
      }
    }

    // 2. Fetch all submissions for the hackathon
    const submissions = await Submission.find({ hackathonId })
      .populate('teamId', 'name members')
      .populate('submittedBy', 'name');

    // 3. Compile average scores per submission
    const leaderboardData = [];
    for (const sub of submissions) {
      const evals = await Evaluation.find({ submissionId: sub._id });
      
      let totalScore = 0;
      let averageScore = 0;
      const count = evals.length;

      if (count > 0) {
        totalScore = evals.reduce((sum, ev) => sum + ev.totalScore, 0);
        averageScore = totalScore / count;
      }

      leaderboardData.push({
        teamId: sub.teamId ? sub.teamId._id : null,
        teamName: sub.teamId ? sub.teamId.name : 'Individual/Disbanded',
        projectTitle: sub.projectTitle,
        githubLink: sub.githubLink,
        submittedAt: sub.submittedAt,
        averageScore: parseFloat(averageScore.toFixed(2)),
        evaluationsCount: count
      });
    }

    // 4. Sort standings with Tiebreaker (Higher Average Score first, earlier submission wins ties)
    leaderboardData.sort((a, b) => {
      if (b.averageScore !== a.averageScore) {
        return b.averageScore - a.averageScore;
      }
      // Tiebreaker: earlier submission wins
      return new Date(a.submittedAt) - new Date(b.submittedAt);
    });

    // 5. Append ranking numbers
    const rankedLeaderboard = leaderboardData.map((item, index) => ({
      rank: index + 1,
      ...item
    }));

    return sendSuccess(res, 'Leaderboard compiled successfully', { leaderboard: rankedLeaderboard });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  submitEvaluation,
  getSubmissionEvaluations,
  getLeaderboard
};
