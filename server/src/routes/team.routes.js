const express = require('express');
const {
  createTeam,
  inviteMember,
  acceptInvitation,
  rejectInvitation,
  leaveTeam,
  removeMember,
  transferLeadership,
  deleteTeam
} = require('../controllers/team.controller');
const { validateCreateTeam, validateInvite } = require('../validators/team.validator');
const { protect, restrictTo } = require('../middleware/auth.middleware');

const router = express.Router();

// All team routes require authentication and participant role access (except custom admin view extensions if added later)
router.use(protect);
router.use(restrictTo('participant'));

router.post('/', validateCreateTeam, createTeam);
router.post('/invite', validateInvite, inviteMember);
router.post('/invitations/:token/accept', acceptInvitation);
router.post('/invitations/:token/reject', rejectInvitation);
router.post('/:id/leave', leaveTeam);
router.post('/:id/remove-member', removeMember);
router.post('/:id/transfer-leadership', transferLeadership);
router.delete('/:id', deleteTeam);

module.exports = router;
