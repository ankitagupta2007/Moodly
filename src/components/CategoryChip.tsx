interface CategoryChipProps {
  label: string;
  active: boolean;
  onClick: () => void;
}

export function CategoryChip({ label, active, onClick }: CategoryChipProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A6A0] ${
        active
          ? 'bg-[#242321] dark:bg-[#F4F1EC] text-white dark:text-[#141312]'
          : 'bg-white dark:bg-[#1D1B19] border border-[#EBE8E2] dark:border-[#2E2B27] text-[#5F5B56] dark:text-[#A59F97] hover:text-[#242321] dark:hover:text-[#F4F1EC] hover:border-[#C5A6A0]'
      }`}
    >
      {label}
    </button>
  );
}
