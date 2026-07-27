import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import dashboardService from '../../services/dashboardService';
import teamService from '../../services/teamService';
import { useAuth } from '../../context/AuthContext';

const TeamManagement = () => {
  const { hackathonId } = useParams();
  const { user } = useAuth();
  const [team, setTeam] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Forms states
  const [teamName, setTeamName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const fetchTeamData = async () => {
    try {
      setLoading(true);
      setError('');
      // Use participant dashboard to find team for this hackathon
      const res = await dashboardService.getParticipantDashboard();
      const myTeams = res.data.teams || [];
      const currentTeam = myTeams.find(t => 
        (t.hackathon?._id === hackathonId) || (t.hackathon === hackathonId)
      );
      setTeam(currentTeam || null);
    } catch (err) {
      setError(err.message || 'Failed to fetch team data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeamData();
  }, [hackathonId]);

  const handleCreateTeam = async (e) => {
    e.preventDefault();
    if (!teamName.trim()) return;
    try {
      setActionLoading(true);
      setError('');
      setSuccess('');
      const res = await teamService.createTeam({ name: teamName, hackathonId });
      setSuccess(res.message || 'Team created successfully!');
      fetchTeamData();
    } catch (err) {
      setError(err.message || 'Failed to create team');
    } finally {
      setActionLoading(false);
    }
  };

  const handleInvite = async (e) => {
    e.preventDefault();
    if (!inviteEmail.trim()) return;
    try {
      setActionLoading(true);
      setError('');
      setSuccess('');
      const res = await teamService.inviteMember({ email: inviteEmail, hackathonId });
      setSuccess(res.message || 'Invitation sent successfully!');
      setInviteEmail('');
    } catch (err) {
      setError(err.message || 'Failed to send invite');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRemoveMember = async (memberId) => {
    if (!window.confirm('Are you sure you want to remove this member?')) return;
    try {
      setActionLoading(true);
      setError('');
      setSuccess('');
      const res = await teamService.removeMember(team._id, memberId);
      setSuccess(res.message || 'Member removed');
      fetchTeamData();
    } catch (err) {
      setError(err.message || 'Failed to remove member');
    } finally {
      setActionLoading(false);
    }
  };

  const handleTransferLeadership = async (memberId) => {
    if (!window.confirm('Transfer leadership to this member?')) return;
    try {
      setActionLoading(true);
      setError('');
      setSuccess('');
      const res = await teamService.transferLeadership(team._id, memberId);
      setSuccess(res.message || 'Leadership transferred');
      fetchTeamData();
    } catch (err) {
      setError(err.message || 'Failed to transfer leadership');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteTeam = async () => {
    if (!window.confirm('Are you sure you want to delete the team? This action is irreversible.')) return;
    try {
      setActionLoading(true);
      setError('');
      setSuccess('');
      const res = await teamService.deleteTeam(team._id);
      setSuccess(res.message || 'Team deleted');
      setTeam(null);
    } catch (err) {
      setError(err.message || 'Failed to delete team');
    } finally {
      setActionLoading(false);
    }
  };

  const handleLeaveTeam = async () => {
    if (!window.confirm('Are you sure you want to leave the team?')) return;
    try {
      setActionLoading(true);
      setError('');
      setSuccess('');
      const res = await teamService.leaveTeam(team._id);
      setSuccess(res.message || 'You left the team');
      setTeam(null);
    } catch (err) {
      setError(err.message || 'Failed to leave team');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  const isLeader = team && team.leader && (team.leader._id === user._id || team.leader === user._id);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-10">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">
              Team Management
            </h1>
            <p className="text-slate-400 text-sm mt-1">
              {team ? `Managing team: ${team.name}` : 'Create a team for this hackathon'}
            </p>
          </div>
          <Link to="/participant/dashboard" className="text-sm text-indigo-400 hover:text-indigo-300 font-medium">
            ← Back to Dashboard
          </Link>
        </div>

        {/* Alerts */}
        {error && (
          <div className="bg-red-950/40 border border-red-900/50 text-red-400 text-sm p-4 rounded-xl flex items-center gap-2">
            <span>⚠️</span><p>{error}</p>
          </div>
        )}
        {success && (
          <div className="bg-emerald-950/40 border border-emerald-900/50 text-emerald-400 text-sm p-4 rounded-xl flex items-center gap-2">
            <span>✅</span><p>{success}</p>
          </div>
        )}

        {/* State: No Team */}
        {!team ? (
          <div className="bg-slate-900 border border-slate-850 rounded-2xl p-6 shadow max-w-lg mx-auto">
            <h2 className="text-xl font-bold text-white mb-4">Create a New Team</h2>
            <form onSubmit={handleCreateTeam} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Team Name</label>
                <input
                  type="text"
                  required
                  value={teamName}
                  onChange={(e) => setTeamName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition"
                  placeholder="e.g. Code Ninjas"
                />
              </div>
              <button
                type="submit"
                disabled={actionLoading}
                className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-800 text-white font-semibold py-2.5 rounded-xl shadow-lg transition"
              >
                {actionLoading ? 'Creating...' : 'Create Team'}
              </button>
            </form>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Team Info & Actions */}
            <div className="md:col-span-1 space-y-6">
              <div className="bg-slate-900 border border-slate-850 rounded-2xl p-6 shadow">
                <h3 className="text-lg font-bold text-white mb-1">{team.name}</h3>
                <p className="text-xs text-indigo-400 mb-4">{team.hackathon?.title || 'Hackathon Team'}</p>
                
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-400">Members</span>
                    <span className="font-semibold">{team.membersCount || (team.members?.length + 1)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-400">Status</span>
                    <span className={`text-xs px-2 py-0.5 rounded font-semibold ${team.submission ? 'bg-emerald-950 text-emerald-400' : 'bg-amber-950 text-amber-400'}`}>
                      {team.submission ? 'Submitted' : 'Pending'}
                    </span>
                  </div>
                </div>

                <div className="mt-6 pt-6 border-t border-slate-800 space-y-3">
                  {isLeader ? (
                    <button
                      onClick={handleDeleteTeam}
                      disabled={actionLoading}
                      className="w-full bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white border border-red-500/30 font-semibold py-2 rounded-lg transition text-sm"
                    >
                      Delete Team
                    </button>
                  ) : (
                    <button
                      onClick={handleLeaveTeam}
                      disabled={actionLoading}
                      className="w-full bg-slate-800 hover:bg-slate-700 text-white font-semibold py-2 rounded-lg transition text-sm"
                    >
                      Leave Team
                    </button>
                  )}
                  <Link
                    to={`/participant/hackathons/${hackathonId}/submit`}
                    className="block text-center w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 rounded-lg transition text-sm shadow"
                  >
                    Manage Submission
                  </Link>
                </div>
              </div>

              {/* Invite Form (Leader only) */}
              {isLeader && (
                <div className="bg-slate-900 border border-slate-850 rounded-2xl p-6 shadow">
                  <h3 className="text-sm font-bold text-white mb-3">Invite Member</h3>
                  <form onSubmit={handleInvite} className="space-y-3">
                    <input
                      type="email"
                      required
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                      placeholder="Participant Email"
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                    />
                    <button
                      type="submit"
                      disabled={actionLoading}
                      className="w-full bg-slate-800 hover:bg-slate-700 text-white font-semibold py-2 rounded-lg transition text-sm"
                    >
                      {actionLoading ? 'Sending...' : 'Send Invite'}
                    </button>
                  </form>
                </div>
              )}
            </div>

            {/* Members List */}
            <div className="md:col-span-2 bg-slate-900 border border-slate-850 rounded-2xl p-6 shadow">
              <h3 className="text-lg font-bold text-white tracking-wide border-b border-slate-800 pb-3 mb-4">Team Members</h3>
              <div className="space-y-3">
                {/* Leader */}
                <div className="flex items-center justify-between bg-slate-950 border border-slate-850 p-4 rounded-xl">
                  <div>
                    <p className="font-semibold text-white flex items-center gap-2">
                      {team.leader?.name} 
                      <span className="text-[10px] bg-amber-500/20 text-amber-400 border border-amber-500/30 px-2 py-0.5 rounded-full uppercase">Leader</span>
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5">{team.leader?.email}</p>
                  </div>
                </div>

                {/* Other Members */}
                {team.members?.map((member) => {
                  const m = member.userId || member; // Depending on population
                  return (
                    <div key={m._id} className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-950 border border-slate-850 p-4 rounded-xl">
                      <div>
                        <p className="font-semibold text-white">{m.name}</p>
                        <p className="text-xs text-slate-400 mt-0.5">{m.email}</p>
                      </div>
                      {isLeader && (
                        <div className="flex gap-2 w-full sm:w-auto">
                          <button
                            onClick={() => handleTransferLeadership(m._id)}
                            disabled={actionLoading}
                            className="flex-1 sm:flex-initial bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs px-3 py-1.5 rounded-lg border border-slate-700 transition"
                          >
                            Make Leader
                          </button>
                          <button
                            onClick={() => handleRemoveMember(m._id)}
                            disabled={actionLoading}
                            className="flex-1 sm:flex-initial bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white font-semibold text-xs px-3 py-1.5 rounded-lg border border-red-500/30 transition"
                          >
                            Remove
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
                {(!team.members || team.members.length === 0) && (
                  <p className="text-sm text-slate-400 py-4 text-center">No other members in the team.</p>
                )}
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default TeamManagement;
