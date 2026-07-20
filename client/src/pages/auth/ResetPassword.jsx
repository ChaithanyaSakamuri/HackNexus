import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import axiosClient from '../../api/axiosClient';
import { useAuth } from '../../context/AuthContext';

// Schema enforcing matching passwords
const resetSchema = z.object({
  password: z.string().min(6, { message: 'Password must be at least 6 characters' }),
  confirmPassword: z.string().min(1, { message: 'Please confirm your password' })
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword']
});

const ResetPassword = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { refreshUser } = useAuth();
  const [serverError, setServerError] = useState('');
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const token = searchParams.get('token');

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm({
    resolver: zodResolver(resetSchema),
    defaultValues: { password: '', confirmPassword: '' }
  });

  const onSubmit = async (data) => {
    if (!token) {
      setServerError('Reset token is missing. Please request a new password reset link.');
      return;
    }

    try {
      setServerError('');
      setSubmitting(true);
      
      const res = await axiosClient.post('/auth/reset-password', {
        token,
        password: data.password
      });

      if (res.success) {
        setSuccess(true);
        // Refresh AuthContext session state (res sets token cookie)
        await refreshUser();
        
        // Redirect to dashboard after a short success reading delay
        setTimeout(() => {
          const userRole = res.data.user.role;
          if (userRole === 'admin') {
            navigate('/admin/dashboard', { replace: true });
          } else if (userRole === 'organizer') {
            navigate('/organizer/dashboard', { replace: true });
          } else if (userRole === 'judge') {
            navigate('/judge/dashboard', { replace: true });
          } else {
            navigate('/participant/dashboard', { replace: true });
          }
        }, 2000);
      }
    } catch (err) {
      setServerError(err.message || 'Reset request failed. The link may have expired.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="bg-white p-8 rounded-xl shadow-md border border-slate-100 w-full max-w-md">
        <h2 className="text-3xl font-extrabold text-slate-800 text-center">Set New Password</h2>
        <p className="text-slate-500 text-sm text-center mt-2">
          Create a secure, strong password for your account
        </p>

        {success && (
          <div className="bg-green-50 border-l-4 border-green-500 text-green-700 p-3 mt-6 rounded text-sm font-semibold">
            Password reset successfully! Redirecting to dashboard...
          </div>
        )}

        {serverError && (
          <div className="bg-red-50 border-l-4 border-red-500 text-red-700 p-3 mt-6 rounded text-sm font-semibold">
            {serverError}
          </div>
        )}

        {!token && (
          <div className="bg-amber-50 border-l-4 border-amber-500 text-amber-700 p-3 mt-6 rounded text-sm font-semibold">
            Warning: No token detected in URL query parameter.
          </div>
        )}

        <form className="mt-6 space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <div>
            <label className="block text-slate-700 text-sm font-semibold mb-1">New Password</label>
            <input 
              type="password" 
              disabled={submitting || success}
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
            <label className="block text-slate-700 text-sm font-semibold mb-1">Confirm Password</label>
            <input 
              type="password" 
              disabled={submitting || success}
              className={`w-full border rounded-lg px-4 py-2 outline-none text-slate-800 transition ${
                errors.confirmPassword ? 'border-red-400 focus:ring-2 focus:ring-red-100' : 'border-slate-300 focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500'
              }`}
              placeholder="••••••••" 
              {...register('confirmPassword')}
            />
            {errors.confirmPassword && (
              <span className="text-red-500 text-xs mt-1 block font-medium">
                {errors.confirmPassword.message}
              </span>
            )}
          </div>

          <button 
            type="submit" 
            disabled={submitting || success}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 rounded-lg shadow-sm transition flex justify-center items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed mt-4"
          >
            {submitting ? 'Updating...' : 'Save Password'}
          </button>
        </form>

        <p className="text-slate-500 text-sm text-center mt-6">
          Back to <Link to="/login" className="text-indigo-600 hover:underline font-semibold">Sign In</Link>
        </p>
      </div>
    </div>
  );
};

export default ResetPassword;
