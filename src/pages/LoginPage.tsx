import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { motion } from 'framer-motion';
import { Mail, Lock, Eye, EyeOff, Loader, GraduationCap } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { signIn } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      setError('Email is required');
      return;
    }

    setLoading(true);
    setError(null);
    
    try {
      const res = await signIn(email, password);
      if (res.success) {
        showToast('Successfully signed in!', 'success');
        navigate('/feed');
      } else {
        setError(res.error || 'Invalid credentials');
      }
    } catch (err: any) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-tr from-gray-50 via-white to-gray-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950 px-4 py-12">
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[380px] h-[380px] bg-gradient-to-tr from-violet-600/10 to-blue-600/10 dark:from-violet-500/5 dark:to-blue-500/5 rounded-full blur-3xl -z-10 pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md bg-white/70 border border-gray-150 rounded-3xl p-8 dark:bg-gray-900/60 dark:border-gray-800/40 backdrop-blur-md shadow-xl"
      >
        {/* Brand Head */}
        <div className="flex flex-col items-center text-center mb-8">
          <Link to="/" className="w-11 h-11 rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center text-white font-bold shadow-md shadow-violet-500/25 mb-4">
            <GraduationCap className="w-6 h-6 stroke-[1.8]" />
          </Link>
          <h2 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent font-poppins mb-1.5">
            Welcome Back
          </h2>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Sign in to access your university portal
          </p>
        </div>

        {/* Form Error Banner */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-5 p-3.5 rounded-xl bg-rose-50 border border-rose-150 text-rose-700 dark:bg-rose-950/20 dark:border-rose-900/30 dark:text-rose-400 text-xs font-medium"
          >
            {error}
          </motion.div>
        )}

        {/* Login Inputs */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4.5">
          <div>
            <label className="block text-xs font-semibold text-gray-500 dark:text-gray-450 mb-1.5 uppercase tracking-wider">
              University Email
            </label>
            <div className="relative">
              <input
                type="email"
                placeholder="you@student.edu or @college.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 bg-gray-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 dark:bg-gray-950/40 dark:border-gray-800 dark:text-gray-200 transition-all text-sm font-inter"
                disabled={loading}
              />
              <Mail className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-gray-400" />
            </div>
            <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-1">
              For demo, use seeded user emails (e.g., rahul.verma@student.edu)
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-500 dark:text-gray-450 mb-1.5 uppercase tracking-wider">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-gray-200 bg-gray-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 dark:bg-gray-950/40 dark:border-gray-800 dark:text-gray-200 transition-all text-sm font-inter"
                disabled={loading}
              />
              <Lock className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-gray-400" />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
                disabled={loading}
              >
                {showPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2.5 py-3 px-4 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:shadow-lg hover:shadow-violet-500/25 active:scale-98 text-white text-sm font-semibold transition-all flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader className="w-4.5 h-4.5 animate-spin" />
                <span>Signing In...</span>
              </>
            ) : (
              <span>Sign In</span>
            )}
          </button>
        </form>

        {/* Footer Redirects */}
        <p className="text-center text-xs text-gray-500 dark:text-gray-400 mt-6 leading-relaxed">
          Don't have an account?{' '}
          <Link
            to="/signup"
            className="font-semibold text-violet-650 hover:text-violet-750 dark:text-violet-400 dark:hover:text-violet-300 transition-colors"
          >
            Create an account
          </Link>
        </p>
      </motion.div>
    </div>
  );
};
