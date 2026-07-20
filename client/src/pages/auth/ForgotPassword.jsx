import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link } from 'react-router-dom';
import axiosClient from '../../api/axiosClient';

const schema = z.object({
  email: z.string()
    .min(1, { message: 'Email address is required' })
    .email({ message: 'Please enter a valid email address' })
    .trim()
});

const ForgotPassword = () => {
  const [successMsg, setSuccessMsg] = useState('');
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { email: '' }
  });

  const onSubmit = async (data) => {
    try {
      setServerError('');
      setSuccessMsg('');
      setSubmitting(true);
      
      const res = await axiosClient.post('/auth/forgot-password', { email: data.email });
      if (res.success) {
        setSuccessMsg(res.message || 'If a matching user account exists, a reset link will be sent to your email.');
        reset();
      }
    } catch (err) {
      setServerError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="bg-white p-8 rounded-xl shadow-md border border-slate-100 w-full max-w-md">
        <h2 className="text-3xl font-extrabold text-slate-800 text-center">Reset Password</h2>
        <p className="text-slate-500 text-sm text-center mt-2 font-medium">
          Enter your email to receive a recovery link
        </p>

        {successMsg && (
          <div className="bg-green-50 border-l-4 border-green-500 text-green-700 p-3 mt-6 rounded text-sm font-semibold">
            {successMsg}
          </div>
        )}

        {serverError && (
          <div className="bg-red-50 border-l-4 border-red-500 text-red-700 p-3 mt-6 rounded text-sm font-semibold">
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

          <button 
            type="submit" 
            disabled={submitting}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 rounded-lg shadow-sm transition flex justify-center items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting ? 'Generating link...' : 'Send Recovery Link'}
          </button>
        </form>

        <p className="text-slate-500 text-sm text-center mt-6">
          Back to <Link to="/login" className="text-indigo-600 hover:underline font-semibold">Sign In</Link>
        </p>
      </div>
    </div>
  );
};

export default ForgotPassword;
