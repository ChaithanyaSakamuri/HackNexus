const crypto = require('crypto');
const Team = require('../models/team.model');
const TeamInvitation = require('../models/teamInvitation.model');
const Registration = require('../models/registration.model');
const Hackathon = require('../models/hackathon.model');
const User = require('../models/user.model');
const { sendSuccess, sendError } = require('../utils/response');
const sendEmail = require('../utils/email');
const Notification = require('../models/notification.model');

/**
 * Helper: Verifies that registration deadline has not passed.
 */
const verifyTimeline = async (hackathonId) => {
  const hackathon = await Hackathon.findById(hackathonId);
  if (!hackathon) throw new Error('Hackathon not found');
  
  const now = new Date();
  if (new Date(hackathon.registrationDeadline) < now) {
    throw new Error('Action blocked: The registration deadline for this hackathon has passed');
  }
  return hackathon;
};

/**
 * Helper: Verifies if user has an Approved registration for this hackathon.
 */
const verifyUserRegistration = async (userId, hackathonId) => {
  const reg = await Registration.findOne({ userId, hackathonId });
  if (!reg || reg.status !== 'Approved') {
    throw new Error('User must register individually and be approved before participating in a team');
  }
};

/**
 * Helper: Verifies if user is already part of any team in this hackathon.
 */
const verifyUserTeamStatus = async (userId, hackathonId) => {
  const inTeam = await Team.findOne({
    hackathonId,
    $or: [{ leader: userId }, { members: userId }]
  });
  if (inTeam) {
    throw new Error('User is already a member or leader of a team in this hackathon');
  }
};

/**
 * @desc    Create a new team
 * @route   POST /api/teams
 * @access  Private (Participant)
 */
const createTeam = async (req, res, next) => {
  try {
    const { name, hackathonId } = req.body;
    const userId = req.user._id;

    // 1. Verify timeline
    const hackathon = await verifyTimeline(hackathonId);

    // 2. Verify individual registration is approved
    await verifyUserRegistration(userId, hackathonId);

    // 3. Verify user is not already in a team
    await verifyUserTeamStatus(userId, hackathonId);

    // 4. Verify team name uniqueness within this hackathon
    const nameCollision = await Team.findOne({ name, hackathonId });
    if (nameCollision) {
      return sendError(res, 'A team with this name already exists in this hackathon', [], 400);
    }

    // 5. Create team (Leader is added as first member)
    const team = await Team.create({
      name,
      hackathonId,
      leader: userId,
      members: [userId]
    });

    return sendSuccess(res, 'Team created successfully', { team }, 201);
  } catch (error) {
    if (error.message.startsWith('Action blocked') || error.message.startsWith('User must') || error.message.startsWith('User is already')) {
      return sendError(res, error.message, [], 400);
    }
    next(error);
  }
};

/**
 * @desc    Invite a registered participant to the team by email
 * @route   POST /api/teams/invite
 * @access  Private (Participant - Team Leader)
 */
const inviteMember = async (req, res, next) => {
  try {
    const { email, hackathonId } = req.body;
    const userId = req.user._id;

    // 1. Verify timeline
    const hackathon = await verifyTimeline(hackathonId);

    // 2. Verify logged user is the leader of the active team
    const team = await Team.findOne({ leader: userId, hackathonId });
    if (!team) {
      return sendError(res, 'Only the team leader can invite members', [], 403);
    }

    // 3. Verify team size limits (including pending invites)
    const pendingInvites = await TeamInvitation.countDocuments({
      teamId: team._id,
      status: 'Pending',
      expiresAt: { $gt: Date.now() }
    });

    if (team.members.length + pendingInvites >= hackathon.maxTeamSize) {
      return sendError(res, `Team has reached capacity limit of ${hackathon.maxTeamSize} (including pending invitations)`, [], 400);
    }

    // 4. Find invitee user by email
    const invitee = await User.findOne({ email });
    if (!invitee || invitee.role !== 'participant') {
      return sendError(res, 'Invitee must have a registered participant account on HackNexus', [], 400);
    }

    // 5. Verify invitee individual registration is approved
    await verifyUserRegistration(invitee._id, hackathonId);

    // 6. Verify invitee is not already in any team
    await verifyUserTeamStatus(invitee._id, hackathonId);

    // 7. Check duplicate invitation
    const existingInvite = await TeamInvitation.findOne({
      teamId: team._id,
      email,
      status: 'Pending',
      expiresAt: { $gt: Date.now() }
    });
    if (existingInvite) {
      return sendError(res, 'An active invitation has already been sent to this user', [], 400);
    }

    // 8. Generate invitation token and expiry (24 hours)
    const rawToken = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

    const invitation = await TeamInvitation.create({
      teamId: team._id,
      hackathonId,
      email,
      inviterId: userId,
      token: rawToken,
      expiresAt
    });

    // 9. Log invitation link for dev manual testing
    const inviteUrl = `${req.protocol}://${req.get('host')}/api/teams/invitations/accept?token=${rawToken}`;
    console.log('\n--- ✉️ TEAM INVITATION SENT ---');
    console.log(`Team: ${team.name}`);
    console.log(`Invitee: ${email}`);
    console.log(`Accept URL: ${inviteUrl}`);
    console.log('-------------------------------\n');

    // 10. Write in-app notification for invitee
    if (invitee) {
      await Notification.create({
        userId: invitee._id,
        title: 'New Team Invitation',
        message: `You have been invited by ${req.user.name} to join the team "${team.name}" for the hackathon "${hackathon.title}".`
      });
    }

    // 11. Dispatch Email Alert
    await sendEmail({
      to: email,
      subject: `Team Invitation: Join "${team.name}" on HackNexus`,
      text: `Hi there!\n\nYou have been invited by ${req.user.name} to join the team "${team.name}" for "${hackathon.title}" on HackNexus.\n\nAccept your invitation directly from your dashboard or join by clicking this link:\n${req.protocol}://${req.get('host')}/api/teams/invitations/accept?token=${rawToken}\n\nBest regards,\nHackNexus Team`
    });

    return sendSuccess(res, `Invitation sent to ${email} successfully`, { invitation });
  } catch (error) {
    if (error.message.startsWith('Action blocked') || error.message.startsWith('User must') || error.message.startsWith('User is already')) {
      return sendError(res, error.message, [], 400);
    }
    next(error);
  }
};

/**
 * @desc    Accept a team invitation
 * @route   POST /api/teams/invitations/:token/accept
 * @access  Private (Participant)
 */
const acceptInvitation = async (req, res, next) => {
  try {
    const { token } = req.params;

    // 1. Find invitation doc
    const invitation = await TeamInvitation.findOne({
      token,
      status: 'Pending',
      expiresAt: { $gt: Date.now() }
    });

    if (!invitation) {
      return sendError(res, 'Invitation is invalid or has expired', [], 400);
    }

    // 2. Authorization: verify logged user email matches invitee email
    if (invitation.email !== req.user.email) {
      return sendError(res, 'This invitation is not addressed to your email', [], 403);
    }

    // 3. Verify timeline
    const hackathon = await verifyTimeline(invitation.hackathonId);

    // 4. Verify invitee registration and current team status
    await verifyUserRegistration(req.user._id, invitation.hackathonId);
    await verifyUserTeamStatus(req.user._id, invitation.hackathonId);

    // 5. Verify team capacity limits
    const team = await Team.findById(invitation.teamId);
    if (!team) {
      return sendError(res, 'The team no longer exists', [], 404);
    }

    if (team.members.length >= hackathon.maxTeamSize) {
      return sendError(res, `The team is already full (Limit: ${hackathon.maxTeamSize})`, [], 400);
    }

    // 6. Update Team membership and Mark Invitation Accepted
    team.members.push(req.user._id);
    await team.save();

    invitation.status = 'Accepted';
    await invitation.save();

    // Clean up other pending invitations for this user for this specific hackathon
    await TeamInvitation.updateMany(
      { email: req.user.email, hackathonId: invitation.hackathonId, status: 'Pending' },
      { status: 'Rejected' }
    );

    return sendSuccess(res, `Successfully joined team: ${team.name}`, { team });
  } catch (error) {
    if (error.message.startsWith('Action blocked') || error.message.startsWith('User must') || error.message.startsWith('User is already')) {
      return sendError(res, error.message, [], 400);
    }
    next(error);
  }
};

/**
 * @desc    Reject a team invitation
 * @route   POST /api/teams/invitations/:token/reject
 * @access  Private (Participant)
 */
const rejectInvitation = async (req, res, next) => {
  try {
    const { token } = req.params;

    const invitation = await TeamInvitation.findOne({
      token,
      status: 'Pending',
      expiresAt: { $gt: Date.now() }
    });

    if (!invitation) {
      return sendError(res, 'Invitation is invalid or has expired', [], 400);
    }

    if (invitation.email !== req.user.email) {
      return sendError(res, 'This invitation is not addressed to your email', [], 403);
    }

    invitation.status = 'Rejected';
    await invitation.save();

    return sendSuccess(res, 'Invitation declined successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Leave team
 * @route   POST /api/teams/:id/leave
 * @access  Private (Participant)
 */
const leaveTeam = async (req, res, next) => {
  try {
    const team = await Team.findById(req.params.id);
    if (!team) {
      return sendError(res, 'Team not found', [], 404);
    }

    // Verify timeline
    await verifyTimeline(team.hackathonId);

    const userId = req.user._id;

    // Check membership
    const isMember = team.members.includes(userId);
    if (!isMember) {
      return sendError(res, 'You are not a member of this team', [], 400);
    }

    // Check if leader
    if (team.leader.toString() === userId.toString()) {
      if (team.members.length > 1) {
        return sendError(res, 'Please transfer team leadership before leaving', [], 400);
      } else {
        // If leader is the only member, leave causes team deletion
        await Team.findByIdAndDelete(team._id);
        return sendSuccess(res, 'You left the team. As you were the last member, the team has been disbanded.');
      }
    }

    // Remove member
    team.members = team.members.filter((id) => id.toString() !== userId.toString());
    await team.save();

    return sendSuccess(res, 'Successfully left the team');
  } catch (error) {
    if (error.message.startsWith('Action blocked')) {
      return sendError(res, error.message, [], 400);
    }
    next(error);
  }
};

/**
 * @desc    Remove a member from the team
 * @route   POST /api/teams/:id/remove-member
 * @access  Private (Participant - Team Leader)
 */
const removeMember = async (req, res, next) => {
  try {
    const { memberId } = req.body;
    const team = await Team.findById(req.params.id);

    if (!team) {
      return sendError(res, 'Team not found', [], 404);
    }

    // Verify timeline
    await verifyTimeline(team.hackathonId);

    // Verify logged user is leader
    if (team.leader.toString() !== req.user._id.toString()) {
      return sendError(res, 'Only the team leader can remove members', [], 403);
    }

    if (memberId.toString() === req.user._id.toString()) {
      return sendError(res, 'You cannot remove yourself. Use leave team instead.', [], 400);
    }

    // Verify member is in team
    const inTeam = team.members.includes(memberId);
    if (!inTeam) {
      return sendError(res, 'User is not a member of this team', [], 400);
    }

    // Remove member
    team.members = team.members.filter((id) => id.toString() !== memberId.toString());
    await team.save();

    return sendSuccess(res, 'Member removed successfully', { team });
  } catch (error) {
    if (error.message.startsWith('Action blocked')) {
      return sendError(res, error.message, [], 400);
    }
    next(error);
  }
};

/**
 * @desc    Transfer team leadership
 * @route   POST /api/teams/:id/transfer-leadership
 * @access  Private (Participant - Team Leader)
 */
const transferLeadership = async (req, res, next) => {
  try {
    const { memberId } = req.body;
    const team = await Team.findById(req.params.id);

    if (!team) {
      return sendError(res, 'Team not found', [], 404);
    }

    // Verify timeline
    await verifyTimeline(team.hackathonId);

    // Verify logged user is leader
    if (team.leader.toString() !== req.user._id.toString()) {
      return sendError(res, 'Only the team leader can transfer leadership', [], 403);
    }

    // Verify target member is in team
    const inTeam = team.members.includes(memberId);
    if (!inTeam) {
      return sendError(res, 'Target user is not a member of this team', [], 400);
    }

    // Set new leader
    team.leader = memberId;
    await team.save();

    return sendSuccess(res, 'Leadership transferred successfully', { team });
  } catch (error) {
    if (error.message.startsWith('Action blocked')) {
      return sendError(res, error.message, [], 400);
    }
    next(error);
  }
};

/**
 * @desc    Delete team
 * @route   DELETE /api/teams/:id
 * @access  Private (Participant - Team Leader)
 */
const deleteTeam = async (req, res, next) => {
  try {
    const team = await Team.findById(req.params.id);

    if (!team) {
      return sendError(res, 'Team not found', [], 404);
    }

    // Verify timeline
    await verifyTimeline(team.hackathonId);

    // Verify logged user is leader
    if (team.leader.toString() !== req.user._id.toString()) {
      return sendError(res, 'Only the team leader can delete this team', [], 403);
    }

    await Team.findByIdAndDelete(team._id);

    // Delete all pending invitations for this team
    await TeamInvitation.deleteMany({ teamId: team._id });

    return sendSuccess(res, 'Team disbanded successfully');
  } catch (error) {
    if (error.message.startsWith('Action blocked')) {
      return sendError(res, error.message, [], 400);
    }
    next(error);
  }
};

module.exports = {
  createTeam,
  inviteMember,
  acceptInvitation,
  rejectInvitation,
  leaveTeam,
  removeMember,
  transferLeadership,
  deleteTeam
};
