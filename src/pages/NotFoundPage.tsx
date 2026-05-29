import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { GraduationCap, ArrowLeft, AlertCircle } from 'lucide-react';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-tr from-gray-50 via-white to-gray-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950 flex flex-col justify-center items-center px-4 py-12 text-center text-gray-800 dark:text-gray-200 overflow-hidden">
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] bg-gradient-to-tr from-violet-600/10 to-blue-600/10 dark:from-violet-500/5 dark:to-blue-500/5 rounded-full blur-3xl -z-10 pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md bg-white/70 border border-gray-150 rounded-3xl p-8 dark:bg-gray-900/60 dark:border-gray-800/40 backdrop-blur-md shadow-xl flex flex-col items-center"
      >
        <div className="p-4 bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/30 rounded-full mb-6 text-rose-550 dark:text-rose-400">
          <AlertCircle className="w-12 h-12 stroke-[1.5]" />
        </div>

        <h1 className="text-5xl font-extrabold text-gray-900 dark:text-white font-poppins mb-2">404</h1>
        <h2 className="text-lg font-bold text-gray-800 dark:text-gray-250 mb-3 font-poppins">Page Not Found</h2>
        <p className="text-xs text-gray-500 dark:text-gray-400 mb-8 leading-relaxed max-w-xs">
          The requested page is missing or has been relocated to another address in the university hub.
        </p>

        <Link
          to="/"
          className="w-full py-2.8 px-4 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:shadow-lg hover:shadow-violet-500/25 active:scale-98 text-white text-xs font-semibold transition-all flex items-center justify-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </Link>
      </motion.div>
    </div>
  );
};
