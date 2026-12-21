import { ChevronRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { CHARACTERS } from '../game/episodes.ts';
import type { DialogueLine } from '../game/types.ts';

interface DialogueBoxProps {
  line: DialogueLine;
  stepText?: string;
  actionLabel?: string;
  onAdvance: () => void;
  onTypeTick?: () => void;
}

export function DialogueBox({
  line,
  stepText,
  actionLabel = '다음',
  onAdvance,
  onTypeTick,
}: DialogueBoxProps) {
  const [visibleLen, setVisibleLen] = useState(0);
  const fullText = line.text;
  const isDone = visibleLen >= fullText.length;

  useEffect(() => {
    setVisibleLen(0);
  }, [line.id, fullText]);

  useEffect(() => {
    if (visibleLen >= fullText.length) return;
    const timer = window.setTimeout(() => {
      setVisibleLen((prev) => {
        const next = Math.min(fullText.length, prev + 2);
        if (next % 4 === 0 && onTypeTick) onTypeTick();
        return next;
      });
    }, 20);
    return () => window.clearTimeout(timer);
  }, [visibleLen, fullText.length, onTypeTick]);

  const handleInteract = () => {
    if (!isDone) {
      setVisibleLen(fullText.length);
      return;
    }
    onAdvance();
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        handleInteract();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const isNarrator = line.speaker === 'narrator';
  const isPlayer = line.speaker === 'player';
  const profile =
    line.speaker !== 'narrator' && line.speaker !== 'player'
      ? CHARACTERS[line.speaker]
      : null;

  const speakerLabel = profile
    ? profile.name
    : isPlayer
      ? '수사관 (나)'
      : '상황 기록';
  const accentColor = profile ? profile.accentColor : isPlayer ? '#10f48a' : '#64748b';

  return (
    <button
      type="button"
      onClick={handleInteract}
      className="w-full text-left group relative bg-[#080f1d]/94 backdrop-blur-md border border-slate-700/80 hover:border-sky-400/50 rounded-2xl px-5 sm:px-7 pt-5 pb-4 shadow-[0_18px_50px_rgba(0,0,0,0.62)] transition-colors cursor-pointer"
      data-testid="dialogue-box"
    >
      <div className="flex items-center justify-between gap-3 mb-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            className="w-2 h-2 rounded-full shrink-0"
            style={{ backgroundColor: accentColor }}
          />
          <span className="text-sm sm:text-base font-bold text-white whitespace-nowrap shrink-0">
            {speakerLabel}
          </span>
          {profile && (
            <span className="hidden sm:inline text-xs font-mono text-slate-400 whitespace-nowrap shrink-0">
              {profile.handle}
            </span>
          )}
          {line.badge && (
            <span className="text-[11px] font-semibold text-amber-300 bg-amber-950/70 border border-amber-500/40 px-2 py-0.5 rounded whitespace-nowrap shrink-0">
              {line.badge}
            </span>
          )}
        </div>
        {stepText && (
          <span className="text-xs font-mono text-slate-400 tabular-nums whitespace-nowrap shrink-0">
            {stepText}
          </span>
        )}
      </div>

      <p
        className={`text-[15px] sm:text-[17px] leading-relaxed min-h-[3.4rem] ${
          isNarrator ? 'text-slate-300' : 'text-slate-100'
        }`}
      >
        {fullText.slice(0, visibleLen)}
      </p>

      <div className="mt-2 flex items-center justify-between text-xs">
        <span className="text-slate-500">클릭 또는 Space 키로 진행</span>
        <span
          className={`inline-flex items-center gap-1 font-semibold whitespace-nowrap shrink-0 transition-opacity ${
            isDone ? 'text-[#10f48a] opacity-100' : 'text-slate-500 opacity-60'
          }`}
        >
          {isDone ? actionLabel : '...'}
          <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </span>
      </div>
    </button>
  );
}
