import React from 'react';
import { useAuth } from '../../context/AuthContext';

const ParticipantDashboard = () => {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-slate-100 p-8">
      <div className="max-w-6xl mx-auto bg-white rounded-xl shadow p-6">
        <div className="flex justify-between items-center border-b pb-4 mb-6">
          <div>
            <h1 className="text-3xl font-bold text-slate-800">Participant Workspace</h1>
            <p className="text-slate-500 mt-1">Track registrations, team invites, and project submissions</p>
          </div>
          <button 
            onClick={logout}
            className="bg-red-500 hover:bg-red-600 text-white font-semibold px-4 py-2 rounded-lg transition"
          >
            Logout
          </button>
        </div>

        <div className="bg-indigo-50 border border-indigo-100 rounded-lg p-4 mb-6">
          <p className="text-indigo-900 font-medium">
            Welcome back, <span className="font-bold">{user?.name}</span>! You are logged in as a <span className="uppercase font-extrabold text-xs bg-indigo-200 text-indigo-800 px-2 py-0.5 rounded">{user?.role}</span>.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-slate-50 border p-6 rounded-lg">
            <h2 className="text-lg font-bold text-slate-800 mb-2">My Registrations</h2>
            <p className="text-slate-500 text-sm mb-4">View your registered events, deadlines countdowns, and details.</p>
            <button className="text-indigo-600 font-semibold hover:underline">View Registered events &rarr;</button>
          </div>
          <div className="bg-slate-50 border p-6 rounded-lg">
            <h2 className="text-lg font-bold text-slate-800 mb-2">Team workspace</h2>
            <p className="text-slate-500 text-sm mb-4">Form team units, send pending invites, or view active members.</p>
            <button className="text-indigo-600 font-semibold hover:underline">Manage Teams &rarr;</button>
          </div>
          <div className="bg-slate-50 border p-6 rounded-lg">
            <h2 className="text-lg font-bold text-slate-800 mb-2">Submissions</h2>
            <p className="text-slate-500 text-sm mb-4">Upload project stack specifications and problem statement demo links.</p>
            <button className="text-indigo-600 font-semibold hover:underline">Access Submission Desk &rarr;</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ParticipantDashboard;
