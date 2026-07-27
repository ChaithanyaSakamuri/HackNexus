import React, { useState } from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/navigation/Navbar';

const DashboardLayout = () => {
  const { user } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Define sidebar links based on role
  let links = [];
  if (user?.role === 'admin') {
    links = [
      { to: '/admin/dashboard', label: 'Dashboard', icon: '📊' },
      { to: '/admin/users', label: 'User Management', icon: '👥' },
      { to: '/admin/hackathons', label: 'Hackathon Management', icon: '🏆' },
      { to: '/profile', label: 'My Profile', icon: '👤' },
    ];
  } else if (user?.role === 'organizer') {
    links = [
      { to: '/organizer/dashboard', label: 'Dashboard', icon: '📊' },
      { to: '/organizer/hackathons/new', label: 'Create Hackathon', icon: '➕' },
      { to: '/hackathons', label: 'Browse All Events', icon: '🔍' },
      { to: '/profile', label: 'My Profile', icon: '👤' },
    ];
  } else if (user?.role === 'participant') {
    links = [
      { to: '/participant/dashboard', label: 'Dashboard', icon: '📊' },
      { to: '/hackathons', label: 'Browse Hackathons', icon: '🔍' },
      { to: '/profile', label: 'My Profile', icon: '👤' },
    ];
  } else if (user?.role === 'judge') {
    links = [
      { to: '/judge/dashboard', label: 'Dashboard', icon: '📊' },
      { to: '/hackathons', label: 'Browse Events', icon: '🔍' },
      { to: '/profile', label: 'My Profile', icon: '👤' },
    ];
  }

  return (
    <div className="flex flex-col min-h-screen bg-slate-950 text-slate-100 font-sans overflow-hidden">
      <Navbar />
      
      <div className="flex flex-grow h-[calc(100vh-64px)] overflow-hidden">
        {/* Mobile sidebar overlay */}
        {isSidebarOpen && (
          <div 
            className="fixed inset-0 bg-black/60 z-30 lg:hidden"
            onClick={() => setIsSidebarOpen(false)}
          ></div>
        )}

        {/* Sidebar */}
        <aside className={`
          absolute lg:static inset-y-0 left-0 z-40
          w-64 bg-slate-900 border-r border-slate-800
          transform transition-transform duration-300 ease-in-out
          ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
          flex flex-col
        `}>
          <div className="p-4 border-b border-slate-800 flex justify-between items-center lg:hidden">
            <span className="font-bold text-indigo-400">Navigation</span>
            <button onClick={() => setIsSidebarOpen(false)} className="text-slate-400 hover:text-white">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          
          <nav className="flex-1 overflow-y-auto py-6 px-3 space-y-2">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/admin/dashboard' || link.to === '/organizer/dashboard' || link.to === '/participant/dashboard' || link.to === '/judge/dashboard'}
                onClick={() => setIsSidebarOpen(false)}
                className={({ isActive }) => `
                  flex items-center px-4 py-3 rounded-xl transition font-medium
                  ${isActive 
                    ? 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/20 shadow-sm' 
                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                  }
                `}
              >
                <span className="mr-3">{link.icon}</span>
                {link.label}
              </NavLink>
            ))}
          </nav>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto w-full relative">
          <div className="lg:hidden p-4 bg-slate-900 border-b border-slate-800 sticky top-0 z-20">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="flex items-center text-slate-300 hover:text-white"
            >
              <svg className="w-6 h-6 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h7" />
              </svg>
              <span className="font-medium">Menu</span>
            </button>
          </div>
          
          <div className="p-4 md:p-6 lg:p-8">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
