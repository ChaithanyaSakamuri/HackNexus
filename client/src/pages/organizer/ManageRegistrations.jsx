import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import registrationService from '../../services/registrationService';

const ManageRegistrations = () => {
  const { hackathonId } = useParams();
  
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMessage, setActionMessage] = useState(null);
  const [rejectingId, setRejectingId] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');

  const fetchRegistrations = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await registrationService.getRegistrations(hackathonId);
      const data = res.data || res;
      setRegistrations(data.registrations || data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load registrations.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (hackathonId) fetchRegistrations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hackathonId]);

  const handleUpdateStatus = async (id, status, reason = '') => {
    try {
      setActionMessage({ type: 'info', text: 'Updating status...' });
      await registrationService.updateStatus(id, { status, rejectionReason: reason });
      
      setActionMessage({ type: 'success', text: `Registration successfully ${status.toLowerCase()}.` });
      setRejectingId(null);
      setRejectionReason('');
      
      // Update local state to reflect change without refetching
      setRegistrations(prev => prev.map(reg => 
        reg._id === id ? { ...reg, status, rejectionReason: reason } : reg
      ));
      
      setTimeout(() => setActionMessage(null), 3000);
    } catch (err) {
      setActionMessage({ type: 'error', text: err.response?.data?.message || 'Failed to update status.' });
    }
  };

  const submitRejection = (id) => {
    if (!rejectionReason.trim()) {
      alert("Please provide a rejection reason.");
      return;
    }
    handleUpdateStatus(id, 'Rejected', rejectionReason);
  };

  const getStatusBadge = (status) => {
    switch(status) {
      case 'Approved':
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-950 text-emerald-400 border border-emerald-900">Approved</span>;
      case 'Rejected':
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-950 text-red-400 border border-red-900">Rejected</span>;
      case 'Cancelled':
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-800 text-slate-400 border border-slate-700">Cancelled</span>;
      case 'Pending':
      default:
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-950 text-amber-400 border border-amber-900">Pending</span>;
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20 min-h-[50vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto py-8">
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">
            Manage Registrations
          </h1>
          <p className="text-slate-400 mt-2">Approve or reject participant registrations.</p>
        </div>
        <Link to={`/organizer/dashboard`} className="text-indigo-400 hover:text-indigo-300 font-medium">
          &larr; Back to Dashboard
        </Link>
      </div>

      {actionMessage && (
        <div className={`p-4 rounded-xl mb-6 border ${
          actionMessage.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' :
          actionMessage.type === 'error' ? 'bg-red-500/10 border-red-500/30 text-red-400' :
          'bg-indigo-500/10 border-indigo-500/30 text-indigo-400'
        }`}>
          {actionMessage.text}
        </div>
      )}

      {error ? (
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-6 rounded-2xl text-center">
          <p className="text-xl mb-2">⚠️</p>
          <p>{error}</p>
        </div>
      ) : registrations.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center">
          <div className="text-5xl mb-4">📝</div>
          <h3 className="text-xl font-bold text-white mb-2">No Registrations Yet</h3>
          <p className="text-slate-400">Participants haven't registered for this hackathon yet.</p>
        </div>
      ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-300">
              <thead>
                <tr className="bg-slate-950 border-b border-slate-800 text-xs uppercase tracking-wider text-slate-400">
                  <th className="py-4 px-6 font-semibold">Participant / Team</th>
                  <th className="py-4 px-6 font-semibold">Email</th>
                  <th className="py-4 px-6 font-semibold">Registration Date</th>
                  <th className="py-4 px-6 font-semibold">Status</th>
                  <th className="py-4 px-6 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850">
                {registrations.map((reg) => (
                  <tr key={reg._id} className="hover:bg-slate-800/50 transition">
                    <td className="py-4 px-6">
                      <p className="font-bold text-white">{reg.teamName || reg.participant?.name || 'Unknown User'}</p>
                      {reg.teamName && reg.participant && <p className="text-xs text-slate-500 mt-1">Leader: {reg.participant.name}</p>}
                    </td>
                    <td className="py-4 px-6 text-slate-400">
                      {reg.participant?.email || 'N/A'}
                    </td>
                    <td className="py-4 px-6 text-slate-400">
                      {new Date(reg.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-4 px-6">
                      {getStatusBadge(reg.status)}
                    </td>
                    <td className="py-4 px-6 text-right space-x-2">
                      {reg.status === 'Pending' && rejectingId !== reg._id && (
                        <>
                          <button 
                            onClick={() => handleUpdateStatus(reg._id, 'Approved')}
                            className="bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-3 py-1.5 rounded-lg text-xs font-semibold transition"
                          >
                            Approve
                          </button>
                          <button 
                            onClick={() => setRejectingId(reg._id)}
                            className="bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 px-3 py-1.5 rounded-lg text-xs font-semibold transition"
                          >
                            Reject
                          </button>
                        </>
                      )}

                      {rejectingId === reg._id && (
                        <div className="flex flex-col items-end gap-2 min-w-[200px] bg-slate-950 p-3 rounded-xl border border-slate-700">
                          <input 
                            type="text" 
                            placeholder="Reason for rejection..." 
                            value={rejectionReason}
                            onChange={(e) => setRejectionReason(e.target.value)}
                            className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-xs text-white focus:outline-none focus:border-red-500"
                            autoFocus
                          />
                          <div className="flex gap-2">
                            <button 
                              onClick={() => { setRejectingId(null); setRejectionReason(''); }}
                              className="text-slate-400 hover:text-white text-xs px-2 py-1"
                            >
                              Cancel
                            </button>
                            <button 
                              onClick={() => submitRejection(reg._id)}
                              className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded text-xs font-semibold transition"
                            >
                              Confirm
                            </button>
                          </div>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageRegistrations;
