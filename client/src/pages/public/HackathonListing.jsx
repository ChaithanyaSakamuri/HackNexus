import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import hackathonService from '../../services/hackathonService';

const HackathonListing = () => {
  const [hackathons, setHackathons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Pagination & Filtering state
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  
  const [filters, setFilters] = useState({
    mode: '',
    timeline: '',
    status: ''
  });

  // Debounce search term
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
      setPage(1); // Reset page on new search
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const fetchHackathons = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const params = {
        page,
        limit: 9,
        q: debouncedSearch,
        ...(filters.mode && { mode: filters.mode }),
        ...(filters.timeline && { timeline: filters.timeline }),
        ...(filters.status && { status: filters.status })
      };
      
      const res = await hackathonService.getHackathons(params);
      
      // Axios interceptor extracts data, so res is the actual payload
      // Assuming response structure has hackathons array and pagination info
      setHackathons(res.data?.hackathons || res.hackathons || res.data || []);
      setTotalPages(res.data?.pagination?.totalPages || res.pagination?.totalPages || 1);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load hackathons.');
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch, filters]);

  useEffect(() => {
    fetchHackathons();
  }, [fetchHackathons]);

  const handleFilterChange = (type, value) => {
    setFilters(prev => ({ ...prev, [type]: value }));
    setPage(1); // Reset page on filter change
  };

  const handleStatusToggle = (statusValue) => {
    setFilters(prev => ({
      ...prev,
      status: prev.status === statusValue ? '' : statusValue
    }));
    setPage(1);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header & Search */}
      <div className="mb-8 md:mb-12">
        <h1 className="text-4xl font-extrabold tracking-tight bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent mb-4">
          Discover Hackathons
        </h1>
        <p className="text-slate-400 mb-6">Find and participate in top-tier hackathons around the globe.</p>
        
        <div className="relative max-w-xl">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <svg className="h-5 w-5 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-3 py-3 border border-slate-700 rounded-xl leading-5 bg-slate-900 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition"
            placeholder="Search hackathons by name, theme..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Filters Sidebar */}
        <aside className="w-full lg:w-64 flex-shrink-0 space-y-6">
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-sm">
            <h3 className="font-bold text-white mb-4 border-b border-slate-800 pb-2">Mode</h3>
            <div className="space-y-2">
              {['', 'Online', 'Offline', 'Hybrid'].map((mode) => (
                <label key={mode || 'all'} className="flex items-center space-x-3 cursor-pointer">
                  <input
                    type="radio"
                    name="mode"
                    className="form-radio h-4 w-4 text-indigo-500 bg-slate-800 border-slate-700 focus:ring-indigo-500"
                    checked={filters.mode === mode}
                    onChange={() => handleFilterChange('mode', mode)}
                  />
                  <span className="text-slate-300 text-sm">{mode || 'All'}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-sm">
            <h3 className="font-bold text-white mb-4 border-b border-slate-800 pb-2">Timeline</h3>
            <div className="space-y-2">
              {['', 'Upcoming', 'Ongoing', 'Completed'].map((timeline) => (
                <label key={timeline || 'all'} className="flex items-center space-x-3 cursor-pointer">
                  <input
                    type="radio"
                    name="timeline"
                    className="form-radio h-4 w-4 text-indigo-500 bg-slate-800 border-slate-700 focus:ring-indigo-500"
                    checked={filters.timeline === timeline}
                    onChange={() => handleFilterChange('timeline', timeline)}
                  />
                  <span className="text-slate-300 text-sm">{timeline || 'All'}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-sm">
            <h3 className="font-bold text-white mb-4 border-b border-slate-800 pb-2">Status</h3>
            <div className="space-y-2">
              {['Registration Open', 'Registration Closed'].map((status) => (
                <label key={status} className="flex items-center space-x-3 cursor-pointer">
                  <input
                    type="checkbox"
                    className="form-checkbox h-4 w-4 text-indigo-500 bg-slate-800 border-slate-700 rounded focus:ring-indigo-500"
                    checked={filters.status === status}
                    onChange={() => handleStatusToggle(status)}
                  />
                  <span className="text-slate-300 text-sm">{status}</span>
                </label>
              ))}
            </div>
          </div>
        </aside>

        {/* Results Grid */}
        <div className="flex-1">
          {error && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-4 rounded-xl mb-6">
              {error}
            </div>
          )}

          {loading ? (
            <div className="flex justify-center items-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
            </div>
          ) : hackathons.length === 0 ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center">
              <div className="text-5xl mb-4">🔍</div>
              <h3 className="text-xl font-bold text-white mb-2">No hackathons found</h3>
              <p className="text-slate-400">Try adjusting your search or filters to find what you're looking for.</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {hackathons.map((h) => (
                  <div key={h._id} className="bg-slate-900 border border-slate-850 rounded-2xl overflow-hidden shadow-lg hover:border-indigo-500/50 transition duration-300 flex flex-col">
                    <div className="h-40 bg-slate-800 relative overflow-hidden">
                      {h.bannerImage && h.bannerImage !== 'default-banner.png' ? (
                        <img 
                          src={h.bannerImage} 
                          alt={h.title} 
                          className="w-full h-full object-cover" 
                          onError={(e) => {
                            e.target.style.display = 'none';
                            const fallback = e.target.parentElement?.querySelector('.banner-fallback');
                            if (fallback) fallback.classList.remove('hidden');
                          }}
                        />
                      ) : null}
                      <div className={`banner-fallback w-full h-full bg-gradient-to-br from-indigo-900/80 via-slate-900 to-cyan-950 flex items-center justify-center ${h.bannerImage && h.bannerImage !== 'default-banner.png' ? 'hidden' : ''}`}>
                        <span className="text-indigo-200 font-black text-2xl tracking-widest uppercase">{h.title.substring(0, 2)}</span>
                      </div>
                      <div className="absolute top-3 right-3">
                        <span className="bg-slate-900/80 backdrop-blur-sm text-slate-200 text-xs px-2.5 py-1 rounded-lg border border-slate-700 font-medium">
                          {h.mode}
                        </span>
                      </div>
                    </div>
                    
                    <div className="p-5 flex-1 flex flex-col">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="text-lg font-bold text-white line-clamp-1" title={h.title}>{h.title}</h3>
                      </div>
                      
                      <p className="text-indigo-400 text-sm font-medium mb-3">{h.theme}</p>
                      
                      <div className="space-y-2 mt-auto text-sm text-slate-400">
                        <div className="flex items-center">
                          <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                          <span>{new Date(h.startDate).toLocaleDateString()} - {new Date(h.endDate).toLocaleDateString()}</span>
                        </div>
                        <div className="flex items-center">
                          <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <span>Prize: ${h.prizePool?.toLocaleString() || 0}</span>
                        </div>
                      </div>
                      
                      <div className="mt-5 flex items-center justify-between">
                        <span className={`text-xs px-2.5 py-1 rounded-full font-semibold border ${
                          h.status === 'Registration Open' ? 'bg-emerald-950 text-emerald-400 border-emerald-900' :
                          'bg-slate-800 text-slate-400 border-slate-700'
                        }`}>
                          {h.status}
                        </span>
                        
                        <Link 
                          to={`/hackathons/${h.slug || h._id}`}
                          className="text-indigo-400 hover:text-indigo-300 font-medium text-sm transition"
                        >
                          View Details &rarr;
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="mt-10 flex justify-center items-center space-x-4">
                  <button
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="px-4 py-2 bg-slate-900 border border-slate-700 rounded-xl text-slate-300 hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition"
                  >
                    Previous
                  </button>
                  <span className="text-slate-400 text-sm">
                    Page <span className="font-medium text-white">{page}</span> of <span className="font-medium text-white">{totalPages}</span>
                  </span>
                  <button
                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="px-4 py-2 bg-slate-900 border border-slate-700 rounded-xl text-slate-300 hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default HackathonListing;
