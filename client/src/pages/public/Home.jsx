import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import publicService from '../../services/publicService';
import { useAuth } from '../../context/AuthContext';

const Home = () => {
  const { user, logout } = useAuth();
  const [stats, setStats] = useState(null);
  const [featured, setFeatured] = useState([]);
  const [upcoming, setUpcoming] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeModal, setActiveModal] = useState(null); // 'about' | 'contact' | 'privacy' | 'terms' | null

  useEffect(() => {
    const fetchPublicData = async () => {
      try {
        const res = await publicService.getPublicStats();
        setStats(res.data?.stats);
        setFeatured(res.data?.featuredHackathons || []);
        setUpcoming(res.data?.upcomingHackathons || []);
      } catch (err) {
        console.error('Failed to load public stats:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchPublicData();
  }, []);

  const getDashboardLink = () => {
    if (!user) return '/login';
    switch (user.role) {
      case 'admin': return '/admin/dashboard';
      case 'organizer': return '/organizer/dashboard';
      case 'participant': return '/participant/dashboard';
      case 'judge': return '/judge/dashboard';
      default: return '/';
    }
  };

  const getHostEventLink = () => {
    if (!user) return '/signup';
    if (user.role === 'organizer' || user.role === 'admin') return '/organizer/hackathons/new';
    return '/organizer/dashboard';
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-indigo-500/30">
      
      {/* 1. Simple Navbar (Inline for Home) */}
      <nav className="border-b border-slate-800/60 bg-slate-950/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="text-2xl font-black tracking-tighter bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">
            HackNexus
          </div>
          <div className="flex items-center gap-4">
            <Link to="/hackathons" className="text-sm font-semibold text-slate-300 hover:text-white transition">Browse Events</Link>
            {!user ? (
              <>
                <Link to="/login" className="text-sm font-semibold text-slate-300 hover:text-white transition px-3 py-2">Login</Link>
                <Link to="/signup" className="text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded-xl shadow-lg shadow-indigo-900/20 transition">Get Started</Link>
              </>
            ) : (
              <>
                <Link to={getDashboardLink()} className="text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl shadow-lg transition">
                  Dashboard
                </Link>
                <button onClick={logout} className="text-sm font-semibold bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 px-3 py-2 rounded-xl transition cursor-pointer">
                  Logout
                </button>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* 2. Hero Section */}
      <section className="relative overflow-hidden pt-24 pb-32">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-indigo-600/20 rounded-full blur-[120px] -z-10 pointer-events-none"></div>
        <div className="max-w-5xl mx-auto px-6 text-center space-y-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900/80 border border-slate-800 text-xs font-semibold text-indigo-300 mb-4 shadow-sm">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
            </span>
            The Ultimate Platform for Hackers & Organizers
          </div>
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight leading-tight">
            Build, Compete, and <br/>
            <span className="bg-gradient-to-r from-indigo-400 via-cyan-400 to-emerald-400 bg-clip-text text-transparent">Innovate Together</span>
          </h1>
          <p className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto">
            Join thousands of developers worldwide. Host seamless hackathons, form dream teams, and ship projects that matter.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link to="/hackathons" className="w-full sm:w-auto px-8 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white text-base font-bold rounded-xl shadow-xl shadow-indigo-900/30 transition transform hover:-translate-y-0.5">
              Explore Hackathons
            </Link>
            <Link to={getHostEventLink()} className="w-full sm:w-auto px-8 py-3.5 bg-slate-900 hover:bg-slate-800 text-white border border-slate-700 text-base font-bold rounded-xl transition">
              Host an Event
            </Link>
          </div>
        </div>
      </section>

      {/* 3. Statistics */}
      <section className="py-12 border-y border-slate-800/50 bg-slate-900/30">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div className="space-y-2">
              <h3 className="text-4xl font-black text-white">{loading ? '...' : stats?.totalUsers || '5K+'}</h3>
              <p className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Developers</p>
            </div>
            <div className="space-y-2">
              <h3 className="text-4xl font-black text-indigo-400">{loading ? '...' : stats?.totalHackathons || '120+'}</h3>
              <p className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Hackathons</p>
            </div>
            <div className="space-y-2">
              <h3 className="text-4xl font-black text-cyan-400">{loading ? '...' : stats?.totalSubmissions || '2.4K'}</h3>
              <p className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Projects</p>
            </div>
            <div className="space-y-2">
              <h3 className="text-4xl font-black text-emerald-400">{loading ? '...' : stats?.prizesAwarded || '$1M+'}</h3>
              <p className="text-sm font-semibold text-slate-400 uppercase tracking-wider">In Prizes</p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Featured Hackathons */}
      <section className="py-24 max-w-7xl mx-auto px-6 space-y-12">
        <div className="flex justify-between items-end">
          <div>
            <h2 className="text-3xl font-extrabold text-white tracking-tight">Featured Hackathons</h2>
            <p className="text-slate-400 mt-2">Premium events with massive prize pools.</p>
          </div>
          <Link to="/hackathons" className="text-indigo-400 hover:text-indigo-300 font-semibold text-sm hidden sm:block">View All →</Link>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {loading ? (
            [1, 2, 3].map(i => (
              <div key={i} className="bg-slate-900 border border-slate-800 h-72 rounded-2xl animate-pulse"></div>
            ))
          ) : featured.length > 0 ? (
            featured.map(h => (
              <Link key={h._id} to={`/hackathons/${h.slug}`} className="group block bg-slate-900 border border-slate-800 hover:border-indigo-500/50 rounded-2xl p-6 shadow-xl transition duration-300 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4">
                  <span className="text-[10px] font-bold bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 px-2.5 py-1 rounded-full uppercase tracking-wider">Featured</span>
                </div>
                <h3 className="text-xl font-bold text-white mb-2 pr-20 group-hover:text-indigo-400 transition">{h.title}</h3>
                <p className="text-sm text-slate-400 mb-6 line-clamp-2">{h.shortDescription}</p>
                
                <div className="space-y-2 text-xs font-medium text-slate-300 mb-6">
                  <div className="flex items-center gap-2"><span>📅</span> {new Date(h.startDate).toLocaleDateString()}</div>
                  <div className="flex items-center gap-2"><span>🏷️</span> {h.theme}</div>
                  <div className="flex items-center gap-2"><span>🏆</span> {h.prizePool ? `$${h.prizePool}` : 'Amazing Prizes'}</div>
                </div>
                
                <div className="pt-4 border-t border-slate-800/80 flex justify-between items-center">
                  <span className="text-xs text-slate-500">By {h.organizerId?.name || 'Platform'}</span>
                  <span className="text-indigo-400 text-sm font-semibold group-hover:translate-x-1 transition-transform">Details →</span>
                </div>
              </Link>
            ))
          ) : (
            <div className="col-span-3 text-center py-12 bg-slate-900/50 rounded-2xl border border-slate-800 border-dashed text-slate-400">
              Check back soon for new featured events.
            </div>
          )}
        </div>
      </section>

      {/* 5. Upcoming Events */}
      <section className="py-24 bg-slate-900/40 border-y border-slate-800/50">
        <div className="max-w-7xl mx-auto px-6 space-y-12">
          <div>
            <h2 className="text-3xl font-extrabold text-white tracking-tight">Upcoming Events</h2>
            <p className="text-slate-400 mt-2">Don't miss out on these upcoming opportunities.</p>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {loading ? null : upcoming.length > 0 ? (
              upcoming.map(h => (
                <Link key={h._id} to={`/hackathons/${h.slug}`} className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-2xl p-5 shadow transition group">
                  <span className="text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full uppercase tracking-wider mb-3 inline-block">Registration Open</span>
                  <h3 className="font-bold text-white mb-1 truncate group-hover:text-cyan-400 transition">{h.title}</h3>
                  <p className="text-xs text-slate-400 mb-4">{h.theme}</p>
                  <p className="text-[10px] text-slate-500">Starts: {new Date(h.startDate).toLocaleDateString()}</p>
                </Link>
              ))
            ) : (
              <div className="col-span-full text-slate-500 text-sm">No upcoming events right now.</div>
            )}
          </div>
        </div>
      </section>

      {/* 6. Why Participate */}
      <section className="py-24 max-w-7xl mx-auto px-6 space-y-16">
        <div className="text-center">
          <h2 className="text-3xl font-extrabold text-white tracking-tight">Why Join HackNexus?</h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { icon: '🤝', title: 'Collaborate with Peers', desc: 'Form diverse teams with developers, designers, and thinkers worldwide.' },
            { icon: '🚀', title: 'Build Real Projects', desc: 'Turn your ideas into working prototypes over a single weekend.' },
            { icon: '🏆', title: 'Win Huge Prizes', desc: 'Compete for cash prizes, swags, and exclusive job opportunities.' },
            { icon: '📈', title: 'Get Expert Feedback', desc: 'Receive constructive reviews from industry-leading judges.' }
          ].map((item, i) => (
            <div key={i} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-center hover:-translate-y-1 transition duration-300">
              <div className="text-4xl mb-4">{item.icon}</div>
              <h3 className="text-lg font-bold text-white mb-2">{item.title}</h3>
              <p className="text-sm text-slate-400">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 7. Previous Winners & 8. Testimonials (Static) */}
      <section className="py-24 bg-gradient-to-b from-slate-950 to-slate-900">
        <div className="max-w-7xl mx-auto px-6 space-y-24">
          
          <div className="space-y-10">
            <h2 className="text-3xl font-extrabold text-white tracking-tight text-center">Hall of Fame</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { team: 'ByteCrafters', project: 'EcoSync', event: 'GreenTech 2023', medal: '🥇' },
                { team: 'NeuralNet', project: 'MindAI', event: 'AI Innovation Labs', medal: '🥈' },
                { team: 'BlockBuilders', project: 'ChainTrust', event: 'Web3 Summit', medal: '🥉' }
              ].map((w, i) => (
                <div key={i} className="bg-slate-950 border border-slate-800 rounded-xl p-5 flex items-center gap-4">
                  <div className="text-3xl">{w.medal}</div>
                  <div>
                    <h4 className="font-bold text-white">{w.project}</h4>
                    <p className="text-xs text-indigo-400">{w.team} • {w.event}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-10">
            <h2 className="text-3xl font-extrabold text-white tracking-tight text-center">What Hackers Say</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { text: "The platform's team management feature made collaborating with strangers so seamless. Best hackathon experience!", author: "Sarah J.", role: "Frontend Developer" },
                { text: "Submitting projects and getting detailed feedback from judges really helped me grow as a developer.", author: "David M.", role: "Student" },
                { text: "As an organizer, HackNexus saved me countless hours of manual work tracking submissions and scores.", author: "Elena R.", role: "Event Organizer" }
              ].map((t, i) => (
                <div key={i} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 relative">
                  <span className="text-4xl text-slate-800 absolute top-4 right-4">"</span>
                  <p className="text-sm text-slate-300 relative z-10 mb-6 italic">"{t.text}"</p>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-indigo-900 flex items-center justify-center text-xs font-bold text-indigo-300">{t.author.charAt(0)}</div>
                    <div>
                      <p className="text-xs font-bold text-white">{t.author}</p>
                      <p className="text-[10px] text-slate-500">{t.role}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </section>

      {/* 9. Footer */}
      <footer className="bg-slate-950 border-t border-slate-800 py-12 text-slate-400 text-sm">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-1 space-y-4">
            <div className="text-xl font-black tracking-tighter text-white">HackNexus</div>
            <p className="text-xs">Empowering the next generation of builders and innovators.</p>
          </div>
          <div>
            <h4 className="font-bold text-white mb-4">Platform</h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/hackathons" className="hover:text-indigo-400 transition">Explore Hackathons</Link></li>
              <li><Link to="/hackathons" className="hover:text-indigo-400 transition">Browse Events</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-white mb-4">Company</h4>
            <ul className="space-y-2 text-xs">
              <li><button onClick={() => setActiveModal('about')} className="hover:text-indigo-400 transition cursor-pointer text-left">About Us</button></li>
              <li><button onClick={() => setActiveModal('contact')} className="hover:text-indigo-400 transition cursor-pointer text-left">Contact Support</button></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-white mb-4">Legal</h4>
            <ul className="space-y-2 text-xs">
              <li><button onClick={() => setActiveModal('privacy')} className="hover:text-indigo-400 transition cursor-pointer text-left">Privacy Policy</button></li>
              <li><button onClick={() => setActiveModal('terms')} className="hover:text-indigo-400 transition cursor-pointer text-left">Terms of Service</button></li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-6 mt-12 pt-8 border-t border-slate-800/50 flex flex-col md:flex-row justify-between items-center text-xs">
          <p>© 2026 HackNexus. All rights reserved.</p>
          <div className="flex gap-4 mt-4 md:mt-0">
            <span className="cursor-pointer hover:text-white" onClick={() => setActiveModal('about')}>𝕏</span>
            <span className="cursor-pointer hover:text-white" onClick={() => setActiveModal('about')}>GitHub</span>
            <span className="cursor-pointer hover:text-white" onClick={() => setActiveModal('about')}>Discord</span>
          </div>
        </div>
      </footer>

      {/* Info Modal for Footer Links */}
      {activeModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 space-y-4 relative shadow-2xl">
            <button 
              onClick={() => setActiveModal(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white text-xl font-bold"
            >
              ✕
            </button>

            {activeModal === 'about' && (
              <>
                <h3 className="text-xl font-bold text-white">About HackNexus</h3>
                <p className="text-slate-300 text-sm leading-relaxed">
                  HackNexus is a complete end-to-end Hackathon Management Platform designed using the MERN stack. It empowers organizers, participants, judges, and administrators to seamlessly publish hackathons, manage team formations, submit projects, evaluate scorecards, and publish live leaderboards.
                </p>
              </>
            )}

            {activeModal === 'contact' && (
              <>
                <h3 className="text-xl font-bold text-white">Contact & Support</h3>
                <p className="text-slate-300 text-sm leading-relaxed">
                  Need help or have questions about organizing a hackathon? Reach out to our support team at <span className="text-indigo-400 font-semibold">support@hacknexus.io</span> or connect via our community channels.
                </p>
              </>
            )}

            {activeModal === 'privacy' && (
              <>
                <h3 className="text-xl font-bold text-white">Privacy Policy</h3>
                <p className="text-slate-300 text-sm leading-relaxed">
                  HackNexus respects user privacy. Account credentials and project submissions are stored securely. Passwords are salted and hashed using bcrypt. We never share user personal data with unauthorized third parties.
                </p>
              </>
            )}

            {activeModal === 'terms' && (
              <>
                <h3 className="text-xl font-bold text-white">Terms of Service</h3>
                <p className="text-slate-300 text-sm leading-relaxed">
                  By using HackNexus, users agree to adhere to academic integrity, fair judging practices, and respectful collaboration during hackathon events.
                </p>
              </>
            )}

            <div className="pt-4 flex justify-end">
              <button 
                onClick={() => setActiveModal(null)}
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-5 py-2 rounded-xl text-sm transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;
