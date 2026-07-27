import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import hackathonService from '../../services/hackathonService';
import registrationService from '../../services/registrationService';
import { useAuth } from '../../context/AuthContext';

const HackathonDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [hackathon, setHackathon] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [registrationStatus, setRegistrationStatus] = useState(null);
  const [registering, setRegistering] = useState(false);

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        setLoading(true);
        const res = await hackathonService.getHackathonBySlug(slug);
        const data = res.data || res;
        setHackathon(data.hackathon || data);
      } catch (err) {
        setError('Hackathon not found or an error occurred.');
      } finally {
        setLoading(false);
      }
    };
    if (slug) fetchDetails();
  }, [slug]);

  // Optionally, check registration status if user is participant
  useEffect(() => {
    if (user?.role === 'participant' && hackathon?._id) {
      // Assuming registrationService has a method to check status
      // For now we'll rely on fetching user's teams or mock it
    }
  }, [user, hackathon]);

  const handleRegister = async () => {
    try {
      setRegistering(true);
      // Depending on API, maybe we need to pass a team name or it's a separate flow
      // Simplest assumption for now:
      await registrationService.register(hackathon._id, { teamName: `${user.name}'s Team` });
      setRegistrationStatus('Registered Successfully!');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to register.');
    } finally {
      setRegistering(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this hackathon?')) {
      try {
        await hackathonService.deleteHackathon(hackathon._id);
        navigate('/organizer/dashboard');
      } catch (err) {
        alert(err.response?.data?.message || 'Failed to delete hackathon.');
      }
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20 min-h-[50vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  if (error || !hackathon) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12">
          <div className="text-5xl mb-4">😢</div>
          <h2 className="text-2xl font-bold text-white mb-2">{error || 'Not Found'}</h2>
          <Link to="/hackathons" className="text-indigo-400 hover:text-indigo-300">
            &larr; Back to all hackathons
          </Link>
        </div>
      </div>
    );
  }

  const isOrganizerOwner = user?.role === 'organizer' && user?._id === hackathon.organizer?._id;
  // If backend only gives organizer ID string, checking might need adjustment

  return (
    <div className="pb-16">
      {/* Banner */}
      <div className="w-full h-64 md:h-96 bg-slate-800 relative">
        {hackathon.bannerImage && hackathon.bannerImage !== 'default-banner.png' ? (
          <img 
            src={hackathon.bannerImage} 
            alt={hackathon.title} 
            className="w-full h-full object-cover" 
            onError={(e) => {
              e.target.style.display = 'none';
              const fallback = e.target.parentElement?.querySelector('.banner-detail-fallback');
              if (fallback) fallback.classList.remove('hidden');
            }}
          />
        ) : null}
        <div className={`banner-detail-fallback w-full h-full bg-gradient-to-r from-indigo-900 via-slate-900 to-cyan-950 flex items-center justify-center ${hackathon.bannerImage && hackathon.bannerImage !== 'default-banner.png' ? 'hidden' : ''}`}>
          <h1 className="text-5xl font-black text-white opacity-20">{hackathon.title}</h1>
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/50 to-transparent"></div>
        
        <div className="absolute bottom-0 left-0 right-0 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
          <div className="flex flex-wrap items-center gap-3 mb-4">
            <span className="bg-indigo-600 text-white text-xs px-3 py-1 rounded-full font-bold uppercase tracking-wider">
              {hackathon.mode}
            </span>
            <span className={`text-xs px-3 py-1 rounded-full font-bold border ${
              hackathon.status === 'Registration Open' ? 'bg-emerald-950 text-emerald-400 border-emerald-900' :
              'bg-slate-800 text-slate-400 border-slate-700'
            }`}>
              {hackathon.status}
            </span>
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-2 tracking-tight">{hackathon.title}</h1>
          <p className="text-xl text-indigo-300 font-medium">{hackathon.theme}</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="flex flex-col lg:flex-row gap-8">
          
          {/* Main Content */}
          <div className="flex-1 space-y-8">
            <section className="bg-slate-900 border border-slate-850 rounded-2xl p-6 md:p-8 shadow-sm">
              <h2 className="text-2xl font-bold text-white mb-4">Description</h2>
              <div className="prose prose-invert prose-indigo max-w-none text-slate-300 space-y-4">
                {hackathon.fullDescription?.split('\n').map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                )) || <p>{hackathon.shortDescription}</p>}
              </div>
            </section>

            <section className="bg-slate-900 border border-slate-850 rounded-2xl p-6 md:p-8 shadow-sm">
              <h2 className="text-2xl font-bold text-white mb-4">Rules & Guidelines</h2>
              <div className="prose prose-invert prose-indigo max-w-none text-slate-300 whitespace-pre-wrap">
                {hackathon.rules || 'No rules specified.'}
              </div>
            </section>

            <section className="bg-slate-900 border border-slate-850 rounded-2xl p-6 md:p-8 shadow-sm">
              <h2 className="text-2xl font-bold text-white mb-4">Eligibility</h2>
              <div className="prose prose-invert prose-indigo max-w-none text-slate-300 whitespace-pre-wrap">
                {hackathon.eligibility || 'Open to all.'}
              </div>
            </section>

            {hackathon.judgingCriteria && hackathon.judgingCriteria.length > 0 && (
              <section className="bg-slate-900 border border-slate-850 rounded-2xl p-6 md:p-8 shadow-sm">
                <h2 className="text-2xl font-bold text-white mb-4">Judging Criteria</h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400">
                        <th className="py-3 px-4 font-semibold">Criteria</th>
                        <th className="py-3 px-4 font-semibold text-right">Max Marks</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-850">
                      {hackathon.judgingCriteria.map((c, i) => (
                        <tr key={i}>
                          <td className="py-3 px-4 text-slate-300">{c.criteriaName}</td>
                          <td className="py-3 px-4 text-slate-300 text-right font-medium">{c.maxMarks}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}
          </div>

          {/* Sidebar */}
          <div className="w-full lg:w-80 space-y-6">
            
            {/* Action Card */}
            <div className="bg-slate-900 border border-slate-850 rounded-2xl p-6 shadow-lg relative overflow-hidden">
              <div className="absolute top-0 right-0 w-20 h-20 bg-indigo-500/10 rounded-full blur-xl -mr-10 -mt-10"></div>
              
              <div className="mb-6">
                <p className="text-slate-400 text-sm font-semibold uppercase tracking-wider mb-1">Prize Pool</p>
                <p className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">
                  ${hackathon.prizePool?.toLocaleString() || '0'}
                </p>
              </div>

              {/* Dynamic Actions */}
              <div className="space-y-3">
                {user?.role === 'participant' && hackathon.status === 'Registration Open' && !registrationStatus && (
                  <button 
                    onClick={handleRegister}
                    disabled={registering}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-4 rounded-xl shadow-lg transition disabled:opacity-50"
                  >
                    {registering ? 'Registering...' : 'Register for Hackathon'}
                  </button>
                )}

                {registrationStatus && (
                  <div className="w-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-medium py-3 px-4 rounded-xl text-center">
                    {registrationStatus}
                  </div>
                )}

                {user?.role === 'participant' && (
                  <>
                    <Link to={`/participant/hackathons/${hackathon._id}/team`} className="block w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-4 rounded-xl text-center shadow-lg transition">
                      Team Workspace & Submissions
                    </Link>
                  </>
                )}

                <Link to={`/hackathons/${hackathon._id}/leaderboard`} className="block w-full bg-slate-800 hover:bg-slate-700 text-white font-medium py-3 px-4 rounded-xl text-center transition">
                  View Leaderboard & Standings
                </Link>

                {user?.role === 'judge' && (
                  <Link to={`/judge/hackathons/${hackathon._id}/evaluate`} className="block w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 px-4 rounded-xl text-center shadow-lg transition">
                    Evaluate Submissions
                  </Link>
                )}

                {(isOrganizerOwner || user?.role === 'organizer' || user?.role === 'admin') && (
                  <>
                    <Link to={`/organizer/hackathons/${slug}/edit`} className="block w-full bg-slate-800 hover:bg-slate-700 text-white font-medium py-3 px-4 rounded-xl text-center transition">
                      Edit Hackathon
                    </Link>
                    <Link to={`/organizer/hackathons/${hackathon._id}/registrations`} className="block w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-3 px-4 rounded-xl text-center transition shadow-lg">
                      Manage Registrations
                    </Link>
                    <button onClick={handleDelete} className="w-full bg-red-500/10 hover:bg-red-500/20 text-red-400 font-medium py-3 px-4 rounded-xl transition border border-red-500/30 cursor-pointer">
                      Delete Hackathon
                    </button>
                  </>
                )}

                {!user && (
                  <Link to="/login" className="block w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-4 rounded-xl text-center shadow-lg transition">
                    Login to Register
                  </Link>
                )}
              </div>
            </div>

            {/* Details Card */}
            <div className="bg-slate-900 border border-slate-850 rounded-2xl p-6 shadow-sm space-y-4">
              <h3 className="font-bold text-white border-b border-slate-800 pb-2 mb-4">Key Dates</h3>
              
              <div className="flex flex-col gap-1">
                <span className="text-xs text-slate-500 uppercase font-semibold">Starts</span>
                <span className="text-slate-200">{new Date(hackathon.startDate).toLocaleDateString()}</span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-xs text-slate-500 uppercase font-semibold">Ends</span>
                <span className="text-slate-200">{new Date(hackathon.endDate).toLocaleDateString()}</span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-xs text-slate-500 uppercase font-semibold">Registration Deadline</span>
                <span className="text-amber-400 font-medium">{new Date(hackathon.registrationDeadline).toLocaleDateString()}</span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-xs text-slate-500 uppercase font-semibold">Submission Deadline</span>
                <span className="text-slate-200">{new Date(hackathon.submissionDeadline).toLocaleDateString()}</span>
              </div>
            </div>

            {/* Team Size & Venue */}
            <div className="bg-slate-900 border border-slate-850 rounded-2xl p-6 shadow-sm space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-slate-800 rounded-lg text-indigo-400">👥</div>
                <div>
                  <p className="text-xs text-slate-500 uppercase font-semibold">Team Size</p>
                  <p className="text-slate-200">{hackathon.minTeamSize} - {hackathon.maxTeamSize} members</p>
                </div>
              </div>
              
              {hackathon.mode !== 'Online' && hackathon.venue && (
                <div className="flex items-center gap-3 pt-4 border-t border-slate-800">
                  <div className="p-2 bg-slate-800 rounded-lg text-indigo-400">📍</div>
                  <div>
                    <p className="text-xs text-slate-500 uppercase font-semibold">Venue</p>
                    <p className="text-slate-200">{hackathon.venue}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Contact */}
            {hackathon.contactInformation && (
              <div className="bg-slate-900 border border-slate-850 rounded-2xl p-6 shadow-sm">
                <h3 className="font-bold text-white border-b border-slate-800 pb-2 mb-4">Contact</h3>
                <p className="text-slate-300 text-sm break-all">{hackathon.contactInformation}</p>
              </div>
            )}
            
          </div>
        </div>
      </div>
    </div>
  );
};

export default HackathonDetail;
