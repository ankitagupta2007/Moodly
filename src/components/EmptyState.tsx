import React from 'react';

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="rounded-2xl border border-[#EBE8E2] dark:border-[#2E2B27] bg-white dark:bg-[#1D1B19] px-6 py-14 text-center max-w-xl mx-auto my-6">
      <div className="w-12 h-12 rounded-xl bg-[#FAF9F6] dark:bg-[#262320] border border-[#EBE8E2] dark:border-[#2E2B27] flex items-center justify-center mx-auto mb-4 text-[#85817B] dark:text-[#A59F97]">
        {icon}
      </div>
      <h3 className="text-2xl font-serif-editorial font-semibold text-[#242321] dark:text-[#F4F1EC] mb-2">
        {title}
      </h3>
      <p className="text-sm text-[#85817B] dark:text-[#A59F97] leading-relaxed mb-6 max-w-md mx-auto">
        {description}
      </p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="px-5 py-2.5 rounded-xl bg-[#242321] dark:bg-[#F4F1EC] text-white dark:text-[#141312] text-sm font-medium hover:opacity-90 transition-opacity cursor-pointer"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
