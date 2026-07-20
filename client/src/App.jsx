import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';

// Public Pages
import Home from './pages/public/Home';
import Login from './pages/auth/Login';
import Signup from './pages/auth/Signup';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';
import NotFound from './pages/public/NotFound';
import Unauthorized from './pages/public/Unauthorized';

// Protected Pages
import Profile from './pages/participant/Profile';
import AdminDashboard from './pages/admin/AdminDashboard';
import OrganizerDashboard from './pages/organizer/OrganizerDashboard';
import ParticipantDashboard from './pages/participant/ParticipantDashboard';
import JudgeDashboard from './pages/judge/JudgeDashboard';

// Route Guards
import ProtectedRoute from './routes/ProtectedRoute';
import RoleRoute from './routes/RoleRoute';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          
          {/* Error / System Routes */}
          <Route path="/unauthorized" element={<Unauthorized />} />

          {/* Protected Routes (Require Login) */}
          <Route element={<ProtectedRoute />}>
            <Route path="/profile" element={<Profile />} />
            
            {/* Admin Dashboard */}
            <Route element={<RoleRoute allowedRoles={['admin']} />}>
              <Route path="/admin/dashboard" element={<AdminDashboard />} />
            </Route>

            {/* Organizer Dashboard */}
            <Route element={<RoleRoute allowedRoles={['organizer']} />}>
              <Route path="/organizer/dashboard" element={<OrganizerDashboard />} />
            </Route>

            {/* Participant Dashboard */}
            <Route element={<RoleRoute allowedRoles={['participant']} />}>
              <Route path="/participant/dashboard" element={<ParticipantDashboard />} />
            </Route>

            {/* Judge Dashboard */}
            <Route element={<RoleRoute allowedRoles={['judge']} />}>
              <Route path="/judge/dashboard" element={<JudgeDashboard />} />
            </Route>
          </Route>

          {/* Catch All 404 Route */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
