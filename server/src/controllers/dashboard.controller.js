const User = require('../models/user.model');
const Hackathon = require('../models/hackathon.model');
const Registration = require('../models/registration.model');
const Team = require('../models/team.model');
const Submission = require('../models/submission.model');
const Evaluation = require('../models/evaluation.model');
const TeamInvitation = require('../models/teamInvitation.model');
const { sendSuccess, sendError } = require('../utils/response');

/**
 * @desc    Get Admin dashboard statistics
 * @route   GET /api/dashboards/admin
 * @access  Private (Admin)
 */
const getAdminDashboard = async (req, res, next) => {
  try {
    const totalUsersCount = await User.countDocuments();
    const totalHackathonsCount = await Hackathon.countDocuments();
    const totalTeamsCount = await Team.countDocuments();
    const totalSubmissionsCount = await Submission.countDocuments();

    // User counts by role
    const usersByRole = {
      admin: await User.countDocuments({ role: 'admin' }),
      organizer: await User.countDocuments({ role: 'organizer' }),
      participant: await User.countDocuments({ role: 'participant' }),
      judge: await User.countDocuments({ role: 'judge' })
    };

    // Hackathon status counters
    const hackstatus = ['Draft', 'Registration Open', 'Registration Closed', 'Ongoing', 'Judging', 'Completed', 'Cancelled'];
    const hackathonsByStatus = {};
    for (const status of hackstatus) {
      hackathonsByStatus[status] = await Hackathon.countDocuments({ status });
    }

    // Recent activities
    const recentUsers = await User.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select('name email role createdAt');

    const recentHackathons = await Hackathon.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select('title theme status createdAt');

    return sendSuccess(res, 'Admin stats loaded successfully', {
      stats: {
        totalUsersCount,
        totalHackathonsCount,
        totalTeamsCount,
        totalSubmissionsCount,
        usersByRole,
        hackathonsByStatus
      },
      recentUsers,
      recentHackathons
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get Organizer dashboard statistics
 * @route   GET /api/dashboards/organizer
 * @access  Private (Organizer)
 */
const getOrganizerDashboard = async (req, res, next) => {
  try {
    const organizerId = req.user._id;

    // Retrieve organizer's hackathons
    const hackathons = await Hackathon.find({ organizer: organizerId })
      .sort({ createdAt: -1 });
    const hackathonIds = hackathons.map((h) => h._id);

    const myHackathonsCount = hackathons.length;
    const myTotalRegistrationsCount = await Registration.countDocuments({ hackathonId: { $in: hackathonIds } });
    const myTotalTeamsCount = await Team.countDocuments({ hackathonId: { $in: hackathonIds } });
    const myTotalSubmissionsCount = await Submission.countDocuments({ hackathonId: { $in: hackathonIds } });

    // Compile breakdown statistics for each hackathon
    const hackathonsBreakdown = [];
    for (const h of hackathons) {
      const regCount = await Registration.countDocuments({ hackathonId: h._id });
      const teamCount = await Team.countDocuments({ hackathonId: h._id });
      const subCount = await Submission.countDocuments({ hackathonId: h._id });

      hackathonsBreakdown.push({
        _id: h._id,
        title: h.title,
        slug: h.slug,
        theme: h.theme,
        status: h.status,
        startDate: h.startDate,
        endDate: h.endDate,
        publishedResultStatus: h.publishedResultStatus,
        registrationCount: regCount,
        teamCount: teamCount,
        submissionCount: subCount
      });
    }

    return sendSuccess(res, 'Organizer stats loaded successfully', {
      stats: {
        myHackathonsCount,
        myTotalRegistrationsCount,
        myTotalTeamsCount,
        myTotalSubmissionsCount
      },
      hackathons: hackathonsBreakdown
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get Participant dashboard statistics
 * @route   GET /api/dashboards/participant
 * @access  Private (Participant)
 */
const getParticipantDashboard = async (req, res, next) => {
  try {
    const participantId = req.user._id;

    const myRegistrationsCount = await Registration.countDocuments({ userId: participantId });
    const myTeamsCount = await Team.countDocuments({
      $or: [{ leader: participantId }, { members: participantId }]
    });
    const myPendingInvitationsCount = await TeamInvitation.countDocuments({
      email: req.user.email,
      status: 'Pending',
      expiresAt: { $gt: Date.now() }
    });

    // Compile active registration sheets
    const registrations = await Registration.find({ userId: participantId })
      .populate('hackathonId', 'title slug theme status startDate endDate')
      .sort({ createdAt: -1 });

    // Compile team workspaces details
    const rawTeams = await Team.find({
      $or: [{ leader: participantId }, { members: participantId }]
    })
      .populate('hackathonId', 'title slug startDate endDate submissionDeadline')
      .populate('leader', 'name email')
      .populate('members', 'name email');

    const teams = [];
    for (const t of rawTeams) {
      const submission = await Submission.findOne({ teamId: t._id, hackathonId: t.hackathonId._id })
        .select('projectTitle status submittedAt');

      teams.push({
        _id: t._id,
        name: t.name,
        hackathon: t.hackathonId,
        leader: t.leader,
        membersCount: t.members.length,
        members: t.members,
        submission: submission || null
      });
    }

    // Compile active invitations
    const invitations = await TeamInvitation.find({
      email: req.user.email,
      status: 'Pending',
      expiresAt: { $gt: Date.now() }
    })
      .populate('teamId', 'name')
      .populate('inviterId', 'name email')
      .populate('hackathonId', 'title theme');

    return sendSuccess(res, 'Participant stats loaded successfully', {
      stats: {
        myRegistrationsCount,
        myTeamsCount,
        myPendingInvitationsCount
      },
      registrations,
      teams,
      invitations
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get Judge dashboard statistics
 * @route   GET /api/dashboards/judge
 * @access  Private (Judge)
 */
const getJudgeDashboard = async (req, res, next) => {
  try {
    const judgeId = req.user._id;

    // Retrieve assigned hackathons
    const hackathons = await Hackathon.find({ assignedJudges: judgeId })
      .sort({ createdAt: -1 });
    const hackathonIds = hackathons.map((h) => h._id);

    const assignedHackathonsCount = hackathons.length;
    const evaluatedSubmissionsCount = await Evaluation.countDocuments({ judgeId });

    // Calculate assignments status details per hackathon
    const hackathonsBreakdown = [];
    let totalPendingEvaluations = 0;

    for (const h of hackathons) {
      const totalSubmissions = await Submission.countDocuments({ hackathonId: h._id });
      const evaluatedSubmissions = await Evaluation.countDocuments({ judgeId, hackathonId: h._id });
      const pendingSubmissions = totalSubmissions - evaluatedSubmissions;
      totalPendingEvaluations += pendingSubmissions;

      hackathonsBreakdown.push({
        _id: h._id,
        title: h.title,
        slug: h.slug,
        theme: h.theme,
        status: h.status,
        submissionsCount: totalSubmissions,
        evaluatedCount: evaluatedSubmissions,
        pendingCount: pendingSubmissions
      });
    }

    return sendSuccess(res, 'Judge stats loaded successfully', {
      stats: {
        assignedHackathonsCount,
        evaluatedSubmissionsCount,
        pendingEvaluationsCount: totalPendingEvaluations
      },
      hackathons: hackathonsBreakdown
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get Public stats
 * @route   GET /api/dashboards/public-stats
 * @access  Public
 */
const getPublicStats = async (req, res, next) => {
  try {
    const totalHackathons = await Hackathon.countDocuments({ status: { $ne: 'Draft' } });
    const totalParticipants = await User.countDocuments({ role: 'participant' });
    const totalSubmissions = await Submission.countDocuments();
    const totalTeams = await Team.countDocuments();

    const featuredHackathons = await Hackathon.find({ featuredStatus: true, status: { $ne: 'Draft' } })
      .select('title slug theme status startDate endDate banner shortDescription')
      .limit(3);

    const upcomingHackathons = await Hackathon.find({ 
      startDate: { $gt: new Date() },
      status: 'Registration Open'
    })
      .select('title slug theme status startDate endDate banner shortDescription')
      .limit(4);

    return sendSuccess(res, 'Public stats retrieved successfully', {
      stats: {
        totalHackathons,
        totalParticipants,
        totalSubmissions,
        totalTeams
      },
      featuredHackathons,
      upcomingHackathons
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAdminDashboard,
  getOrganizerDashboard,
  getParticipantDashboard,
  getJudgeDashboard,
  getPublicStats
};
