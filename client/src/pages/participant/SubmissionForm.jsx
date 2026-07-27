import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import submissionService from '../../services/submissionService';

const SubmissionForm = () => {
  const { hackathonId } = useParams();
  const navigate = useNavigate();
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [existingSubmission, setExistingSubmission] = useState(null);
  const [isEditing, setIsEditing] = useState(false);

  const [formData, setFormData] = useState({
    projectTitle: '',
    projectDescription: '',
    githubLink: '',
    liveDemoLink: '',
    demoVideoLink: '',
  });
  const [file, setFile] = useState(null);

  useEffect(() => {
    const checkExistingSubmission = async () => {
      try {
        setLoading(true);
        const res = await submissionService.getMyTeamSubmission(hackathonId);
        if (res.data) {
          setExistingSubmission(res.data);
          setFormData({
            projectTitle: res.data.projectTitle || '',
            projectDescription: res.data.projectDescription || '',
            githubLink: res.data.githubLink || '',
            liveDemoLink: res.data.liveDemoLink || '',
            demoVideoLink: res.data.demoVideoLink || '',
          });
        }
      } catch (err) {
        // Only set error if it's not a 404/not found error
        if (err.statusCode !== 404) {
          setError(err.message || 'Failed to check submission status');
        }
      } finally {
        setLoading(false);
      }
    };
    checkExistingSubmission();
  }, [hackathonId]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const validateForm = () => {
    if (formData.projectTitle.length < 3 || formData.projectTitle.length > 100) {
      return "Project title must be between 3 and 100 characters.";
    }
    if (formData.projectDescription.length < 10) {
      return "Project description must be at least 10 characters.";
    }
    if (!formData.githubLink.includes('github.com')) {
      return "GitHub link must be a valid github.com URL.";
    }
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setActionLoading(true);
      setError('');
      setSuccess('');

      const submissionData = new FormData();
      submissionData.append('hackathonId', hackathonId);
      Object.keys(formData).forEach(key => {
        if (formData[key]) submissionData.append(key, formData[key]);
      });
      if (file) {
        submissionData.append('file', file);
      }

      let res;
      if (existingSubmission && isEditing) {
        res = await submissionService.updateSubmission(existingSubmission._id, submissionData);
        setSuccess('Submission updated successfully!');
        setExistingSubmission(res.data);
        setIsEditing(false);
      } else {
        res = await submissionService.createSubmission(submissionData);
        setSuccess('Project submitted successfully!');
        setExistingSubmission(res.data);
      }
    } catch (err) {
      setError(err.message || 'Failed to submit project');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  const renderReadMode = () => (
    <div className="bg-slate-900 border border-slate-850 rounded-2xl p-6 shadow-xl">
      <div className="flex justify-between items-start mb-6">
        <div>
          <h2 className="text-2xl font-bold text-white mb-1">{existingSubmission.projectTitle}</h2>
          <span className="text-xs bg-emerald-950 text-emerald-400 border border-emerald-900/50 px-2 py-0.5 rounded font-semibold">
            Submitted
          </span>
        </div>
        <button
          onClick={() => setIsEditing(true)}
          className="bg-slate-800 hover:bg-slate-750 text-slate-300 font-semibold px-4 py-2 rounded-lg border border-slate-700 transition text-sm"
        >
          Edit Submission
        </button>
      </div>

      <div className="space-y-4">
        <div>
          <h4 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-1">Description</h4>
          <p className="text-slate-200 whitespace-pre-wrap">{existingSubmission.projectDescription}</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-slate-800">
          <div>
            <h4 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-1">GitHub</h4>
            <a href={existingSubmission.githubLink} target="_blank" rel="noreferrer" className="text-indigo-400 hover:underline break-all">
              {existingSubmission.githubLink}
            </a>
          </div>
          {existingSubmission.liveDemoLink && (
            <div>
              <h4 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-1">Live Demo</h4>
              <a href={existingSubmission.liveDemoLink} target="_blank" rel="noreferrer" className="text-cyan-400 hover:underline break-all">
                {existingSubmission.liveDemoLink}
              </a>
            </div>
          )}
          {existingSubmission.demoVideoLink && (
            <div>
              <h4 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-1">Demo Video</h4>
              <a href={existingSubmission.demoVideoLink} target="_blank" rel="noreferrer" className="text-cyan-400 hover:underline break-all">
                {existingSubmission.demoVideoLink}
              </a>
            </div>
          )}
          {existingSubmission.fileUrl && (
            <div>
              <h4 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-1">Attachment</h4>
              <a href={existingSubmission.fileUrl} target="_blank" rel="noreferrer" className="text-emerald-400 hover:underline break-all">
                View/Download File
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-10">
      <div className="max-w-3xl mx-auto space-y-8">
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">
              Project Submission
            </h1>
            <p className="text-slate-400 text-sm mt-1">Submit your team's project for evaluation</p>
          </div>
          <button 
            onClick={() => navigate(-1)}
            className="text-sm text-indigo-400 hover:text-indigo-300 font-medium"
          >
            ← Back
          </button>
        </div>

        {error && (
          <div className="bg-red-950/40 border border-red-900/50 text-red-400 text-sm p-4 rounded-xl flex items-center gap-2">
            <span>⚠️</span><p>{error}</p>
          </div>
        )}
        {success && (
          <div className="bg-emerald-950/40 border border-emerald-900/50 text-emerald-400 text-sm p-4 rounded-xl flex items-center gap-2">
            <span>✅</span><p>{success}</p>
          </div>
        )}

        {existingSubmission && !isEditing ? renderReadMode() : (
          <form onSubmit={handleSubmit} className="bg-slate-900 border border-slate-850 rounded-2xl p-6 shadow-xl space-y-6">
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Project Title <span className="text-red-400">*</span></label>
                <input
                  type="text"
                  name="projectTitle"
                  required
                  minLength={3}
                  maxLength={100}
                  value={formData.projectTitle}
                  onChange={handleInputChange}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-indigo-500 transition"
                  placeholder="Your awesome project name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Project Description <span className="text-red-400">*</span></label>
                <textarea
                  name="projectDescription"
                  required
                  minLength={10}
                  rows={4}
                  value={formData.projectDescription}
                  onChange={handleInputChange}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-indigo-500 transition resize-none"
                  placeholder="Describe your project, features, and tech stack..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">GitHub Repository Link <span className="text-red-400">*</span></label>
                <input
                  type="url"
                  name="githubLink"
                  required
                  value={formData.githubLink}
                  onChange={handleInputChange}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-indigo-500 transition"
                  placeholder="https://github.com/username/repo"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Live Demo URL</label>
                  <input
                    type="url"
                    name="liveDemoLink"
                    value={formData.liveDemoLink}
                    onChange={handleInputChange}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-indigo-500 transition"
                    placeholder="https://my-project.vercel.app"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Demo Video URL</label>
                  <input
                    type="url"
                    name="demoVideoLink"
                    value={formData.demoVideoLink}
                    onChange={handleInputChange}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-indigo-500 transition"
                    placeholder="YouTube, Loom, etc."
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Presentation / Attachment (Optional)</label>
                <input
                  type="file"
                  onChange={handleFileChange}
                  accept=".zip,.pdf,.pptx,.ppt"
                  className="w-full text-sm text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-950 file:text-indigo-400 hover:file:bg-indigo-900 transition"
                />
                <p className="text-[10px] text-slate-500 mt-1">Accepted formats: PDF, PPTX, ZIP (Max 10MB)</p>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800 flex justify-end gap-3">
              {isEditing && (
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="bg-slate-800 hover:bg-slate-750 text-slate-300 font-semibold px-5 py-2.5 rounded-xl border border-slate-700 transition"
                >
                  Cancel
                </button>
              )}
              <button
                type="submit"
                disabled={actionLoading}
                className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-800 text-white font-semibold px-6 py-2.5 rounded-xl shadow-lg transition"
              >
                {actionLoading ? 'Saving...' : (isEditing ? 'Save Changes' : 'Submit Project')}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default SubmissionForm;
