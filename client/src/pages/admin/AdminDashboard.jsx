import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import dashboardService from '../../services/dashboardService';

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const res = await dashboardService.getAdminDashboard();
        setData(res.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load system metrics.');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 text-slate-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500 mx-auto mb-4"></div>
          <p className="text-slate-400">Loading system metrics...</p>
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

  const { stats, recentUsers, recentHackathons } = data || {};

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-10">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">
              Admin Dashboard
            </h1>
            <p className="text-slate-400 text-sm mt-1">Platform-wide system analytics & telemetry status</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right hidden md:block">
              <p className="text-sm font-medium">{user?.name}</p>
              <span className="text-xs bg-indigo-900/60 text-indigo-300 border border-indigo-700/50 px-2 py-0.5 rounded-full font-semibold uppercase">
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
        <div className="bg-gradient-to-r from-indigo-950 to-slate-950 border border-indigo-900/40 rounded-2xl p-6 shadow-lg flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-indigo-300">Welcome Back, {user?.name}!</h2>
            <p className="text-slate-400 text-sm mt-1">Platform operations are online and database clusters are connected successfully.</p>
          </div>
          <span className="h-3 w-3 bg-emerald-500 rounded-full animate-ping"></span>
        </div>

        {/* Metrics counters grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-slate-900 border border-slate-850 p-6 rounded-2xl shadow hover:border-slate-800 transition duration-300">
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider block mb-1">Total Users</span>
            <h3 className="text-3xl font-black text-white">{stats?.totalUsersCount}</h3>
          </div>
          <div className="bg-slate-900 border border-slate-850 p-6 rounded-2xl shadow hover:border-slate-800 transition duration-300">
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider block mb-1">Total Hackathons</span>
            <h3 className="text-3xl font-black text-white">{stats?.totalHackathonsCount}</h3>
          </div>
          <div className="bg-slate-900 border border-slate-850 p-6 rounded-2xl shadow hover:border-slate-800 transition duration-300">
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider block mb-1">Total Teams</span>
            <h3 className="text-3xl font-black text-white">{stats?.totalTeamsCount}</h3>
          </div>
          <div className="bg-slate-900 border border-slate-850 p-6 rounded-2xl shadow hover:border-slate-800 transition duration-300">
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider block mb-1">Total Submissions</span>
            <h3 className="text-3xl font-black text-white">{stats?.totalSubmissionsCount}</h3>
          </div>
        </div>

        {/* Roles breakdown and statuses distribution */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* User role spread */}
          <div className="bg-slate-900 border border-slate-850 rounded-2xl p-6 shadow space-y-6">
            <h3 className="text-lg font-bold text-white tracking-wide border-b border-slate-800 pb-3">User Distribution by Role</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 text-center">
                <span className="text-xs text-slate-400 font-medium uppercase">Participants</span>
                <p className="text-2xl font-bold mt-1 text-indigo-400">{stats?.usersByRole?.participant}</p>
              </div>
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 text-center">
                <span className="text-xs text-slate-400 font-medium uppercase">Organizers</span>
                <p className="text-2xl font-bold mt-1 text-cyan-400">{stats?.usersByRole?.organizer}</p>
              </div>
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 text-center">
                <span className="text-xs text-slate-400 font-medium uppercase">Judges</span>
                <p className="text-2xl font-bold mt-1 text-emerald-400">{stats?.usersByRole?.judge}</p>
              </div>
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 text-center">
                <span className="text-xs text-slate-400 font-medium uppercase">Administrators</span>
                <p className="text-2xl font-bold mt-1 text-pink-400">{stats?.usersByRole?.admin}</p>
              </div>
            </div>
          </div>

          {/* Hackathons statuses */}
          <div className="bg-slate-900 border border-slate-850 rounded-2xl p-6 shadow space-y-6">
            <h3 className="text-lg font-bold text-white tracking-wide border-b border-slate-800 pb-3">Hackathons Status Distribution</h3>
            <div className="space-y-3">
              {Object.entries(stats?.hackathonsByStatus || {}).map(([status, count]) => (
                <div key={status} className="flex justify-between items-center bg-slate-950 px-4 py-2.5 rounded-xl border border-slate-850">
                  <span className="text-sm text-slate-300 font-medium">{status}</span>
                  <span className="text-xs font-bold bg-slate-800 text-slate-200 px-2.5 py-0.5 rounded-full">
                    {count}
                  </span>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Recent users and hackathons tables */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Recent registrations */}
          <div className="bg-slate-900 border border-slate-850 rounded-2xl p-6 shadow space-y-4">
            <h3 className="text-lg font-bold text-white tracking-wide border-b border-slate-800 pb-3">Recent User Registrations</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-300">
                <thead>
                  <tr className="text-slate-450 border-b border-slate-800 text-xs uppercase">
                    <th className="pb-3">Name</th>
                    <th className="pb-3">Role</th>
                    <th className="pb-3 text-right">Joined</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-850">
                  {recentUsers?.map((u) => (
                    <tr key={u._id} className="hover:bg-slate-900/40">
                      <td className="py-3 pr-2">
                        <p className="font-semibold text-white">{u.name}</p>
                        <p className="text-xs text-slate-400">{u.email}</p>
                      </td>
                      <td className="py-3">
                        <span className="text-xs bg-slate-800 text-slate-200 px-2 py-0.5 rounded font-mono uppercase">
                          {u.role}
                        </span>
                      </td>
                      <td className="py-3 text-right text-xs text-slate-400">
                        {new Date(u.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Recent hackathons */}
          <div className="bg-slate-900 border border-slate-850 rounded-2xl p-6 shadow space-y-4">
            <h3 className="text-lg font-bold text-white tracking-wide border-b border-slate-800 pb-3">Recent Created Hackathons</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-300">
                <thead>
                  <tr className="text-slate-450 border-b border-slate-800 text-xs uppercase">
                    <th className="pb-3">Title</th>
                    <th className="pb-3">Status</th>
                    <th className="pb-3 text-right">Created</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-850">
                  {recentHackathons?.map((h) => (
                    <tr key={h._id} className="hover:bg-slate-900/40">
                      <td className="py-3 pr-2">
                        <p className="font-semibold text-white truncate max-w-[200px]">{h.title}</p>
                        <p className="text-xs text-slate-450">{h.theme}</p>
                      </td>
                      <td className="py-3">
                        <span className={`text-xs px-2 py-0.5 rounded font-semibold ${
                          h.status === 'Registration Open' ? 'bg-emerald-950 text-emerald-400 border border-emerald-900/50' :
                          h.status === 'Draft' ? 'bg-slate-800 text-slate-300' : 'bg-indigo-950 text-indigo-400 border border-indigo-900/50'
                        }`}>
                          {h.status}
                        </span>
                      </td>
                      <td className="py-3 text-right text-xs text-slate-400">
                        {new Date(h.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};

export default AdminDashboard;
