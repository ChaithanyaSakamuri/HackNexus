import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import evaluationService from '../../services/evaluationService';

const Leaderboard = () => {
  const { hackathonId } = useParams();
  const [leaderboardData, setLeaderboardData] = useState([]);
  const [hackathon, setHackathon] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        setLoading(true);
        const res = await evaluationService.getLeaderboard(hackathonId);
        setLeaderboardData(res.data?.leaderboard || []);
        if (res.data?.hackathon) {
          setHackathon(res.data.hackathon);
        }
      } catch (err) {
        setError(err.message || 'Results have not been published yet or failed to load.');
      } finally {
        setLoading(false);
      }
    };
    fetchLeaderboard();
  }, [hackathonId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-10">
      <div className="max-w-5xl mx-auto space-y-8">
        
        <div className="text-center mb-10">
          <h1 className="text-4xl font-extrabold tracking-tight bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent mb-2">
            Leaderboard
          </h1>
          <p className="text-slate-400 text-lg">{hackathon?.title || 'Hackathon Results'}</p>
        </div>

        {error ? (
          <div className="bg-slate-900 border border-slate-850 p-10 rounded-2xl shadow text-center">
            <span className="text-5xl block mb-4">🏆</span>
            <h2 className="text-xl font-bold text-white mb-2">Results Not Available</h2>
            <p className="text-slate-400">{error}</p>
            <Link to="/" className="inline-block mt-6 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-xl font-semibold transition">
              Return Home
            </Link>
          </div>
        ) : (
          <div className="bg-slate-900 border border-slate-850 rounded-2xl shadow-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-950 text-slate-400 text-sm uppercase tracking-wider border-b border-slate-800">
                    <th className="px-6 py-4 font-semibold">Rank</th>
                    <th className="px-6 py-4 font-semibold">Team Name</th>
                    <th className="px-6 py-4 font-semibold">Project Name</th>
                    <th className="px-6 py-4 font-semibold text-right">Total Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-850">
                  {leaderboardData.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="px-6 py-8 text-center text-slate-400">
                        No evaluations have been finalized yet.
                      </td>
                    </tr>
                  ) : (
                    leaderboardData.map((entry, index) => {
                      const rank = index + 1;
                      let rankStyle = "text-slate-300 font-bold";
                      let rankBadge = rank;
                      
                      if (rank === 1) {
                        rankStyle = "text-yellow-400 text-xl font-black";
                        rankBadge = "🥇 1st";
                      } else if (rank === 2) {
                        rankStyle = "text-slate-300 text-lg font-bold";
                        rankBadge = "🥈 2nd";
                      } else if (rank === 3) {
                        rankStyle = "text-amber-600 text-lg font-bold";
                        rankBadge = "🥉 3rd";
                      }

                      return (
                        <tr key={entry.teamId?._id || index} className="hover:bg-slate-800/50 transition">
                          <td className={`px-6 py-4 ${rankStyle}`}>{rankBadge}</td>
                          <td className="px-6 py-4 font-semibold text-white">{entry.teamId?.name || 'Unknown Team'}</td>
                          <td className="px-6 py-4 text-indigo-300">{entry.projectTitle}</td>
                          <td className="px-6 py-4 font-mono font-bold text-right text-emerald-400 text-lg">
                            {entry.totalScore.toFixed(1)}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Leaderboard;
