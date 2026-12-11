import { AIChatPanel } from '../components/AIChatPanel';
import type { MoodBoard } from '../types/moodly';

interface MusePageProps {
  onSearchKeyword: (kw: string) => void;
  onBoardCreated: (board: MoodBoard) => void;
}

export function MusePage({ onSearchKeyword, onBoardCreated }: MusePageProps) {
  return (
    <div className="space-y-8 pb-16">
      <div className="border-b border-[#EBE8E2] dark:border-[#2E2B27] pb-6">
        <p className="text-xs font-medium text-[#85817B] dark:text-[#A59F97]">
          AI Creative Direction
        </p>
        <h1 className="text-4xl font-serif-editorial font-semibold text-[#242321] dark:text-[#F4F1EC] mt-1">
          Muse Inspiration Assistant
        </h1>
      </div>

      <AIChatPanel
        onSearchKeyword={onSearchKeyword}
        onBoardCreated={onBoardCreated}
      />
    </div>
  );
}
