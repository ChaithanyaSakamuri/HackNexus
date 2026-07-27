import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';

// Layouts
import MainLayout from './layouts/MainLayout';
import DashboardLayout from './layouts/DashboardLayout';

// Public Pages
import Home from './pages/public/Home';
import HackathonListing from './pages/public/HackathonListing';
import HackathonDetail from './pages/public/HackathonDetail';
import Leaderboard from './pages/public/Leaderboard';
import NotFound from './pages/public/NotFound';
import Unauthorized from './pages/public/Unauthorized';

// Auth Pages
import Login from './pages/auth/Login';
import Signup from './pages/auth/Signup';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';

// Protected Pages
import Profile from './pages/participant/Profile';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import UserManagement from './pages/admin/UserManagement';
import HackathonManagement from './pages/admin/HackathonManagement';

// Organizer Pages
import OrganizerDashboard from './pages/organizer/OrganizerDashboard';
import CreateHackathon from './pages/organizer/CreateHackathon';
import EditHackathon from './pages/organizer/EditHackathon';
import ManageRegistrations from './pages/organizer/ManageRegistrations';

// Participant Pages
import ParticipantDashboard from './pages/participant/ParticipantDashboard';
import TeamManagement from './pages/participant/TeamManagement';
import SubmissionForm from './pages/participant/SubmissionForm';

// Judge Pages
import JudgeDashboard from './pages/judge/JudgeDashboard';
import EvaluateSubmissions from './pages/judge/EvaluateSubmissions';

// Route Guards
import ProtectedRoute from './routes/ProtectedRoute';
import RoleRoute from './routes/RoleRoute';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* ===== Public Routes (with Navbar + Footer layout) ===== */}
          <Route element={<MainLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/hackathons" element={<HackathonListing />} />
            <Route path="/hackathons/:slug" element={<HackathonDetail />} />
            <Route path="/hackathons/:hackathonId/leaderboard" element={<Leaderboard />} />
          </Route>

          {/* ===== Auth Routes (no layout wrappers) ===== */}
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />

          {/* ===== Error / System Routes ===== */}
          <Route path="/unauthorized" element={<Unauthorized />} />

          {/* ===== Protected Routes (Require Login) ===== */}
          <Route element={<ProtectedRoute />}>
            
            {/* Profile — accessible by any logged-in user */}
            <Route element={<MainLayout />}>
              <Route path="/profile" element={<Profile />} />
            </Route>

            {/* ===== Admin Dashboard Routes ===== */}
            <Route element={<RoleRoute allowedRoles={['admin']} />}>
              <Route element={<DashboardLayout />}>
                <Route path="/admin/dashboard" element={<AdminDashboard />} />
                <Route path="/admin/users" element={<UserManagement />} />
                <Route path="/admin/hackathons" element={<HackathonManagement />} />
              </Route>
            </Route>

            {/* ===== Organizer Dashboard Routes ===== */}
            <Route element={<RoleRoute allowedRoles={['organizer']} />}>
              <Route element={<DashboardLayout />}>
                <Route path="/organizer/dashboard" element={<OrganizerDashboard />} />
                <Route path="/organizer/hackathons/new" element={<CreateHackathon />} />
                <Route path="/organizer/hackathons/:slug/edit" element={<EditHackathon />} />
                <Route path="/organizer/hackathons/:hackathonId/registrations" element={<ManageRegistrations />} />
              </Route>
            </Route>

            {/* ===== Participant Dashboard Routes ===== */}
            <Route element={<RoleRoute allowedRoles={['participant']} />}>
              <Route element={<DashboardLayout />}>
                <Route path="/participant/dashboard" element={<ParticipantDashboard />} />
                <Route path="/participant/hackathons/:hackathonId/team" element={<TeamManagement />} />
                <Route path="/participant/hackathons/:hackathonId/submit" element={<SubmissionForm />} />
              </Route>
            </Route>

            {/* ===== Judge Dashboard Routes ===== */}
            <Route element={<RoleRoute allowedRoles={['judge']} />}>
              <Route element={<DashboardLayout />}>
                <Route path="/judge/dashboard" element={<JudgeDashboard />} />
                <Route path="/judge/hackathons/:hackathonId/evaluate" element={<EvaluateSubmissions />} />
              </Route>
            </Route>
          </Route>

          {/* ===== Catch All 404 Route ===== */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
