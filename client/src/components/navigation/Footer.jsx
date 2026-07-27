import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  const [modalContent, setModalContent] = React.useState(null);

  return (
    <footer className="bg-slate-900 border-t border-slate-800 py-10 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between items-center">
          <div className="mb-6 md:mb-0">
            <Link to="/" className="text-2xl font-black tracking-tight bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">
              HackNexus
            </Link>
            <p className="text-slate-400 text-sm mt-2 max-w-sm text-center md:text-left">
              The premier platform for organizing and participating in global hackathons.
            </p>
          </div>
          
          <div className="flex space-x-8 text-sm font-medium text-slate-400">
            <button onClick={() => setModalContent({ title: 'About HackNexus', text: 'HackNexus is a complete end-to-end Hackathon Management Platform designed using the MERN stack. It empowers organizers, participants, judges, and administrators to publish hackathons, manage teams, submit projects, and publish live leaderboards.' })} className="hover:text-indigo-400 transition cursor-pointer">About</button>
            <button onClick={() => setModalContent({ title: 'Contact & Support', text: 'Reach out to our platform support team at support@hacknexus.io for assistance with event hosting or participant registrations.' })} className="hover:text-indigo-400 transition cursor-pointer">Contact</button>
            <button onClick={() => setModalContent({ title: 'Terms & Privacy', text: 'HackNexus enforces user data privacy, password hashing via bcrypt, and academic integrity during competitive hackathon submissions.' })} className="hover:text-indigo-400 transition cursor-pointer">Terms & Privacy</button>
          </div>
        </div>
        
        <div className="border-t border-slate-800 mt-8 pt-8 flex flex-col md:flex-row justify-between items-center text-sm text-slate-500">
          <p>&copy; {new Date().getFullYear()} HackNexus. All rights reserved.</p>
          <div className="flex space-x-4 mt-4 md:mt-0">
            <span className="hover:text-white transition cursor-pointer" onClick={() => setModalContent({ title: 'Social Community', text: 'Follow @HackNexus on Twitter, GitHub, and Discord for event updates!' })}>Twitter</span>
            <span className="hover:text-white transition cursor-pointer" onClick={() => setModalContent({ title: 'Social Community', text: 'Follow @HackNexus on Twitter, GitHub, and Discord for event updates!' })}>GitHub</span>
            <span className="hover:text-white transition cursor-pointer" onClick={() => setModalContent({ title: 'Social Community', text: 'Follow @HackNexus on Twitter, GitHub, and Discord for event updates!' })}>LinkedIn</span>
          </div>
        </div>
      </div>

      {modalContent && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-4 relative shadow-2xl">
            <button 
              onClick={() => setModalContent(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white text-xl font-bold"
            >
              ✕
            </button>
            <h3 className="text-xl font-bold text-white">{modalContent.title}</h3>
            <p className="text-slate-300 text-sm leading-relaxed">{modalContent.text}</p>
            <div className="pt-2 flex justify-end">
              <button 
                onClick={() => setModalContent(null)}
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-4 py-2 rounded-xl text-sm transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
};

export default Footer;
