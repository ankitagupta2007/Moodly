import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useToast } from '../context/ToastContext';

export function ToastNotification() {
  const { toasts, dismissToast } = useToast();

  return (
    <div
      aria-live="polite"
      className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-2 md:px-0"
    >
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            className="pointer-events-auto flex items-start gap-3 rounded-xl bg-white dark:bg-[#1D1B19] border border-[#EBE8E2] dark:border-[#2E2B27] shadow-lg px-4 py-3 text-left"
          >
            <span className="mt-0.5 shrink-0">
              {toast.type === 'success' && (
                <CheckCircle2 className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
              )}
              {toast.type === 'error' && (
                <AlertCircle className="w-4 h-4 text-rose-700 dark:text-rose-400" />
              )}
              {toast.type === 'info' && (
                <Info className="w-4 h-4 text-[#85817B] dark:text-[#A59F97]" />
              )}
            </span>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-[#242321] dark:text-[#F4F1EC] truncate">
                {toast.title}
              </p>
              {toast.description && (
                <p className="text-xs text-[#85817B] dark:text-[#A59F97] mt-0.5 line-clamp-2">
                  {toast.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="p-1 text-[#85817B] hover:text-[#242321] dark:hover:text-[#F4F1EC] rounded-md cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
