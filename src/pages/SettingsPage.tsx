import { SettingsPanel } from '../components/SettingsPanel';

export function SettingsPage() {
  return (
    <div className="space-y-8 pb-16">
      <div className="border-b border-[#EBE8E2] dark:border-[#2E2B27] pb-6">
        <p className="text-xs font-medium text-[#85817B] dark:text-[#A59F97]">
          Studio Preferences
        </p>
        <h1 className="text-4xl font-serif-editorial font-semibold text-[#242321] dark:text-[#F4F1EC] mt-1">
          Settings
        </h1>
      </div>

      <SettingsPanel />
    </div>
  );
}
