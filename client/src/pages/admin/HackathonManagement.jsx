import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import hackathonService from '../../services/hackathonService';

const HackathonManagement = () => {
  const [hackathons, setHackathons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  
  const fetchHackathons = async () => {
    try {
      setLoading(true);
      const params = { page, limit: 10 };
      if (search) params.q = search;
      if (statusFilter) params.status = statusFilter;
      
      const res = await hackathonService.getHackathons(params);
      setHackathons(res.data.hackathons || []);
      setTotalPages(res.data.totalPages || 1);
    } catch (err) {
      setError(err.message || 'Failed to fetch hackathons');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHackathons();
  }, [page, statusFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchHackathons();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to permanently delete this hackathon?')) return;
    try {
      await hackathonService.deleteHackathon(id);
      fetchHackathons();
    } catch (err) {
      alert(err.message || 'Failed to delete hackathon');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-10">
      <div className="max-w-7xl mx-auto space-y-6">
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">
              Hackathon Management
            </h1>
            <p className="text-slate-400 text-sm mt-1">Oversee all events across the platform.</p>
          </div>
          <Link to="/admin/dashboard" className="text-sm text-indigo-400 hover:text-indigo-300 font-medium">
            ← Admin Dashboard
          </Link>
        </div>

        {error && (
          <div className="bg-red-950/40 border border-red-900/50 text-red-400 text-sm p-4 rounded-xl flex items-center gap-2">
            <span>⚠️</span><p>{error}</p>
          </div>
        )}

        {/* Filters & Search */}
        <div className="flex flex-col md:flex-row gap-4 bg-slate-900 border border-slate-850 p-4 rounded-xl shadow">
          <form onSubmit={handleSearchSubmit} className="flex-1 flex gap-2">
            <input
              type="text"
              placeholder="Search hackathons..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2 text-white text-sm focus:outline-none focus:border-indigo-500"
            />
            <button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition">
              Search
            </button>
          </form>
          <select 
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="bg-slate-950 border border-slate-800 rounded-lg px-4 py-2 text-white text-sm focus:outline-none focus:border-indigo-500"
          >
            <option value="">All Statuses</option>
            <option value="Draft">Draft</option>
            <option value="Registration Open">Registration Open</option>
            <option value="Ongoing">Ongoing</option>
            <option value="Judging">Judging</option>
            <option value="Completed">Completed</option>
          </select>
        </div>

        {/* Hackathons Table */}
        <div className="bg-slate-900 border border-slate-850 rounded-2xl shadow-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-950 text-slate-400 uppercase tracking-wider text-xs border-b border-slate-800">
                <tr>
                  <th className="px-6 py-4 font-semibold">Hackathon</th>
                  <th className="px-6 py-4 font-semibold">Organizer</th>
                  <th className="px-6 py-4 font-semibold">Status</th>
                  <th className="px-6 py-4 font-semibold">Timeline</th>
                  <th className="px-6 py-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850">
                {loading ? (
                  <tr>
                    <td colSpan="5" className="px-6 py-8 text-center text-slate-400">
                      <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-indigo-500 mx-auto"></div>
                    </td>
                  </tr>
                ) : hackathons.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="px-6 py-8 text-center text-slate-400">
                      No hackathons found.
                    </td>
                  </tr>
                ) : (
                  hackathons.map(h => (
                    <tr key={h._id} className="hover:bg-slate-800/50 transition">
                      <td className="px-6 py-4">
                        <p className="font-bold text-white max-w-xs truncate" title={h.title}>{h.title}</p>
                        <p className="text-xs text-indigo-400 mt-0.5">{h.theme}</p>
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-300">
                        {h.organizerId?.name || 'Unknown'}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`text-[10px] px-2 py-1 rounded-full font-bold uppercase border ${
                          h.status === 'Registration Open' ? 'bg-emerald-950 text-emerald-400 border-emerald-900/50' :
                          h.status === 'Draft' ? 'bg-slate-800 text-slate-300 border-slate-700' :
                          'bg-indigo-950 text-indigo-400 border-indigo-900/50'
                        }`}>
                          {h.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-400 space-y-1">
                        <p>Start: {new Date(h.startDate).toLocaleDateString()}</p>
                        <p>End: {new Date(h.endDate).toLocaleDateString()}</p>
                      </td>
                      <td className="px-6 py-4 text-right space-x-2">
                        <Link
                          to={`/hackathons/${h.slug}`}
                          className="inline-block text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-3 py-1.5 rounded-lg font-semibold transition"
                        >
                          View
                        </Link>
                        <button
                          onClick={() => handleDelete(h._id)}
                          className="text-xs bg-red-500/10 text-red-400 border border-red-500/30 hover:bg-red-500 hover:text-white px-3 py-1.5 rounded-lg font-semibold transition"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          
          {/* Pagination */}
          {!loading && totalPages > 1 && (
            <div className="border-t border-slate-800 p-4 flex justify-between items-center bg-slate-950">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-white text-xs font-semibold px-4 py-2 rounded-lg transition"
              >
                Previous
              </button>
              <span className="text-xs text-slate-400 font-medium">Page {page} of {totalPages}</span>
              <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-white text-xs font-semibold px-4 py-2 rounded-lg transition"
              >
                Next
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default HackathonManagement;
