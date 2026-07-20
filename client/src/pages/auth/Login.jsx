import React from 'react';
import { Link } from 'react-router-dom';

const Login = () => {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="bg-white p-8 rounded-xl shadow-md border border-slate-100 w-full max-w-md">
        <h2 className="text-3xl font-extrabold text-slate-800 text-center">Welcome Back</h2>
        <p className="text-slate-500 text-sm text-center mt-2">Sign in to access HackNexus</p>
        
        <form className="mt-8 space-y-6" onSubmit={(e) => e.preventDefault()}>
          <div>
            <label className="block text-slate-700 text-sm font-semibold mb-2">Email Address</label>
            <input 
              type="email" 
              className="w-full border border-slate-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-slate-800" 
              placeholder="you@college.edu" 
            />
          </div>
          <div>
            <label className="block text-slate-700 text-sm font-semibold mb-2">Password</label>
            <input 
              type="password" 
              className="w-full border border-slate-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-slate-800" 
              placeholder="••••••••" 
            />
          </div>
          <div className="flex justify-between items-center text-sm text-indigo-600">
            <Link to="/forgot-password" className="hover:underline">Forgot password?</Link>
          </div>
          <button 
            type="submit" 
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 rounded-lg shadow-sm transition"
          >
            Sign In
          </button>
        </form>
        
        <p className="text-slate-500 text-sm text-center mt-6">
          Don't have an account? <Link to="/signup" className="text-indigo-600 hover:underline font-semibold">Sign Up</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
