import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

// Define form validation schema using Zod
const loginSchema = z.object({
  email: z.string()
    .min(1, { message: 'Email address is required' })
    .email({ message: 'Please enter a valid email address' })
    .trim(),
  password: z.string()
    .min(1, { message: 'Password is required' })
});

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: ''
    }
  });

  const onSubmit = async (data) => {
    try {
      setServerError('');
      setSubmitting(true);
      
      const res = await login(data.email, data.password);
      
      if (res.success && res.data.user) {
        const userRole = res.data.user.role;
        // Role-based redirection after successful login
        if (userRole === 'admin') {
          navigate('/admin/dashboard', { replace: true });
        } else if (userRole === 'organizer') {
          navigate('/organizer/dashboard', { replace: true });
        } else if (userRole === 'judge') {
          navigate('/judge/dashboard', { replace: true });
        } else {
          navigate('/participant/dashboard', { replace: true });
        }
      }
    } catch (err) {
      // Catch normalized API error payload
      setServerError(err.message || 'Failed to authenticate. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="bg-white p-8 rounded-xl shadow-md border border-slate-100 w-full max-w-md">
        <h2 className="text-3xl font-extrabold text-slate-800 text-center">Welcome Back</h2>
        <p className="text-slate-500 text-sm text-center mt-2">Sign in to access HackNexus</p>
        
        {/* Global Error Banner */}
        {serverError && (
          <div className="bg-red-50 border-l-4 border-red-500 text-red-700 p-3 mt-6 rounded text-sm font-medium">
            {serverError}
          </div>
        )}

        <form className="mt-6 space-y-5" onSubmit={handleSubmit(onSubmit)}>
          <div>
            <label className="block text-slate-700 text-sm font-semibold mb-2">Email Address</label>
            <input 
              type="email" 
              disabled={submitting}
              className={`w-full border rounded-lg px-4 py-2.5 outline-none text-slate-800 transition ${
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
            <label className="block text-slate-700 text-sm font-semibold mb-2">Password</label>
            <input 
              type="password" 
              disabled={submitting}
              className={`w-full border rounded-lg px-4 py-2.5 outline-none text-slate-800 transition ${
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

          <div className="flex justify-between items-center text-sm text-indigo-600">
            <Link to="/forgot-password" className="hover:underline font-semibold">Forgot password?</Link>
          </div>

          <button 
            type="submit" 
            disabled={submitting}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 rounded-lg shadow-sm transition flex justify-center items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting ? (
              <>
                <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>Signing In...</span>
              </>
            ) : (
              <span>Sign In</span>
            )}
          </button>
        </form>
        
        <p className="text-slate-500 text-sm text-center mt-6">
          Don't have an account? <Link to="/signup" className="text-indigo-600 hover:underline font-semibold">Sign Up</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
