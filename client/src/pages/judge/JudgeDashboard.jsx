import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import dashboardService from '../../services/dashboardService';

const JudgeDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchJudgeStats = async () => {
      try {
        setLoading(true);
        const res = await dashboardService.getJudgeDashboard();
        setData(res.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load judge workspace.');
      } finally {
        setLoading(false);
      }
    };
    fetchJudgeStats();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 text-slate-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500 mx-auto mb-4"></div>
          <p className="text-slate-400">Loading judge workspace...</p>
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
              Judge Workspace
            </h1>
            <p className="text-slate-400 text-sm mt-1">Review project submissions, submit scores, and write feedback evaluations</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right hidden md:block">
              <p className="text-sm font-medium">{user?.name}</p>
              <span className="text-xs bg-emerald-950 text-emerald-400 border border-emerald-900 px-2 py-0.5 rounded-full font-semibold uppercase">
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

        {/* Welcome card */}
        <div className="bg-gradient-to-r from-emerald-950/40 to-slate-950 border border-emerald-900/30 rounded-2xl p-6 shadow flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-emerald-300">Welcome Back, {user?.name}!</h2>
            <p className="text-slate-400 text-sm mt-1">Check your assigned hackathons and select projects to start scoring.</p>
          </div>
          <span className="h-2 w-2 bg-emerald-400 rounded-full animate-ping"></span>
        </div>

        {/* Summary metrics cards */}
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-slate-900 border border-slate-850 p-6 rounded-2xl shadow hover:border-slate-800 transition duration-300">
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider block mb-1">Assigned Events</span>
            <h3 className="text-3xl font-black text-white">{stats?.assignedHackathonsCount}</h3>
          </div>
          <div className="bg-slate-900 border border-slate-850 p-6 rounded-2xl shadow hover:border-slate-800 transition duration-300">
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider block mb-1">Evaluated Projects</span>
            <h3 className="text-3xl font-black text-white">{stats?.evaluatedSubmissionsCount}</h3>
          </div>
          <div className="bg-slate-900 border border-slate-850 p-6 rounded-2xl shadow hover:border-slate-800 transition duration-300">
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider block mb-1">Pending Reviews</span>
            <h3 className="text-3xl font-black text-amber-400">{stats?.pendingEvaluationsCount}</h3>
          </div>
        </div>

        {/* Assigned hackathons list */}
        <div className="bg-slate-900 border border-slate-850 rounded-2xl p-6 shadow-xl space-y-6">
          <h3 className="text-lg font-bold text-white tracking-wide border-b border-slate-800 pb-3">My Assigned Events</h3>
          {hackathons?.length === 0 ? (
            <div className="text-center py-10 bg-slate-950 rounded-xl border border-slate-850">
              <span className="text-3xl">⚖️</span>
              <h4 className="text-sm font-semibold mt-2">No Assigned Events</h4>
              <p className="text-slate-500 text-xs mt-1">Organizers have not assigned you to judge any active hackathons yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {hackathons.map((h) => (
                <div key={h._id} className="bg-slate-950 border border-slate-850 p-5 rounded-xl space-y-4 hover:border-slate-800 transition">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-bold text-white text-md">{h.title}</h4>
                      <p className="text-xs text-slate-400">Theme: {h.theme}</p>
                    </div>
                    <span className={`text-[10px] px-2 py-0.5 rounded font-semibold border ${
                      h.status === 'Judging' ? 'bg-amber-950 text-amber-400 border-amber-900/50 animate-pulse' : 'bg-slate-850 text-slate-350 border-slate-800'
                    }`}>
                      {h.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center text-xs">
                    <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-850">
                      <span className="text-slate-450 block text-[10px] uppercase font-medium">Submissions</span>
                      <p className="text-sm font-bold text-white mt-0.5">{h.submissionsCount}</p>
                    </div>
                    <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-850">
                      <span className="text-slate-450 block text-[10px] uppercase font-medium">Evaluated</span>
                      <p className="text-sm font-bold text-emerald-400 mt-0.5">{h.evaluatedCount}</p>
                    </div>
                    <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-850">
                      <span className="text-slate-450 block text-[10px] uppercase font-medium">Pending</span>
                      <p className="text-sm font-bold text-amber-400 mt-0.5">{h.pendingCount}</p>
                    </div>
                  </div>

                  <div className="flex justify-end pt-2">
                    <button 
                      disabled={h.status !== 'Judging'}
                      onClick={() => navigate(`/judge/hackathons/${h._id}/evaluate`)}
                      className="text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-800 text-white disabled:text-slate-500 px-4 py-2 rounded-lg transition duration-200 cursor-pointer disabled:cursor-not-allowed"
                    >
                      {h.status === 'Judging' ? 'Start Reviewing →' : 'Judging Closed'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default JudgeDashboard;
