import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import submissionService from '../../services/submissionService';
import evaluationService from '../../services/evaluationService';

const EvaluateSubmissions = () => {
  const { hackathonId } = useParams();
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [scores, setScores] = useState({});
  const [feedback, setFeedback] = useState('');
  const [evaluating, setEvaluating] = useState(false);
  const [judgingCriteria, setJudgingCriteria] = useState([]);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await submissionService.getHackathonSubmissions(hackathonId);
      setSubmissions(res.data || []);
      
      // Try to extract judging criteria from the first populated hackathon, if any
      if (res.data && res.data.length > 0 && res.data[0].hackathonId?.judgingCriteria) {
        setJudgingCriteria(res.data[0].hackathonId.judgingCriteria);
      } else {
        // Fallback generic criteria if none found
        setJudgingCriteria([
          { name: 'Innovation', maxMarks: 10 },
          { name: 'Technical Complexity', maxMarks: 10 },
          { name: 'User Experience', maxMarks: 10 },
          { name: 'Impact', maxMarks: 10 }
        ]);
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch submissions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [hackathonId]);

  const handleScoreChange = (criteriaName, val) => {
    setScores(prev => ({ ...prev, [criteriaName]: Number(val) }));
  };

  const handleSubmitEvaluation = async (e) => {
    e.preventDefault();
    try {
      setEvaluating(true);
      setError('');
      setSuccess('');
      
      const scoresArray = judgingCriteria.map(c => ({
        criteriaName: c.name,
        score: scores[c.name] || 0
      }));

      await evaluationService.submitEvaluation({
        submissionId: selectedSubmission._id,
        scores: scoresArray,
        feedback
      });

      setSuccess('Evaluation submitted successfully!');
      setSelectedSubmission(null);
      setScores({});
      setFeedback('');
      fetchData(); // Refresh to update statuses
    } catch (err) {
      setError(err.message || 'Failed to submit evaluation');
    } finally {
      setEvaluating(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-10">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">
              Evaluate Submissions
            </h1>
            <p className="text-slate-400 text-sm mt-1">Review projects and submit scores</p>
          </div>
          <Link to="/judge/dashboard" className="text-sm text-indigo-400 hover:text-indigo-300 font-medium">
            ← Back to Dashboard
          </Link>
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

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* List of submissions */}
          <div className={`${selectedSubmission ? 'lg:col-span-1 hidden lg:block' : 'lg:col-span-3'} space-y-4`}>
            {submissions.length === 0 ? (
              <div className="text-center py-10 bg-slate-900 border border-slate-850 rounded-2xl">
                <p className="text-slate-400">No submissions found for this hackathon.</p>
              </div>
            ) : (
              <div className={selectedSubmission ? "space-y-4" : "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"}>
                {submissions.map(sub => {
                  // Simplified check for already evaluated (ideally backend provides a flag like 'isEvaluatedByMe')
                  const isEvaluated = sub.evaluations && sub.evaluations.length > 0;
                  
                  return (
                    <div 
                      key={sub._id} 
                      className={`bg-slate-900 border rounded-2xl p-5 shadow transition cursor-pointer hover:border-indigo-500/50 ${
                        selectedSubmission?._id === sub._id ? 'border-indigo-500 bg-slate-900/80' : 'border-slate-850'
                      }`}
                      onClick={() => {
                        setSelectedSubmission(sub);
                        setScores({});
                        setFeedback('');
                      }}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="font-bold text-white text-lg truncate" title={sub.projectTitle}>{sub.projectTitle}</h3>
                        {isEvaluated ? (
                          <span className="text-[10px] bg-emerald-950 text-emerald-400 border border-emerald-900/50 px-2 py-0.5 rounded font-semibold uppercase">Evaluated</span>
                        ) : (
                          <span className="text-[10px] bg-amber-950 text-amber-400 border border-amber-900/50 px-2 py-0.5 rounded font-semibold uppercase">Pending</span>
                        )}
                      </div>
                      <p className="text-xs text-slate-400 mb-4">Team: {sub.teamId?.name || 'Unknown'}</p>
                      
                      <button 
                        className={`w-full text-xs font-semibold py-2 rounded-lg transition ${
                          selectedSubmission?._id === sub._id 
                          ? 'bg-indigo-600 text-white' 
                          : 'bg-slate-800 hover:bg-slate-750 text-slate-300'
                        }`}
                      >
                        {isEvaluated ? 'Review Again' : 'Evaluate →'}
                      </button>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* Scoring Form */}
          {selectedSubmission && (
            <div className="lg:col-span-2 bg-slate-900 border border-slate-850 rounded-2xl p-6 shadow-xl sticky top-6">
              <div className="flex justify-between items-start mb-6 border-b border-slate-800 pb-4">
                <div>
                  <h2 className="text-2xl font-bold text-white mb-1">{selectedSubmission.projectTitle}</h2>
                  <p className="text-sm text-slate-400">Team: {selectedSubmission.teamId?.name}</p>
                </div>
                <button 
                  onClick={() => setSelectedSubmission(null)}
                  className="text-slate-400 hover:text-white"
                >
                  ✕
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div>
                  <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Links</h4>
                  <div className="space-y-2">
                    <a href={selectedSubmission.githubLink} target="_blank" rel="noreferrer" className="block text-sm text-indigo-400 hover:underline">📦 GitHub Repository</a>
                    {selectedSubmission.liveDemoLink && <a href={selectedSubmission.liveDemoLink} target="_blank" rel="noreferrer" className="block text-sm text-cyan-400 hover:underline">🌐 Live Demo</a>}
                    {selectedSubmission.demoVideoLink && <a href={selectedSubmission.demoVideoLink} target="_blank" rel="noreferrer" className="block text-sm text-cyan-400 hover:underline">🎥 Demo Video</a>}
                  </div>
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Description</h4>
                  <p className="text-sm text-slate-300 line-clamp-4 hover:line-clamp-none">{selectedSubmission.projectDescription}</p>
                </div>
              </div>

              <form onSubmit={handleSubmitEvaluation} className="bg-slate-950 border border-slate-850 rounded-xl p-5">
                <h3 className="text-lg font-bold text-white mb-4">Scoring</h3>
                
                <div className="space-y-4 mb-6">
                  {judgingCriteria.map(criteria => (
                    <div key={criteria.name} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex-1">
                        <label className="text-sm font-medium text-slate-200">{criteria.name}</label>
                        <p className="text-[10px] text-slate-500">Max Marks: {criteria.maxMarks}</p>
                      </div>
                      <input
                        type="number"
                        min="0"
                        max={criteria.maxMarks}
                        required
                        value={scores[criteria.name] || ''}
                        onChange={(e) => handleScoreChange(criteria.name, e.target.value)}
                        className="w-24 bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-white text-center focus:outline-none focus:border-indigo-500"
                        placeholder="0"
                      />
                    </div>
                  ))}
                </div>

                <div className="mb-6">
                  <label className="block text-sm font-medium text-slate-200 mb-2">Feedback (Optional)</label>
                  <textarea
                    rows={3}
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-indigo-500 resize-none text-sm"
                    placeholder="Provide constructive feedback for the team..."
                  />
                </div>

                <div className="flex justify-end gap-3">
                  <button
                    type="submit"
                    disabled={evaluating}
                    className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-800 text-white font-semibold px-6 py-2.5 rounded-xl shadow-lg transition"
                  >
                    {evaluating ? 'Submitting...' : 'Submit Evaluation'}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EvaluateSubmissions;
