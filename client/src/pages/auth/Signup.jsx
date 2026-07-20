import React from 'react';
import { Link } from 'react-router-dom';

const Signup = () => {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="bg-white p-8 rounded-xl shadow-md border border-slate-100 w-full max-w-md">
        <h2 className="text-3xl font-extrabold text-slate-800 text-center">Create Account</h2>
        <p className="text-slate-500 text-sm text-center mt-2">Join HackNexus to build amazing projects</p>
        
        <form className="mt-6 space-y-4" onSubmit={(e) => e.preventDefault()}>
          <div>
            <label className="block text-slate-700 text-sm font-semibold mb-1">Full Name</label>
            <input 
              type="text" 
              className="w-full border border-slate-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-slate-800" 
              placeholder="Alex Johnson" 
            />
          </div>
          <div>
            <label className="block text-slate-700 text-sm font-semibold mb-1">Email Address</label>
            <input 
              type="email" 
              className="w-full border border-slate-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-slate-800" 
              placeholder="you@college.edu" 
            />
          </div>
          <div>
            <label className="block text-slate-700 text-sm font-semibold mb-1">Password</label>
            <input 
              type="password" 
              className="w-full border border-slate-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-slate-800" 
              placeholder="••••••••" 
            />
          </div>
          <div>
            <label className="block text-slate-700 text-sm font-semibold mb-1">Select Role</label>
            <select className="w-full border border-slate-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-slate-800">
              <option value="participant">Participant</option>
              <option value="organizer">Organizer</option>
              <option value="judge">Judge</option>
            </select>
          </div>
          <button 
            type="submit" 
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 rounded-lg shadow-sm transition mt-6"
          >
            Sign Up
          </button>
        </form>
        
        <p className="text-slate-500 text-sm text-center mt-6">
          Already have an account? <Link to="/login" className="text-indigo-600 hover:underline font-semibold">Sign In</Link>
        </p>
      </div>
    </div>
  );
};

export default Signup;
