import React from 'react';
import { Link } from 'react-router-dom';

const Unauthorized = () => {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center">
      <div className="w-16 h-16 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center text-2xl font-bold mb-4">
        !
      </div>
      <h1 className="text-4xl font-extrabold text-slate-800">Access Unauthorized</h1>
      <p className="text-slate-500 mt-2 max-w-sm">
        You do not have the required permissions to view this resource. Please sign in with a different account.
      </p>
      <div className="mt-6 flex gap-4">
        <Link 
          to="/login" 
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-6 py-2.5 rounded-lg shadow-sm transition"
        >
          Sign In
        </Link>
        <Link 
          to="/" 
          className="bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 font-semibold px-6 py-2.5 rounded-lg shadow-sm transition"
        >
          Go Home
        </Link>
      </div>
    </div>
  );
};

export default Unauthorized;
