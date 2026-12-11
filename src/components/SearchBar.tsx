import { Search, X } from 'lucide-react';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  onSubmit?: () => void;
  className?: string;
}

export function SearchBar({
  value,
  onChange,
  placeholder = 'Search aesthetics, colors, moods...',
  onSubmit,
  className = '',
}: SearchBarProps) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit?.();
      }}
      className={`relative flex items-center ${className}`}
    >
      <Search className="w-4 h-4 text-[#85817B] dark:text-[#A59F97] absolute left-3.5 pointer-events-none" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="w-full pl-10 pr-9 py-2 rounded-xl bg-white dark:bg-[#1D1B19] border border-[#EBE8E2] dark:border-[#2E2B27] text-sm text-[#242321] dark:text-[#F4F1EC] placeholder:text-[#85817B] dark:placeholder:text-[#A59F97] focus:outline-none focus:border-[#C5A6A0] transition-colors"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="absolute right-2.5 p-1 rounded-md text-[#85817B] hover:text-[#242321] dark:hover:text-[#F4F1EC] cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </form>
  );
}
