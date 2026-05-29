import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useToast, Toast as ToastType } from '../../contexts/ToastContext';
import { CheckCircle, XCircle, AlertCircle, Info, X } from 'lucide-react';

const icons = {
  success: <CheckCircle className="w-5 h-5 text-emerald-500" />,
  error: <XCircle className="w-5 h-5 text-rose-500" />,
  warning: <AlertCircle className="w-5 h-5 text-amber-500" />,
  info: <Info className="w-5 h-5 text-violet-500" />
};

const bgColors = {
  success: 'bg-emerald-50/90 border-emerald-200/50 dark:bg-emerald-950/40 dark:border-emerald-800/30',
  error: 'bg-rose-50/90 border-rose-200/50 dark:bg-rose-950/40 dark:border-rose-800/30',
  warning: 'bg-amber-50/90 border-amber-200/50 dark:bg-amber-950/40 dark:border-amber-800/30',
  info: 'bg-violet-50/90 border-violet-200/50 dark:bg-violet-950/40 dark:border-violet-800/30'
};

const textColors = {
  success: 'text-emerald-800 dark:text-emerald-200',
  error: 'text-rose-800 dark:text-rose-200',
  warning: 'text-amber-800 dark:text-amber-200',
  info: 'text-violet-800 dark:text-violet-200'
};

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useToast();

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 max-w-md w-full pointer-events-none">
      <AnimatePresence>
        {toasts.map(toast => (
          <ToastCard key={toast.id} toast={toast} onClose={removeToast} />
        ))}
      </AnimatePresence>
    </div>
  );
};

interface ToastCardProps {
  toast: ToastType;
  onClose: (id: string) => void;
}

const ToastCard: React.FC<ToastCardProps> = ({ toast, onClose }) => {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 50, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.85, transition: { duration: 0.2 } }}
      className={`pointer-events-auto flex items-start gap-3 p-4 rounded-xl border backdrop-blur-md shadow-lg ${bgColors[toast.type]}`}
    >
      <div className="flex-shrink-0 mt-0.5">{icons[toast.type]}</div>
      <div className="flex-grow">
        <p className={`text-sm font-medium leading-5 ${textColors[toast.type]}`}>{toast.message}</p>
      </div>
      <button
        onClick={() => onClose(toast.id)}
        className="flex-shrink-0 text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-350 transition-colors"
      >
        <X className="w-4 h-4" />
      </button>
    </motion.div>
  );
};
