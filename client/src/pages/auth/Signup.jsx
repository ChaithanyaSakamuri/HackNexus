import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

// Define form validation schema using Zod
const signupSchema = z.object({
  name: z.string()
    .min(2, { message: 'Name must be at least 2 characters' })
    .max(50, { message: 'Name cannot exceed 50 characters' })
    .trim(),
  email: z.string()
    .min(1, { message: 'Email address is required' })
    .email({ message: 'Please enter a valid email address' })
    .trim(),
  password: z.string()
    .min(6, { message: 'Password must be at least 6 characters' }),
  role: z.enum(['participant', 'organizer', 'judge'], {
    errorMap: () => ({ message: 'Please select a valid role' })
  })
});

const Signup = () => {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      role: 'participant'
    }
  });

  const onSubmit = async (data) => {
    try {
      setServerError('');
      setSubmitting(true);
      
      const res = await signup(data);
      
      if (res.success && res.data.user) {
        const userRole = res.data.user.role;
        // Role-based redirection after successful registration
        if (userRole === 'organizer') {
          navigate('/organizer/dashboard', { replace: true });
        } else if (userRole === 'judge') {
          navigate('/judge/dashboard', { replace: true });
        } else {
          navigate('/participant/dashboard', { replace: true });
        }
      }
    } catch (err) {
      setServerError(err.message || 'Failed to register account. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="bg-white p-8 rounded-xl shadow-md border border-slate-100 w-full max-w-md">
        <h2 className="text-3xl font-extrabold text-slate-800 text-center">Create Account</h2>
        <p className="text-slate-500 text-sm text-center mt-2">Join HackNexus to build amazing projects</p>
        
        {/* Global Error Banner */}
        {serverError && (
          <div className="bg-red-50 border-l-4 border-red-500 text-red-700 p-3 mt-6 rounded text-sm font-medium">
            {serverError}
          </div>
        )}

        <form className="mt-6 space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <div>
            <label className="block text-slate-700 text-sm font-semibold mb-1.5">Full Name</label>
            <input 
              type="text" 
              disabled={submitting}
              className={`w-full border rounded-lg px-4 py-2 outline-none text-slate-800 transition ${
                errors.name ? 'border-red-400 focus:ring-2 focus:ring-red-100' : 'border-slate-300 focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500'
              }`}
              placeholder="Alex Johnson" 
              {...register('name')}
            />
            {errors.name && (
              <span className="text-red-500 text-xs mt-1 block font-medium">
                {errors.name.message}
              </span>
            )}
          </div>

          <div>
            <label className="block text-slate-700 text-sm font-semibold mb-1.5">Email Address</label>
            <input 
              type="email" 
              disabled={submitting}
              className={`w-full border rounded-lg px-4 py-2 outline-none text-slate-800 transition ${
                errors.email ? 'border-red-400 focus:ring-2 focus:ring-red-100' : 'border-slate-300 focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500'
              }`}
              placeholder="you@college.edu" 
              {...register('email')}
            />
            {errors.email && (
              <span className="text-red-500 text-xs mt-1 block font-medium">
                {errors.email.message}
              </span>
            )}
          </div>

          <div>
            <label className="block text-slate-700 text-sm font-semibold mb-1.5">Password</label>
            <input 
              type="password" 
              disabled={submitting}
              className={`w-full border rounded-lg px-4 py-2 outline-none text-slate-800 transition ${
                errors.password ? 'border-red-400 focus:ring-2 focus:ring-red-100' : 'border-slate-300 focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500'
              }`}
              placeholder="••••••••" 
              {...register('password')}
            />
            {errors.password && (
              <span className="text-red-500 text-xs mt-1 block font-medium">
                {errors.password.message}
              </span>
            )}
          </div>

          <div>
            <label className="block text-slate-700 text-sm font-semibold mb-1.5">Select Role</label>
            <select 
              disabled={submitting}
              className="w-full border border-slate-300 rounded-lg px-4 py-2 outline-none text-slate-800 bg-white focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 transition"
              {...register('role')}
            >
              <option value="participant">Participant</option>
              <option value="organizer">Organizer</option>
              <option value="judge">Judge</option>
            </select>
            {errors.role && (
              <span className="text-red-500 text-xs mt-1 block font-medium">
                {errors.role.message}
              </span>
            )}
          </div>

          <button 
            type="submit" 
            disabled={submitting}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 rounded-lg shadow-sm transition flex justify-center items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed mt-6"
          >
            {submitting ? (
              <>
                <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>Registering...</span>
              </>
            ) : (
              <span>Sign Up</span>
            )}
          </button>
        </form>
        
        <p className="text-slate-500 text-sm text-center mt-6">
          Already have an account? <Link to="/login" className="text-indigo-600 hover:underline font-semibold">Sign In</Link>
        </p>
      </div>
    </div>
  );
};

export default Signup;
