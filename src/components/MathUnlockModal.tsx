import { CheckCircle2, Delete, Lock, RefreshCw, ShieldAlert, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  MAX_MATH_MISTAKES,
  generateMathPuzzle,
  verifyMathAnswer,
  type LockGateType,
  type MathQuestion,
} from '../game/mathPuzzle.ts';
import { playSfx } from '../game/sound.ts';
import type { EpisodeMode } from '../game/types.ts';

interface MathUnlockModalProps {
  ownerName: string;
  gateType: LockGateType;
  mode: EpisodeMode;
  muted: boolean;
  onSuccess: () => void;
  onCancel: () => void;
  onMistakePenalty?: () => void;
}

export function MathUnlockModal({
  ownerName,
  gateType,
  mode,
  muted,
  onSuccess,
  onCancel,
  onMistakePenalty,
}: MathUnlockModalProps) {
  const [questions, setQuestions] = useState<MathQuestion[]>(() => generateMathPuzzle(mode));
  const [currentIdx, setCurrentIdx] = useState(0);
  const [input, setInput] = useState('');
  const [mistakes, setMistakes] = useState(0);
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'wrong' | 'reset'>('idle');
  const [completed, setCompleted] = useState(false);

  const currentQuestion = questions[currentIdx] ?? questions[0];

  const handleResetSet = () => {
    setQuestions(generateMathPuzzle(mode));
    setCurrentIdx(0);
    setInput('');
    setMistakes(0);
    setFeedback('reset');
    window.setTimeout(() => setFeedback('idle'), 900);
  };

  const handleSubmit = () => {
    if (completed || !input.trim()) return;
    if (verifyMathAnswer(currentQuestion, input)) {
      if (currentIdx + 1 >= questions.length) {
        playSfx('unlock', muted);
        setCompleted(true);
        setFeedback('correct');
        window.setTimeout(() => onSuccess(), 480);
      } else {
        playSfx('pin', muted);
        setFeedback('correct');
        setInput('');
        window.setTimeout(() => {
          setCurrentIdx((idx) => idx + 1);
          setFeedback('idle');
        }, 260);
      }
    } else {
      playSfx('objectionFail', muted);
      onMistakePenalty?.();
      const nextMistakes = mistakes + 1;
      setInput('');
      if (nextMistakes >= MAX_MATH_MISTAKES) {
        handleResetSet();
      } else {
        setMistakes(nextMistakes);
        setFeedback('wrong');
        window.setTimeout(() => setFeedback('idle'), 650);
      }
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (completed) return;
      const inInput =
        e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement;
      if (e.key === 'Escape') {
        e.preventDefault();
        onCancel();
        return;
      }
      if (e.key === 'Enter') {
        e.preventDefault();
        handleSubmit();
        return;
      }
      if (inInput) return;
      if (e.key >= '0' && e.key <= '9') {
        e.preventDefault();
        setInput((prev) => (prev.length < 5 ? prev + e.key : prev));
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        setInput((prev) => prev.slice(0, -1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const gateTitle = gateType === 'browser' ? '브라우저 방문 기록 복호화' : '최근 삭제된 항목 복구';
  const gateDesc =
    gateType === 'browser'
      ? `${ownerName}의 암호화된 브라우저 캐시를 열려면 사칙연산 ${questions.length}문제를 통과하세요.`
      : `${ownerName}의 휴지통 백업 영역을 복구하려면 사칙연산 ${questions.length}문제를 통과하세요.`;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/84 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onCancel}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="math-unlock-title"
        className="max-w-md w-full rounded-2xl bg-[#081120] border border-slate-700 shadow-[0_28px_80px_rgba(0,0,0,0.78)] overflow-hidden animate-panel-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-800 flex items-start justify-between gap-3 bg-[#0b1629]">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-mono text-amber-300">
              <Lock className="w-3.5 h-3.5" />
              <span>FORENSIC DECRYPTION · {mode === 'CHALLENGE' ? 'HARD' : 'NORMAL'}</span>
            </div>
            <h2 id="math-unlock-title" className="text-base font-bold text-white">
              {gateTitle}
            </h2>
            <p className="text-xs text-slate-400 leading-relaxed">{gateDesc}</p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white cursor-pointer shrink-0"
            aria-label="복호화 닫기"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4">
          {/* Progress Pips */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {questions.map((q, idx) => {
                const done = completed || idx < currentIdx;
                const active = !completed && idx === currentIdx;
                return (
                  <div
                    key={q.id}
                    className={`h-2 rounded-full transition-all ${
                      done
                        ? 'w-8 bg-[#10f48a]'
                        : active
                          ? 'w-8 bg-sky-400'
                          : 'w-5 bg-slate-800 border border-slate-700'
                    }`}
                  />
                );
              })}
            </div>
            <span className="text-xs font-mono text-slate-400 tabular-nums">
              {completed ? `${questions.length}/${questions.length}` : `문제 ${currentIdx + 1}/${questions.length}`}
            </span>
          </div>

          {/* Equation Display */}
          <div
            data-testid="math-equation"
            className={`rounded-2xl border px-5 py-6 text-center transition-all ${
              feedback === 'correct'
                ? 'bg-[#081f16] border-[#10f48a]'
                : feedback === 'wrong' || feedback === 'reset'
                  ? 'bg-[#2a0c14] border-rose-500 animate-stage-shake'
                  : 'bg-[#050a14] border-slate-700/80'
            }`}
          >
            {completed ? (
              <div className="flex flex-col items-center gap-2 text-[#10f48a]">
                <CheckCircle2 className="w-8 h-8" />
                <div className="text-sm font-bold">복호화 완료! 기록을 불러오는 중…</div>
              </div>
            ) : (
              <>
                <div className="text-[11px] font-mono text-slate-500 mb-2">
                  다음 수식의 정답을 입력하세요
                </div>
                <div className="text-3xl sm:text-4xl font-mono font-extrabold tracking-tight text-white tabular-nums">
                  {currentQuestion.expression} ={' '}
                  <span className={input ? 'text-[#10f48a]' : 'text-slate-600'}>
                    {input || '?'}
                  </span>
                </div>
              </>
            )}
          </div>

          {/* Status row */}
          <div className="flex items-center justify-between text-xs min-h-[18px]">
            {feedback === 'wrong' ? (
              <span className="inline-flex items-center gap-1 text-rose-400 font-semibold">
                <ShieldAlert className="w-3.5 h-3.5" />
                오답입니다 ({mistakes}/{MAX_MATH_MISTAKES})
                {mode === 'CHALLENGE' ? ' · 시간 -10초' : ''}
              </span>
            ) : feedback === 'reset' ? (
              <span className="inline-flex items-center gap-1 text-amber-300 font-semibold">
                <RefreshCw className="w-3.5 h-3.5" />
                3회 오류로 보안 문제가 새로 갱신되었습니다
              </span>
            ) : (
              <span className="text-slate-500 font-mono">
                오류 허용: {MAX_MATH_MISTAKES - mistakes}회 남음
                {mode === 'CHALLENGE' ? ' · 오답 시 -10초' : ''}
              </span>
            )}

            <button
              type="button"
              onClick={handleResetSet}
              className="text-[11px] font-mono text-sky-400 hover:text-sky-300 cursor-pointer"
            >
              새 문제
            </button>
          </div>

          {/* Accessible input + numeric keypad */}
          <div className="flex items-center gap-2">
            <label htmlFor="math-answer-input" className="sr-only">
              정답 입력
            </label>
            <input
              id="math-answer-input"
              data-testid="math-answer-input"
              type="text"
              inputMode="numeric"
              value={input}
              disabled={completed}
              onChange={(e) => {
                const digits = e.target.value.replace(/[^\d]/g, '').slice(0, 5);
                setInput(digits);
              }}
              placeholder="키보드 또는 아래 버튼 입력"
              className="flex-1 h-11 rounded-xl bg-[#050a14] border border-slate-700 focus:border-[#10f48a] focus:outline-none px-3.5 font-mono text-base text-white tabular-nums"
            />
            <button
              type="button"
              data-testid="math-submit-btn"
              disabled={completed || !input.trim()}
              onClick={handleSubmit}
              className="h-11 px-5 rounded-xl bg-[#10f48a] hover:bg-[#38ff9f] disabled:opacity-40 text-[#05100b] text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
            >
              확인
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '←'].map((key) => (
              <button
                key={key}
                type="button"
                disabled={completed}
                onClick={() => {
                  if (key === 'C') {
                    setInput('');
                  } else if (key === '←') {
                    setInput((prev) => prev.slice(0, -1));
                  } else {
                    setInput((prev) => (prev.length < 5 ? prev + key : prev));
                  }
                }}
                className="h-11 rounded-xl bg-slate-800/85 hover:bg-slate-700 border border-slate-700 text-base font-mono font-bold text-white flex items-center justify-center cursor-pointer disabled:opacity-40"
              >
                {key === '←' ? <Delete className="w-4 h-4" /> : key}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
