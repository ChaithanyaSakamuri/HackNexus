import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import dashboardService from '../../services/dashboardService';
import teamService from '../../services/teamService';

const ParticipantDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const fetchParticipantData = async () => {
    try {
      setLoading(true);
      const res = await dashboardService.getParticipantDashboard();
      setData(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load participant workspace.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchParticipantData();
  }, []);

  const handleAcceptInvite = async (token) => {
    try {
      setActionLoading(true);
      setError('');
      setSuccessMessage('');
      const res = await teamService.acceptInvitation(token);
      setSuccessMessage(res.message || 'Joined team successfully!');
      // Reload stats
      await fetchParticipantData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to accept invitation.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRejectInvite = async (token) => {
    try {
      setActionLoading(true);
      setError('');
      setSuccessMessage('');
      await teamService.rejectInvitation(token);
      setSuccessMessage('Invitation declined successfully.');
      await fetchParticipantData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to decline invitation.');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 text-slate-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500 mx-auto mb-4"></div>
          <p className="text-slate-400">Loading participant workspace...</p>
        </div>
      </div>
    );
  }

  const { stats, registrations, teams, invitations } = data || {};

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-10">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">
              Participant Workspace
            </h1>
            <p className="text-slate-400 text-sm mt-1">Track registrations, team workspaces, and project submission deadlines</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right hidden md:block">
              <p className="text-sm font-medium">{user?.name}</p>
              <span className="text-xs bg-indigo-950 text-indigo-400 border border-indigo-900 px-2 py-0.5 rounded-full font-semibold uppercase">
                {user?.role}
              </span>
            </div>
            <button 
              onClick={logout}
              className="bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white border border-red-500/30 font-semibold px-4 py-2 rounded-xl transition cursor-pointer"
            >
              Logout
            </button>
          </div>
        </div>

        {/* Messaging alerts */}
        {error && (
          <div className="bg-red-950/40 border border-red-900/50 text-red-400 text-sm p-4 rounded-xl flex items-center gap-2">
            <span>⚠️</span>
            <p>{error}</p>
          </div>
        )}
        {successMessage && (
          <div className="bg-emerald-950/40 border border-emerald-900/50 text-emerald-400 text-sm p-4 rounded-xl flex items-center gap-2">
            <span>✅</span>
            <p>{successMessage}</p>
          </div>
        )}

        {/* Summary metrics cards */}
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-slate-900 border border-slate-850 p-6 rounded-2xl shadow hover:border-slate-800 transition duration-300">
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider block mb-1">Registered Events</span>
            <h3 className="text-3xl font-black text-white">{stats?.myRegistrationsCount}</h3>
          </div>
          <div className="bg-slate-900 border border-slate-850 p-6 rounded-2xl shadow hover:border-slate-800 transition duration-300">
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider block mb-1">My Teams</span>
            <h3 className="text-3xl font-black text-white">{stats?.myTeamsCount}</h3>
          </div>
          <div className="bg-slate-900 border border-slate-850 p-6 rounded-2xl shadow hover:border-slate-800 transition duration-300">
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider block mb-1">Pending Invites</span>
            <h3 className="text-3xl font-black text-indigo-400">{stats?.myPendingInvitationsCount}</h3>
          </div>
        </div>

        {/* Team invitations panel */}
        {invitations?.length > 0 && (
          <div className="bg-gradient-to-r from-indigo-950/30 to-slate-950 border border-indigo-900/40 rounded-2xl p-6 shadow space-y-4">
            <h3 className="text-lg font-bold text-indigo-300 tracking-wide border-b border-indigo-900/30 pb-3 flex items-center gap-2">
              <span>✉️</span> Active Team Invitations ({invitations.length})
            </h3>
            <div className="space-y-4">
              {invitations.map((inv) => (
                <div key={inv._id} className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-900 border border-slate-850 p-4 rounded-xl">
                  <div>
                    <h4 className="font-semibold text-white">
                      Team: <span className="text-indigo-400 font-bold">{inv.teamId?.name}</span>
                    </h4>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Hackathon: {inv.hackathonId?.title} | Inviter: {inv.inviterId?.name} ({inv.inviterId?.email})
                    </p>
                    <p className="text-[10px] text-slate-500 mt-1">
                      Expires: {new Date(inv.expiresAt).toLocaleString()}
                    </p>
                  </div>
                  <div className="flex gap-2 w-full sm:w-auto">
                    <button
                      disabled={actionLoading}
                      onClick={() => handleAcceptInvite(inv.token)}
                      className="flex-1 sm:flex-initial bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs px-4 py-2 rounded-lg shadow transition cursor-pointer disabled:opacity-50"
                    >
                      Accept
                    </button>
                    <button
                      disabled={actionLoading}
                      onClick={() => handleRejectInvite(inv.token)}
                      className="flex-1 sm:flex-initial bg-slate-800 hover:bg-slate-750 text-slate-300 font-semibold text-xs px-4 py-2 rounded-lg border border-slate-700 transition cursor-pointer disabled:opacity-50"
                    >
                      Decline
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* My teams and registrations panels */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Teams panel */}
          <div className="bg-slate-900 border border-slate-850 rounded-2xl p-6 shadow space-y-6">
            <h3 className="text-lg font-bold text-white tracking-wide border-b border-slate-800 pb-3">My Team Workspaces</h3>
            {teams?.length === 0 ? (
              <div className="text-center py-10 bg-slate-950 rounded-xl border border-slate-850">
                <span className="text-3xl">👥</span>
                <h4 className="text-sm font-semibold mt-2">No Active Teams</h4>
                <p className="text-slate-500 text-xs mt-1">Join or create a team after registration approval.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {teams.map((t) => (
                  <div key={t._id} className="bg-slate-950 border border-slate-850 p-4 rounded-xl space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-bold text-white text-md">{t.name}</h4>
                        <p className="text-xs text-indigo-400 mt-0.5">{t.hackathon?.title}</p>
                      </div>
                      <span className={`text-[10px] px-2 py-0.5 rounded font-semibold ${
                        t.submission ? 'bg-emerald-950 text-emerald-400 border border-emerald-900/50' : 'bg-amber-950 text-amber-400 border border-amber-900/50'
                      }`}>
                        {t.submission ? 'Submitted' : 'Pending Submission'}
                      </span>
                    </div>

                    <div className="text-xs text-slate-400 space-y-1">
                      <p><span className="font-semibold text-slate-350">Leader:</span> {t.leader?.name} ({t.leader?.email})</p>
                      <p><span className="font-semibold text-slate-350">Members Count:</span> {t.membersCount}</p>
                    </div>

                    {t.submission && (
                      <div className="bg-slate-900/50 border border-slate-850 p-2.5 rounded-lg text-xs">
                        <p className="font-semibold text-slate-300">Project: {t.submission.projectTitle}</p>
                        <p className="text-slate-500 text-[10px] mt-0.5">Submitted: {new Date(t.submission.submittedAt).toLocaleDateString()}</p>
                      </div>
                    )}

                    <div className="flex gap-2 pt-2 text-xs border-t border-slate-850">
                      <button 
                        onClick={() => navigate(`/participant/hackathons/${t.hackathon?._id}/team`)}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-3 py-1.5 rounded-lg transition cursor-pointer"
                      >
                        Manage Team
                      </button>
                      <button 
                        onClick={() => navigate(`/participant/hackathons/${t.hackathon?._id}/submit`)}
                        className="bg-slate-850 hover:bg-slate-850 text-slate-200 hover:text-white font-semibold px-3 py-1.5 rounded-lg border border-slate-750 transition cursor-pointer"
                      >
                        {t.submission ? 'View/Edit Submission' : 'Submit Project'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Registrations panel */}
          <div className="bg-slate-900 border border-slate-850 rounded-2xl p-6 shadow space-y-6">
            <h3 className="text-lg font-bold text-white tracking-wide border-b border-slate-800 pb-3">My Event Registrations</h3>
            {registrations?.length === 0 ? (
              <div className="text-center py-10 bg-slate-950 rounded-xl border border-slate-850">
                <span className="text-3xl">📝</span>
                <h4 className="text-sm font-semibold mt-2">No Registrations Found</h4>
                <p className="text-slate-500 text-xs mt-1">Explore current listings to register for upcoming hackathons!</p>
              </div>
            ) : (
              <div className="space-y-4">
                {registrations.map((reg) => (
                  <div key={reg._id} className="bg-slate-950 border border-slate-850 p-4 rounded-xl flex justify-between items-center gap-4">
                    <div>
                      <h4 className="font-bold text-white text-sm">{reg.hackathonId?.title}</h4>
                      <p className="text-xs text-slate-400">Theme: {reg.hackathonId?.theme}</p>
                      <p className="text-[10px] text-slate-500 mt-0.5">
                        Start: {new Date(reg.hackathonId?.startDate).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right flex flex-col items-end gap-2">
                      <span className={`text-xs px-2.5 py-0.5 rounded-full font-semibold border ${
                        reg.status === 'Approved' ? 'bg-emerald-950/80 text-emerald-400 border-emerald-900/50' :
                        reg.status === 'Rejected' ? 'bg-red-950/80 text-red-400 border-red-900/50' :
                        reg.status === 'Pending' ? 'bg-amber-950/80 text-amber-400 border-amber-900/50' : 'bg-slate-800 text-slate-300'
                      }`}>
                        {reg.status}
                      </span>
                      {reg.status === 'Approved' && !teams?.some(t => t.hackathon?._id === reg.hackathonId?._id) && (
                        <button 
                          onClick={() => navigate(`/participant/hackathons/${reg.hackathonId?._id}/team`)}
                          className="text-[10px] bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-2.5 py-1 rounded transition cursor-pointer"
                        >
                          Join/Form Team
                        </button>
                      )}
                      {reg.status === 'Rejected' && reg.rejectionReason && (
                        <p className="text-[10px] text-red-400 mt-1 max-w-[150px] truncate" title={reg.rejectionReason}>
                          Reason: {reg.rejectionReason}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
};

export default ParticipantDashboard;
