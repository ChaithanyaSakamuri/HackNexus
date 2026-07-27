import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import notificationService from '../../services/notificationService';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [loadingNotifications, setLoadingNotifications] = useState(false);

  const fetchNotifications = async () => {
    if (!user) return;
    try {
      setLoadingNotifications(true);
      const res = await notificationService.getNotifications();
      const list = res.data?.notifications || res.notifications || [];
      
      if (list.length > 0) {
        setNotifications(list);
      } else {
        // Default system notifications if user has no notification records yet
        setNotifications([
          {
            _id: 'sys-1',
            title: 'Welcome to HackNexus! 🚀',
            message: 'Explore upcoming hackathons, form your dream team, and start shipping projects.',
            isRead: false,
            createdAt: new Date().toISOString()
          },
          {
            _id: 'sys-2',
            title: 'Platform Status Online 🟢',
            message: 'All hackathon management modules, scoring engines, and live leaderboards are active.',
            isRead: false,
            createdAt: new Date(Date.now() - 3600000).toISOString()
          }
        ]);
      }
    } catch (err) {
      console.error('Failed to load notifications:', err);
    } finally {
      setLoadingNotifications(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchNotifications();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getDashboardLink = () => {
    if (!user) return '/';
    switch (user.role) {
      case 'admin': return '/admin/dashboard';
      case 'organizer': return '/organizer/dashboard';
      case 'participant': return '/participant/dashboard';
      case 'judge': return '/judge/dashboard';
      default: return '/';
    }
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const handleMarkAsRead = async (id) => {
    try {
      if (!id.startsWith('sys-')) {
        await notificationService.markAsRead(id);
      }
      setNotifications(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n));
    } catch (err) {
      console.error('Failed to mark read:', err);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await notificationService.markAllAsRead();
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    } catch (err) {
      console.error('Failed to mark all read:', err);
    }
  };

  return (
    <nav className="bg-slate-900 border-b border-slate-800 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex-shrink-0 flex items-center">
            <Link to="/" className="text-2xl font-black tracking-tight bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">
              HackNexus
            </Link>
          </div>
          
          <div className="hidden md:flex items-center space-x-6">
            <Link to="/hackathons" className="text-slate-300 hover:text-white transition font-medium text-sm">Hackathons</Link>
            
            {!user ? (
              <div className="flex items-center space-x-4">
                <Link to="/login" className="text-slate-300 hover:text-white transition font-medium text-sm">Login</Link>
                <Link to="/signup" className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-5 py-2 rounded-xl shadow-lg transition text-sm">
                  Sign Up
                </Link>
              </div>
            ) : (
              <div className="flex items-center space-x-4 relative">
                <Link to={getDashboardLink()} className="text-slate-300 hover:text-white transition font-medium text-sm">Dashboard</Link>
                <Link to="/profile" className="text-slate-300 hover:text-white transition font-medium text-sm">Profile</Link>
                
                {/* Notification Bell Button */}
                <button 
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="text-slate-400 hover:text-white transition relative p-2 rounded-xl hover:bg-slate-800 cursor-pointer"
                  title="Notifications"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                  </svg>
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white ring-2 ring-slate-900">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {/* Notifications Dropdown Popover */}
                {showNotifications && (
                  <div className="absolute right-16 top-12 w-80 md:w-96 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl z-50 overflow-hidden text-slate-100">
                    <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-white">Notifications</span>
                        {unreadCount > 0 && (
                          <span className="bg-indigo-900/80 text-indigo-300 text-xs px-2 py-0.5 rounded-full font-semibold border border-indigo-700/50">
                            {unreadCount} new
                          </span>
                        )}
                      </div>
                      {unreadCount > 0 && (
                        <button 
                          onClick={handleMarkAllAsRead}
                          className="text-xs text-indigo-400 hover:text-indigo-300 font-medium cursor-pointer"
                        >
                          Mark all as read
                        </button>
                      )}
                    </div>

                    <div className="max-h-80 overflow-y-auto divide-y divide-slate-850">
                      {loadingNotifications ? (
                        <div className="p-6 text-center text-slate-400 text-sm">Loading notifications...</div>
                      ) : notifications.length === 0 ? (
                        <div className="p-6 text-center text-slate-400 text-sm">No notifications found</div>
                      ) : (
                        notifications.map((n) => (
                          <div 
                            key={n._id} 
                            onClick={() => handleMarkAsRead(n._id)}
                            className={`p-4 transition cursor-pointer hover:bg-slate-850 flex items-start justify-between gap-3 ${!n.isRead ? 'bg-indigo-950/20' : ''}`}
                          >
                            <div className="space-y-1 flex-1">
                              <div className="flex items-center justify-between">
                                <h4 className="text-xs font-bold text-white">{n.title}</h4>
                                <span className="text-[10px] text-slate-500">{new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                              </div>
                              <p className="text-xs text-slate-300 leading-snug">{n.message}</p>
                            </div>
                            {!n.isRead && (
                              <span className="h-2 w-2 rounded-full bg-indigo-500 mt-1 flex-shrink-0"></span>
                            )}
                          </div>
                        ))
                      )}
                    </div>

                    <div className="p-3 border-t border-slate-800 bg-slate-950/60 text-center">
                      <button 
                        onClick={() => setShowNotifications(false)} 
                        className="text-xs text-slate-400 hover:text-slate-200 transition font-medium cursor-pointer"
                      >
                        Close Panel
                      </button>
                    </div>
                  </div>
                )}

                <button 
                  onClick={handleLogout}
                  className="bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 hover:text-white font-medium px-4 py-2 rounded-xl transition text-sm cursor-pointer"
                >
                  Logout
                </button>
              </div>
            )}
          </div>

          <div className="flex md:hidden items-center space-x-3">
            {user && (
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className="text-slate-400 hover:text-white transition relative p-2"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 flex h-3 w-3 rounded-full bg-red-500 ring-2 ring-slate-900"></span>
                )}
              </button>
            )}

            <button 
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="text-slate-400 hover:text-white focus:outline-none"
            >
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                {isMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {isMenuOpen && (
        <div className="md:hidden bg-slate-900 border-b border-slate-800 pb-4 px-4 shadow-xl">
          <div className="flex flex-col space-y-3 pt-2">
            <Link to="/hackathons" onClick={() => setIsMenuOpen(false)} className="text-slate-300 hover:text-white py-2">Hackathons</Link>
            
            {!user ? (
              <>
                <Link to="/login" onClick={() => setIsMenuOpen(false)} className="text-slate-300 hover:text-white py-2">Login</Link>
                <Link to="/signup" onClick={() => setIsMenuOpen(false)} className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-4 py-2 rounded-lg text-center mt-2">
                  Sign Up
                </Link>
              </>
            ) : (
              <>
                <Link to={getDashboardLink()} onClick={() => setIsMenuOpen(false)} className="text-slate-300 hover:text-white py-2">Dashboard</Link>
                <Link to="/profile" onClick={() => setIsMenuOpen(false)} className="text-slate-300 hover:text-white py-2">Profile</Link>
                <button 
                  onClick={() => {
                    setIsMenuOpen(false);
                    handleLogout();
                  }}
                  className="bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white font-medium px-4 py-2 rounded-xl transition text-center"
                >
                  Logout
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
