import React from 'react';
import { useAuth } from '../../context/AuthContext';

const Profile = () => {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-slate-100 p-8">
      <div className="max-w-xl mx-auto bg-white rounded-xl shadow p-6">
        <h1 className="text-3xl font-bold text-slate-800 border-b pb-4 mb-6">User Profile</h1>
        
        <div className="space-y-4">
          <div>
            <label className="block text-slate-500 text-sm font-semibold mb-1">Full Name</label>
            <p className="text-slate-800 font-medium bg-slate-50 border p-2.5 rounded-lg">{user?.name}</p>
          </div>
          <div>
            <label className="block text-slate-500 text-sm font-semibold mb-1">Email Address</label>
            <p className="text-slate-800 font-medium bg-slate-50 border p-2.5 rounded-lg">{user?.email}</p>
          </div>
          <div>
            <label className="block text-slate-500 text-sm font-semibold mb-1">Registered Role</label>
            <p className="text-slate-800 font-medium bg-slate-50 border p-2.5 rounded-lg uppercase tracking-wider text-sm">{user?.role}</p>
          </div>
          <div>
            <label className="block text-slate-500 text-sm font-semibold mb-1">Account Created At</label>
            <p className="text-slate-800 font-medium bg-slate-50 border p-2.5 rounded-lg">
              {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
