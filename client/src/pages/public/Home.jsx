import React from 'react';
import { Link } from 'react-router-dom';

const Home = () => {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Hero Section */}
      <header className="bg-indigo-900 text-white py-20 px-6 text-center">
        <div className="max-w-4xl mx-auto">
          <span className="bg-indigo-700 text-indigo-200 text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wider">
            Now Open for Registrations
          </span>
          <h1 className="text-4xl md:text-6xl font-extrabold mt-6 tracking-tight">
            HackNexus
          </h1>
          <p className="text-lg md:text-xl text-indigo-200 mt-4 max-w-2xl mx-auto">
            The ultimate collaborative platform to manage, join, build, and judge college hackathons.
          </p>
          <div className="mt-8 flex justify-center gap-4">
            <Link
              to="/signup"
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-6 py-3 rounded-lg shadow transition"
            >
              Get Started
            </Link>
            <Link
              to="/hackathons"
              className="bg-white hover:bg-slate-100 text-indigo-900 font-semibold px-6 py-3 rounded-lg shadow transition"
            >
              Explore Hackathons
            </Link>
          </div>
        </div>
      </header>

      {/* Platform stats */}
      <section className="py-12 bg-white border-y border-slate-200">
        <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
          <div>
            <p className="text-4xl font-bold text-indigo-600">10+</p>
            <p className="text-slate-500 font-medium mt-1">Active Hackathons</p>
          </div>
          <div>
            <p className="text-4xl font-bold text-indigo-600">500+</p>
            <p className="text-slate-500 font-medium mt-1">Registered Participants</p>
          </div>
          <div>
            <p className="text-4xl font-bold text-indigo-600">50+</p>
            <p className="text-slate-500 font-medium mt-1">Projects Submitted</p>
          </div>
        </div>
      </section>

      {/* Feature summary */}
      <section className="py-16 px-6 max-w-6xl mx-auto flex-grow">
        <h2 className="text-3xl font-bold text-center text-slate-800">
          Core Features
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mt-12">
          <div className="p-6 bg-white rounded-xl shadow-sm border border-slate-100">
            <div className="w-10 h-10 bg-indigo-100 text-indigo-600 rounded-lg flex items-center justify-center font-bold text-lg mb-4">
              A
            </div>
            <h3 className="font-semibold text-lg text-slate-800">Administrators</h3>
            <p className="text-slate-500 text-sm mt-2">
              Oversee the entire platform, manage organizer roles, and view aggregate analytics.
            </p>
          </div>
          <div className="p-6 bg-white rounded-xl shadow-sm border border-slate-100">
            <div className="w-10 h-10 bg-indigo-100 text-indigo-600 rounded-lg flex items-center justify-center font-bold text-lg mb-4">
              O
            </div>
            <h3 className="font-semibold text-lg text-slate-800">Organizers</h3>
            <p className="text-slate-500 text-sm mt-2">
              Publish hackathons, form templates, criteria scoring, and manage applications.
            </p>
          </div>
          <div className="p-6 bg-white rounded-xl shadow-sm border border-slate-100">
            <div className="w-10 h-10 bg-indigo-100 text-indigo-600 rounded-lg flex items-center justify-center font-bold text-lg mb-4">
              P
            </div>
            <h3 className="font-semibold text-lg text-slate-800">Participants</h3>
            <p className="text-slate-500 text-sm mt-2">
              Find events, form or join teams, and submit code repos using AI writing tools.
            </p>
          </div>
          <div className="p-6 bg-white rounded-xl shadow-sm border border-slate-100">
            <div className="w-10 h-10 bg-indigo-100 text-indigo-600 rounded-lg flex items-center justify-center font-bold text-lg mb-4">
              J
            </div>
            <h3 className="font-semibold text-lg text-slate-800">Judges</h3>
            <p className="text-slate-500 text-sm mt-2">
              Score assignments using strict criteria boards with built-in tiebreaker algorithms.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-8 px-6 text-center border-t border-slate-800 text-sm">
        <p>&copy; {new Date().getFullYear()} HackNexus. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default Home;
