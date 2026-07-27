import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import dashboardService from '../../services/dashboardService';

const OrganizerDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchOrganizerStats = async () => {
      try {
        setLoading(true);
        const res = await dashboardService.getOrganizerDashboard();
        setData(res.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load organizer metrics.');
      } finally {
        setLoading(false);
      }
    };
    fetchOrganizerStats();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 text-slate-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500 mx-auto mb-4"></div>
          <p className="text-slate-400">Loading organizer dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-900 text-slate-100 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-slate-800 border border-slate-700 rounded-xl p-6 text-center">
          <div className="text-red-500 text-4xl mb-3">⚠️</div>
          <h2 className="text-lg font-bold mb-2">Error Loading Dashboard</h2>
          <p className="text-slate-400 text-sm mb-4">{error}</p>
          <button 
            onClick={() => window.location.reload()}
            className="w-full bg-slate-700 hover:bg-slate-650 text-white font-semibold py-2 rounded-lg transition"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const { stats, hackathons } = data || {};

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-10">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">
              Organizer Dashboard
            </h1>
            <p className="text-slate-400 text-sm mt-1">Manage events, review teams, and configure judging sessions</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right hidden md:block">
              <p className="text-sm font-medium">{user?.name}</p>
              <span className="text-xs bg-cyan-950 text-cyan-400 border border-cyan-900 px-2 py-0.5 rounded-full font-semibold uppercase">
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

        {/* Welcome and actions banner */}
        <div className="bg-gradient-to-r from-cyan-950/40 to-slate-950 border border-cyan-900/30 rounded-2xl p-6 shadow flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-lg font-bold text-cyan-300">Welcome Back, {user?.name}!</h2>
            <p className="text-slate-400 text-sm mt-1">Monitor registrations and assign score weights to judges below.</p>
          </div>
          <button 
            onClick={() => navigate('/organizer/hackathons/new')}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-5 py-2.5 rounded-xl shadow-lg transition duration-200 cursor-pointer"
          >
            + Create Hackathon
          </button>
        </div>

        {/* Summary metrics cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-slate-900 border border-slate-850 p-6 rounded-2xl shadow hover:border-slate-800 transition duration-300">
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider block mb-1">My Events</span>
            <h3 className="text-3xl font-black text-white">{stats?.myHackathonsCount}</h3>
          </div>
          <div className="bg-slate-900 border border-slate-850 p-6 rounded-2xl shadow hover:border-slate-800 transition duration-300">
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider block mb-1">Registrations</span>
            <h3 className="text-3xl font-black text-white">{stats?.myTotalRegistrationsCount}</h3>
          </div>
          <div className="bg-slate-900 border border-slate-850 p-6 rounded-2xl shadow hover:border-slate-800 transition duration-300">
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider block mb-1">Teams Formed</span>
            <h3 className="text-3xl font-black text-white">{stats?.myTotalTeamsCount}</h3>
          </div>
          <div className="bg-slate-900 border border-slate-850 p-6 rounded-2xl shadow hover:border-slate-800 transition duration-300">
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider block mb-1">Submissions</span>
            <h3 className="text-3xl font-black text-white">{stats?.myTotalSubmissionsCount}</h3>
          </div>
        </div>

        {/* Hackathons breakdown table list */}
        <div className="bg-slate-900 border border-slate-850 rounded-2xl p-6 shadow-xl space-y-6">
          <h3 className="text-lg font-bold text-white tracking-wide border-b border-slate-800 pb-3">My Events & Registration Summary</h3>
          {hackathons?.length === 0 ? (
            <div className="text-center py-10 bg-slate-950 rounded-2xl border border-slate-850">
              <span className="text-4xl">🏆</span>
              <h4 className="text-md font-bold mt-3">No Hackathons Created Yet</h4>
              <p className="text-slate-500 text-sm mt-1">Get started by launching your first campus hackathon event!</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-300">
                <thead>
                  <tr className="text-slate-450 border-b border-slate-800 text-xs uppercase">
                    <th className="pb-3">Event Details</th>
                    <th className="pb-3 text-center">Registrations</th>
                    <th className="pb-3 text-center">Teams</th>
                    <th className="pb-3 text-center">Submissions</th>
                    <th className="pb-3">Status</th>
                    <th className="pb-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-850">
                  {hackathons?.map((h) => (
                    <tr key={h._id} className="hover:bg-slate-905 transition">
                      <td className="py-4 pr-3">
                        <p className="font-semibold text-white">{h.title}</p>
                        <p className="text-xs text-slate-400">Theme: {h.theme}</p>
                        <p className="text-[10px] text-slate-500 mt-0.5">
                          {new Date(h.startDate).toLocaleDateString()} - {new Date(h.endDate).toLocaleDateString()}
                        </p>
                      </td>
                      <td className="py-4 text-center font-bold text-white">{h.registrationCount}</td>
                      <td className="py-4 text-center font-bold text-white">{h.teamCount}</td>
                      <td className="py-4 text-center font-bold text-indigo-400">{h.submissionCount}</td>
                      <td className="py-4">
                        <span className={`text-xs px-2.5 py-0.5 rounded-full font-semibold border ${
                          h.status === 'Registration Open' ? 'bg-emerald-950/80 text-emerald-400 border-emerald-900/50' :
                          h.status === 'Draft' ? 'bg-slate-850 text-slate-350 border-slate-800' :
                          h.status === 'Completed' ? 'bg-blue-950 text-blue-400 border-blue-900/50' : 'bg-indigo-950 text-indigo-400 border-indigo-900/50'
                        }`}>
                          {h.status}
                        </span>
                      </td>
                      <td className="py-4 text-right space-x-2 text-xs">
                        <button 
                          onClick={() => navigate(`/organizer/hackathons/${h.slug}/edit`)}
                          className="text-indigo-400 hover:text-indigo-300 font-medium hover:underline cursor-pointer"
                        >
                          Edit
                        </button>
                        <span className="text-slate-700">|</span>
                        <button 
                          onClick={() => navigate(`/organizer/hackathons/${h._id}/registrations`)}
                          className="text-amber-400 hover:text-amber-300 font-medium hover:underline cursor-pointer"
                        >
                          Registrations
                        </button>
                        <span className="text-slate-700">|</span>
                        <button 
                          onClick={() => navigate(`/hackathons/${h._id}/leaderboard`)}
                          className="text-cyan-400 hover:text-cyan-300 font-medium hover:underline cursor-pointer"
                        >
                          Standings
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default OrganizerDashboard;
