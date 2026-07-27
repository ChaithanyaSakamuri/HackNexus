import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import hackathonService from '../../services/hackathonService';

const CreateHackathon = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    shortDescription: '',
    fullDescription: '',
    theme: '',
    mode: 'Online',
    venue: '',
    bannerImage: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?q=80&w=1200&auto=format&fit=crop',
    startDate: '',
    endDate: '',
    registrationDeadline: '',
    submissionDeadline: '',
    prizePool: '',
    minTeamSize: 1,
    maxTeamSize: 4,
    rules: '',
    eligibility: '',
    contactInformation: '',
    status: 'Draft'
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear error for the field when user types
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    const requiredFields = [
      'title', 'shortDescription', 'theme', 'mode', 
      'startDate', 'endDate', 'registrationDeadline', 'submissionDeadline'
    ];

    requiredFields.forEach(field => {
      if (!formData[field]) {
        newErrors[field] = 'This field is required';
      }
    });

    if (formData.mode === 'Offline' || formData.mode === 'Hybrid') {
      if (!formData.venue) newErrors.venue = 'Venue is required for offline/hybrid events';
    }

    if (Number(formData.minTeamSize) > Number(formData.maxTeamSize)) {
      newErrors.maxTeamSize = 'Max team size must be greater than or equal to min size';
    }

    const start = new Date(formData.startDate);
    const end = new Date(formData.endDate);
    const regDeadline = new Date(formData.registrationDeadline);
    const subDeadline = new Date(formData.submissionDeadline);

    if (start && end && start >= end) {
      newErrors.endDate = 'End date must be after start date';
    }
    
    if (regDeadline && start && regDeadline > start) {
      newErrors.registrationDeadline = 'Registration must close before or when hackathon starts';
    }

    if (subDeadline && start && end && (subDeadline < start || subDeadline > end)) {
      newErrors.submissionDeadline = 'Submission deadline must be between start and end dates';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      setLoading(true);
      setSubmitError('');
      // Convert numbers
      const payload = {
        ...formData,
        prizePool: Number(formData.prizePool) || 0,
        minTeamSize: Number(formData.minTeamSize),
        maxTeamSize: Number(formData.maxTeamSize)
      };

      const res = await hackathonService.createHackathon(payload);
      const data = res.data || res;
      navigate(`/hackathons/${data.slug || data._id}`);
    } catch (err) {
      setSubmitError(err.response?.data?.message || 'Failed to create hackathon. Please try again.');
      window.scrollTo(0, 0);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">
          Create New Hackathon
        </h1>
        <p className="text-slate-400 mt-2">Fill in the details below to launch a new hackathon on HackNexus.</p>
      </div>

      {submitError && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-4 rounded-xl mb-6">
          <p className="font-bold flex items-center">
            <span className="mr-2">⚠️</span> Error
          </p>
          <p className="text-sm mt-1">{submitError}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        
        {/* Basic Info */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm">
          <h2 className="text-xl font-bold text-white mb-6 border-b border-slate-800 pb-2">Basic Information</h2>
          
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Hackathon Title *</label>
              <input type="text" name="title" value={formData.title} onChange={handleChange}
                className={`w-full bg-slate-950 border ${errors.title ? 'border-red-500' : 'border-slate-700'} rounded-xl px-4 py-2.5 text-white focus:ring-2 focus:ring-indigo-500 outline-none`}
                placeholder="e.g. Global AI Challenge 2026"
              />
              {errors.title && <p className="text-red-400 text-xs mt-1">{errors.title}</p>}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Theme *</label>
                <input type="text" name="theme" value={formData.theme} onChange={handleChange}
                  className={`w-full bg-slate-950 border ${errors.theme ? 'border-red-500' : 'border-slate-700'} rounded-xl px-4 py-2.5 text-white focus:ring-2 focus:ring-indigo-500 outline-none`}
                  placeholder="e.g. Artificial Intelligence, Web3"
                />
                {errors.theme && <p className="text-red-400 text-xs mt-1">{errors.theme}</p>}
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Status</label>
                <select name="status" value={formData.status} onChange={handleChange}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                >
                  <option value="Draft">Draft (Hidden)</option>
                  <option value="Registration Open">Registration Open (Public)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Short Description *</label>
              <textarea name="shortDescription" value={formData.shortDescription} onChange={handleChange} rows="2"
                className={`w-full bg-slate-950 border ${errors.shortDescription ? 'border-red-500' : 'border-slate-700'} rounded-xl px-4 py-2.5 text-white focus:ring-2 focus:ring-indigo-500 outline-none`}
                placeholder="A brief 1-2 sentence description..."
              />
              {errors.shortDescription && <p className="text-red-400 text-xs mt-1">{errors.shortDescription}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Full Description</label>
              <textarea name="fullDescription" value={formData.fullDescription} onChange={handleChange} rows="5"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                placeholder="Detailed description, background, and goals..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Banner Image URL</label>
              <input type="text" name="bannerImage" value={formData.bannerImage} onChange={handleChange}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-white focus:ring-2 focus:ring-indigo-500 outline-none text-sm mb-2"
                placeholder="https://images.unsplash.com/..."
              />
              <div className="flex flex-wrap items-center gap-2 mb-3 text-xs">
                <span className="text-slate-400">Quick Preset Covers:</span>
                <button type="button" onClick={() => setFormData(prev => ({ ...prev, bannerImage: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?q=80&w=1200&auto=format&fit=crop' }))} className="bg-slate-800 hover:bg-slate-700 text-indigo-300 border border-slate-700 px-2.5 py-1 rounded-lg transition cursor-pointer">💻 Code/Hackathon</button>
                <button type="button" onClick={() => setFormData(prev => ({ ...prev, bannerImage: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?q=80&w=1200&auto=format&fit=crop' }))} className="bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 px-2.5 py-1 rounded-lg transition cursor-pointer">🤖 AI & ML</button>
                <button type="button" onClick={() => setFormData(prev => ({ ...prev, bannerImage: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?q=80&w=1200&auto=format&fit=crop' }))} className="bg-slate-800 hover:bg-slate-700 text-emerald-300 border border-slate-700 px-2.5 py-1 rounded-lg transition cursor-pointer">🌐 Web3 & Blockchain</button>
              </div>

              {formData.bannerImage && (
                <div className="relative h-36 w-full rounded-xl overflow-hidden border border-slate-800 bg-slate-950">
                  <img 
                    src={formData.bannerImage} 
                    alt="Banner Preview" 
                    className="w-full h-full object-cover"
                    onError={(e) => { e.target.style.display = 'none'; }}
                  />
                  <span className="absolute bottom-2 right-2 bg-slate-900/80 backdrop-blur-sm text-[10px] text-slate-300 px-2 py-0.5 rounded border border-slate-700">Live Banner Preview</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Location & Logistics */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm">
          <h2 className="text-xl font-bold text-white mb-6 border-b border-slate-800 pb-2">Location & Teams</h2>
          
          <div className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Mode *</label>
                <select name="mode" value={formData.mode} onChange={handleChange}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                >
                  <option value="Online">Online</option>
                  <option value="Offline">Offline</option>
                  <option value="Hybrid">Hybrid</option>
                </select>
              </div>

              {(formData.mode === 'Offline' || formData.mode === 'Hybrid') && (
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Venue *</label>
                  <input type="text" name="venue" value={formData.venue} onChange={handleChange}
                    className={`w-full bg-slate-950 border ${errors.venue ? 'border-red-500' : 'border-slate-700'} rounded-xl px-4 py-2.5 text-white focus:ring-2 focus:ring-indigo-500 outline-none`}
                    placeholder="Physical address or location name"
                  />
                  {errors.venue && <p className="text-red-400 text-xs mt-1">{errors.venue}</p>}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Prize Pool ($)</label>
                <input type="number" name="prizePool" value={formData.prizePool} onChange={handleChange} min="0"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Min Team Size</label>
                <input type="number" name="minTeamSize" value={formData.minTeamSize} onChange={handleChange} min="1"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Max Team Size</label>
                <input type="number" name="maxTeamSize" value={formData.maxTeamSize} onChange={handleChange} min="1"
                  className={`w-full bg-slate-950 border ${errors.maxTeamSize ? 'border-red-500' : 'border-slate-700'} rounded-xl px-4 py-2.5 text-white focus:ring-2 focus:ring-indigo-500 outline-none`}
                />
                {errors.maxTeamSize && <p className="text-red-400 text-xs mt-1">{errors.maxTeamSize}</p>}
              </div>
            </div>
          </div>
        </div>

        {/* Timeline */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm">
          <h2 className="text-xl font-bold text-white mb-6 border-b border-slate-800 pb-2">Timeline</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Registration Deadline *</label>
              <input type="datetime-local" name="registrationDeadline" value={formData.registrationDeadline} onChange={handleChange}
                className={`w-full bg-slate-950 border ${errors.registrationDeadline ? 'border-red-500' : 'border-slate-700'} rounded-xl px-4 py-2.5 text-white focus:ring-2 focus:ring-indigo-500 outline-none`}
              />
              {errors.registrationDeadline && <p className="text-red-400 text-xs mt-1">{errors.registrationDeadline}</p>}
            </div>

            <div className="hidden md:block"></div> {/* spacer */}

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Hackathon Start Date *</label>
              <input type="datetime-local" name="startDate" value={formData.startDate} onChange={handleChange}
                className={`w-full bg-slate-950 border ${errors.startDate ? 'border-red-500' : 'border-slate-700'} rounded-xl px-4 py-2.5 text-white focus:ring-2 focus:ring-indigo-500 outline-none`}
              />
              {errors.startDate && <p className="text-red-400 text-xs mt-1">{errors.startDate}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Hackathon End Date *</label>
              <input type="datetime-local" name="endDate" value={formData.endDate} onChange={handleChange}
                className={`w-full bg-slate-950 border ${errors.endDate ? 'border-red-500' : 'border-slate-700'} rounded-xl px-4 py-2.5 text-white focus:ring-2 focus:ring-indigo-500 outline-none`}
              />
              {errors.endDate && <p className="text-red-400 text-xs mt-1">{errors.endDate}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Submission Deadline *</label>
              <input type="datetime-local" name="submissionDeadline" value={formData.submissionDeadline} onChange={handleChange}
                className={`w-full bg-slate-950 border ${errors.submissionDeadline ? 'border-red-500' : 'border-slate-700'} rounded-xl px-4 py-2.5 text-white focus:ring-2 focus:ring-indigo-500 outline-none`}
              />
              {errors.submissionDeadline && <p className="text-red-400 text-xs mt-1">{errors.submissionDeadline}</p>}
            </div>
          </div>
        </div>

        {/* Details & Rules */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm">
          <h2 className="text-xl font-bold text-white mb-6 border-b border-slate-800 pb-2">Guidelines & Contact</h2>
          
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Rules</label>
              <textarea name="rules" value={formData.rules} onChange={handleChange} rows="4"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-white focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Eligibility Criteria</label>
              <textarea name="eligibility" value={formData.eligibility} onChange={handleChange} rows="3"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-white focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Contact Information</label>
              <textarea name="contactInformation" value={formData.contactInformation} onChange={handleChange} rows="2"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                placeholder="Email, Discord link, or support forum..."
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-4 pb-10">
          <button
            type="button"
            onClick={() => navigate('/organizer/dashboard')}
            className="bg-slate-800 hover:bg-slate-700 text-white px-6 py-2.5 rounded-xl font-medium mr-4 transition"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-2.5 rounded-xl font-semibold shadow-lg transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
          >
            {loading && <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>}
            {loading ? 'Creating...' : 'Create Hackathon'}
          </button>
        </div>

      </form>
    </div>
  );
};

export default CreateHackathon;
