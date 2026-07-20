const Registration = require('../models/registration.model');
const Hackathon = require('../models/hackathon.model');
const User = require('../models/user.model');
const { sendSuccess, sendError } = require('../utils/response');
const sendEmail = require('../utils/email');
const Notification = require('../models/notification.model');

/**
 * @desc    Register individually for a hackathon
 * @route   POST /api/registrations
 * @access  Private (Participant)
 */
const registerHackathon = async (req, res, next) => {
  try {
    const { hackathonId } = req.body;
    const userId = req.user._id;

    // 1. Enforce participant role
    if (req.user.role !== 'participant') {
      return sendError(res, 'Only participants can register for hackathons', [], 403);
    }

    // 2. Verify hackathon exists and is open
    const hackathon = await Hackathon.findById(hackathonId);
    if (!hackathon) {
      return sendError(res, 'Hackathon not found', [], 404);
    }

    if (hackathon.status !== 'Registration Open') {
      return sendError(res, `Registration is currently closed (Status: ${hackathon.status})`, [], 400);
    }

    const now = new Date();
    if (new Date(hackathon.registrationDeadline) < now) {
      return sendError(res, 'The registration deadline for this hackathon has passed', [], 400);
    }

    // 3. Prevent duplicate registration
    const existing = await Registration.findOne({ userId, hackathonId });
    if (existing) {
      if (existing.status === 'Cancelled') {
        // Reactivate registration
        existing.status = 'Pending';
        existing.rejectionReason = '';
        await existing.save();
        return sendSuccess(res, 'Re-registered successfully. Awaiting organizer approval.', { registration: existing }, 200);
      }
      return sendError(res, 'You have already registered for this hackathon', [], 400);
    }

    // 4. Create registration doc
    const registration = await Registration.create({
      userId,
      hackathonId,
      status: 'Pending'
    });

    return sendSuccess(res, 'Registered successfully. Awaiting organizer approval.', { registration }, 201);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Cancel registration before cut-off
 * @route   POST /api/registrations/:id/cancel
 * @access  Private (Participant)
 */
const cancelRegistration = async (req, res, next) => {
  try {
    const registration = await Registration.findById(req.params.id);
    if (!registration) {
      return sendError(res, 'Registration details not found', [], 404);
    }

    // Authorization: only the registering user can cancel
    if (registration.userId.toString() !== req.user._id.toString()) {
      return sendError(res, 'You are not authorized to cancel this registration', [], 403);
    }

    if (registration.status === 'Cancelled') {
      return sendError(res, 'Registration is already cancelled', [], 400);
    }

    // Verify deadline has not passed
    const hackathon = await Hackathon.findById(registration.hackathonId);
    if (hackathon) {
      const now = new Date();
      if (new Date(hackathon.registrationDeadline) < now) {
        return sendError(res, 'Cannot cancel registration after the registration deadline has passed', [], 400);
      }
    }

    registration.status = 'Cancelled';
    await registration.save();

    return sendSuccess(res, 'Registration cancelled successfully', { registration });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all registrations for a hackathon
 * @route   GET /api/registrations/hackathon/:hackathonId
 * @access  Private (Organizer, Admin)
 */
const getHackathonRegistrations = async (req, res, next) => {
  try {
    const { hackathonId } = req.params;
    const hackathon = await Hackathon.findById(hackathonId);

    if (!hackathon) {
      return sendError(res, 'Hackathon not found', [], 404);
    }

    // Check permissions: only the organizer of this event or admin can check
    const isOwner = hackathon.organizer.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return sendError(res, 'You are not authorized to view registrations for this hackathon', [], 403);
    }

    const registrations = await Registration.find({ hackathonId })
      .populate('userId', 'name email profilePicture')
      .sort({ createdAt: -1 });

    return sendSuccess(res, 'Registrations loaded successfully', { registrations });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Approve or Reject registration
 * @route   PUT /api/registrations/:id/status
 * @access  Private (Organizer, Admin)
 */
const updateRegistrationStatus = async (req, res, next) => {
  try {
    const { status, rejectionReason } = req.body;

    const registration = await Registration.findById(req.params.id);
    if (!registration) {
      return sendError(res, 'Registration record not found', [], 404);
    }

    const hackathon = await Hackathon.findById(registration.hackathonId);
    if (!hackathon) {
      return sendError(res, 'Hackathon associated with registration not found', [], 404);
    }

    // Permissions: owner organizer or admin
    const isOwner = hackathon.organizer.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return sendError(res, 'You are not authorized to manage this registration status', [], 403);
    }

    registration.status = status;
    registration.rejectionReason = status === 'Rejected' ? rejectionReason : '';
    await registration.save();

    // Send notifications to the applicant
    const applicant = await User.findById(registration.userId);
    if (applicant) {
      await Notification.create({
        userId: applicant._id,
        title: `Registration ${status}`,
        message: status === 'Approved'
          ? `Congratulations! Your registration for "${hackathon.title}" has been approved. You can now form or join a team.`
          : `Your registration for "${hackathon.title}" was declined. Reason: ${rejectionReason}`
      });

      await sendEmail({
        to: applicant.email,
        subject: `HackNexus: Registration Status Update for "${hackathon.title}"`,
        text: status === 'Approved'
          ? `Hi ${applicant.name},\n\nWe are pleased to inform you that your registration for the hackathon "${hackathon.title}" has been Approved!\n\nYou can now log in to HackNexus, create a team, or join an existing team workspace.\n\nBest regards,\nHackNexus Team`
          : `Hi ${applicant.name},\n\nYour registration for the hackathon "${hackathon.title}" was reviewed. Unfortunately, it was declined.\n\nReason: ${rejectionReason}\n\nBest regards,\nHackNexus Team`
      });
    }

    return sendSuccess(res, `Registration status updated to ${status} successfully`, { registration });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerHackathon,
  cancelRegistration,
  getHackathonRegistrations,
  updateRegistrationStatus
};
