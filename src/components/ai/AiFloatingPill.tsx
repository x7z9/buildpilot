import React from 'react';
import { Sparkles, Bot, Lock, Sliders } from 'lucide-react';
import { modelRouter } from '../../ai/modelRouter';

interface AiFloatingPillProps {
  onClick: () => void;
  onOpenHub: () => void;
  isOpen: boolean;
}

export const AiFloatingPill: React.FC<AiFloatingPillProps> = ({
  onClick,
  onOpenHub,
  isOpen
}) => {
  if (isOpen) return null;

  const privacyMode = modelRouter.getPrivacyMode();

  return (
    <div className="fixed bottom-5 right-5 z-40 flex items-center gap-1.5 animate-in fade-in zoom-in-95 duration-200">
      <button
        onClick={onClick}
        className="flex items-center gap-2 px-3.5 py-2.5 bg-stone-900 hover:bg-stone-800 text-white rounded-2xl shadow-xl border border-stone-700/80 transition-all hover:scale-105 group active:scale-95"
      >
        <div className="w-5 h-5 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center">
          <Sparkles className="w-3.5 h-3.5 animate-pulse text-amber-400" />
        </div>
        <span className="font-bold text-xs tracking-tight">AI Copilot</span>
        {privacyMode === 'LOCAL_ONLY' && (
          <span className="flex items-center gap-0.5 text-[9px] font-mono px-1.5 py-0.2 bg-emerald-950 text-emerald-300 rounded border border-emerald-700">
            <Lock className="w-2.5 h-2.5" /> LOCAL
          </span>
        )}
      </button>

      <button
        onClick={onOpenHub}
        className="p-2.5 bg-white hover:bg-stone-100 text-stone-700 rounded-2xl shadow-xl border border-stone-200 transition-all hover:scale-105 active:scale-95"
        title="AI Providers & Settings Hub"
      >
        <Sliders className="w-4 h-4 text-stone-600" />
      </button>
    </div>
  );
};
