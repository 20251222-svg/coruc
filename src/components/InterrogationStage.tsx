import {
  ChevronLeft,
  ChevronRight,
  Gavel,
  MessageSquareWarning,
  Pin,
  Smartphone,
  Target,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { CHARACTERS, STUDIO_BG_URL } from '../game/episodes.ts';
import { checkContradiction, checkCulpritAccusation } from '../game/rules.ts';
import { playSfx } from '../game/sound.ts';
import type {
  CharacterId,
  DialogueLine,
  EpisodeData,
  InterrogationStatement,
  PinnedClue,
} from '../game/types.ts';
import { CharacterStage } from './CharacterStage.tsx';
import { DialogueBox } from './DialogueBox.tsx';

interface InterrogationStageProps {
  episode: EpisodeData;
  culpritConfirmed: boolean;
  phaseIndex: number;
  statementIndex: number;
  unlockedStatementIds: string[];
  pinnedClues: PinnedClue[];
  muted: boolean;
  onConfirmCulprit: (suspectId: CharacterId) => void;
  onWrongAccusation: (suspectId: CharacterId) => void;
  onChangeStatementIndex: (idx: number) => void;
  onMarkPressed: (stmtId: string, unlocksId?: string) => void;
  onContradictionSuccess: (isLastPhase: boolean) => void;
  onContradictionFail: () => void;
  onReturnToPhones: () => void;
}

export function InterrogationStage({
  episode,
  culpritConfirmed,
  phaseIndex,
  statementIndex,
  unlockedStatementIds,
  pinnedClues,
  muted,
  onConfirmCulprit,
  onWrongAccusation,
  onChangeStatementIndex,
  onMarkPressed,
  onContradictionSuccess,
  onContradictionFail,
  onReturnToPhones,
}: InterrogationStageProps) {
  const phase = episode.interrogations[phaseIndex] ?? episode.interrogations[0];
  const visibleStatements: InterrogationStatement[] = phase.statements.filter(
    (s) => !s.hiddenByDefault || unlockedStatementIds.includes(s.id),
  );
  const safeIndex = Math.min(statementIndex, Math.max(0, visibleStatements.length - 1));
  const currentStmt = visibleStatements[safeIndex] ?? phase.statements[0];

  const [evidenceTrayOpen, setEvidenceTrayOpen] = useState(false);
  const [reactionQueue, setReactionQueue] = useState<DialogueLine[]>([]);
  const [reactionMode, setReactionMode] = useState<'none' | 'press' | 'wrong' | 'success'>('none');
  const [flashText, setFlashText] = useState<string | null>(null);
  const [shakeKey, setShakeKey] = useState(0);
  const [selectedSuspectId, setSelectedSuspectId] = useState<CharacterId>(episode.suspectIds[0]);
  const [accuseFeedback, setAccuseFeedback] = useState<{
    suspectId: CharacterId;
    line: DialogueLine;
  } | null>(null);

  useEffect(() => {
    setEvidenceTrayOpen(false);
    setReactionQueue([]);
    setReactionMode('none');
    setAccuseFeedback(null);
  }, [phaseIndex, episode.id]);

  const handleAccuseSubmit = (suspectId: CharacterId) => {
    if (checkCulpritAccusation(episode.culpritId, suspectId)) {
      playSfx('objectionSuccess', muted);
      setFlashText('지목 적중!');
      setShakeKey((k) => k + 1);
      window.setTimeout(() => setFlashText(null), 1100);
      setAccuseFeedback(null);
      onConfirmCulprit(suspectId);
    } else {
      playSfx('objectionFail', muted);
      setFlashText('오판…');
      setShakeKey((k) => k + 1);
      window.setTimeout(() => setFlashText(null), 900);
      const reaction: DialogueLine = episode.wrongAccusationReactions?.[suspectId] ?? {
        id: `wrong_acc_${suspectId}`,
        speaker: suspectId,
        expression: 'flustered',
        text: '잠깐, 날 범인으로 몰기 전에 타임라인이랑 IP 로그부터 다시 확인해 줘!',
      };
      setAccuseFeedback({ suspectId, line: reaction });
      onWrongAccusation(suspectId);
    }
  };

  if (!culpritConfirmed) {
    return (
      <div className="relative flex-1 flex flex-col justify-between overflow-hidden min-h-[calc(100vh-56px)]">
        <img
          src={STUDIO_BG_URL}
          alt=""
          className="absolute inset-0 w-full h-full object-cover opacity-32 pointer-events-none"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#050911]/90 via-[#070f1d]/86 to-[#050911]/96 pointer-events-none" />

        {flashText && (
          <div className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center bg-black/25">
            <div
              className={`px-9 py-4 rounded-2xl border-2 text-3xl sm:text-5xl font-black tracking-tight shadow-2xl animate-objection-pop ${
                flashText.includes('적중')
                  ? 'bg-[#081f16]/95 border-[#10f48a] text-[#10f48a]'
                  : 'bg-[#2a0c14]/95 border-rose-500 text-rose-300'
              }`}
            >
              {flashText}
            </div>
          </div>
        )}

        <div className="relative z-10 max-w-5xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 flex-1 flex flex-col justify-center gap-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-mono text-rose-300">
                <Target className="w-3.5 h-3.5" />
                <span>STEP 01 · 진범 지목</span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                누구를 심문대로 부르시겠습니까?
              </h2>
              <p className="text-xs sm:text-sm text-slate-400">
                세 사람의 스마트폰 흔적을 교차 검증해 진짜 범인을 지목하세요. 오판 시 신뢰도가 1칸 차감됩니다.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                playSfx('click', muted);
                onReturnToPhones();
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-sky-300 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>폰 다시 보기 ({pinnedClues.length}핀)</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {episode.suspectIds.map((sid) => {
              const ch = CHARACTERS[sid];
              const selected = selectedSuspectId === sid;
              const pinCount = pinnedClues.filter((c) => c.ownerId === sid).length;
              return (
                <button
                  key={sid}
                  type="button"
                  data-testid={`accuse-card-${sid}`}
                  onClick={() => {
                    playSfx('click', muted);
                    setSelectedSuspectId(sid);
                  }}
                  className={`group rounded-2xl border p-4 text-left transition-all cursor-pointer flex flex-col gap-3 ${
                    selected
                      ? 'bg-[#0e1d35] border-[#10f48a] shadow-[0_0_26px_rgba(16,244,138,0.16)]'
                      : 'bg-[#091221]/92 border-slate-800 hover:border-slate-600'
                  }`}
                >
                  <div className="relative rounded-xl overflow-hidden bg-[#0b1322] border border-slate-800">
                    <img
                      src={ch.portraitUrl}
                      alt={ch.name}
                      className="w-full h-48 object-cover object-top group-hover:scale-[1.02] transition-transform"
                    />
                    <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-black/75 text-[11px] font-mono text-slate-200">
                      {ch.age}세 · {ch.gender}
                    </div>
                    {pinCount > 0 && (
                      <div className="absolute top-2 right-2 px-2 py-0.5 rounded bg-[#081f16]/90 border border-[#10f48a]/50 text-[11px] font-mono text-[#10f48a] tabular-nums">
                        {pinCount}핀
                      </div>
                    )}
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-base font-bold text-white">{ch.name}</span>
                      <span className="text-[11px] font-mono text-slate-400">{ch.handle}</span>
                    </div>
                    <p className="text-xs text-slate-400">{ch.role}</p>
                  </div>
                </button>
              );
            })}
          </div>

          {accuseFeedback && (
            <div className="rounded-xl bg-[#1f0d16]/90 border border-rose-500/60 px-4 py-3.5 flex items-start gap-3 animate-panel-in">
              <img
                src={CHARACTERS[accuseFeedback.suspectId].portraitUrl}
                alt={CHARACTERS[accuseFeedback.suspectId].name}
                className="w-11 h-12 rounded-lg object-cover object-top border border-rose-400/40 shrink-0"
              />
              <div className="space-y-0.5">
                <div className="text-xs font-mono text-rose-300 font-bold">
                  {CHARACTERS[accuseFeedback.suspectId].name} · 오판 반발
                </div>
                <p className="text-sm text-slate-100 leading-relaxed">
                  &ldquo;{accuseFeedback.line.text}&rdquo;
                </p>
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800/80">
            <span className="text-xs text-slate-400">
              선택한 용의자: <strong className="text-white">{CHARACTERS[selectedSuspectId].name}</strong>
              {' '}· 현재 수집 단서 <strong className="text-[#10f48a]">{pinnedClues.length}건</strong>
            </span>
            <button
              type="button"
              data-testid="confirm-accuse-btn"
              onClick={() => handleAccuseSubmit(selectedSuspectId)}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-rose-500 hover:bg-rose-400 text-white font-bold text-sm shadow-[0_0_24px_rgba(244,63,94,0.28)] transition-all cursor-pointer whitespace-nowrap shrink-0"
            >
              <Gavel className="w-4 h-4" />
              <span>{CHARACTERS[selectedSuspectId].name} 지목하고 심문 시작</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const activeReaction = reactionQueue[0] ?? null;

  const displayCharacterId =
    activeReaction && activeReaction.speaker !== 'narrator' && activeReaction.speaker !== 'player'
      ? activeReaction.speaker
      : phase.targetId;

  const displayExpression = activeReaction?.expression ?? currentStmt.expression;

  const handlePress = () => {
    playSfx('press', muted);
    onMarkPressed(currentStmt.id, currentStmt.unlocksStatementId);
    setReactionMode('press');
    setReactionQueue([...currentStmt.pressLines]);
    setShakeKey((k) => k + 1);
  };

  const handlePresentClue = (clue: PinnedClue) => {
    setEvidenceTrayOpen(false);
    const matched = checkContradiction(currentStmt.contradictionClueIds, clue.clueId);

    if (matched) {
      playSfx('objectionSuccess', muted);
      setFlashText('반박 성공!');
      setShakeKey((k) => k + 1);
      window.setTimeout(() => setFlashText(null), 1250);
      setReactionMode('success');
      setReactionQueue(
        currentStmt.successLines && currentStmt.successLines.length > 0
          ? [...currentStmt.successLines]
          : [
              {
                id: `${currentStmt.id}_ok_fallback`,
                speaker: phase.targetId,
                expression: 'confess',
                text: '으악…! 그 증거까지 들고 올 줄은 몰랐어!',
              },
            ],
      );
    } else {
      playSfx('objectionFail', muted);
      setFlashText('불일치…');
      setShakeKey((k) => k + 1);
      window.setTimeout(() => setFlashText(null), 900);
      onContradictionFail();
      setReactionMode('wrong');
      setReactionQueue([phase.wrongReaction]);
    }
  };

  const handleAdvanceReaction = () => {
    const rest = reactionQueue.slice(1);
    if (rest.length > 0) {
      setReactionQueue(rest);
      return;
    }
    const mode = reactionMode;
    setReactionQueue([]);
    setReactionMode('none');
    if (mode === 'success') {
      const isLast = phaseIndex >= episode.interrogations.length - 1;
      onContradictionSuccess(isLast);
    }
  };

  const target = CHARACTERS[phase.targetId];

  return (
    <div className="relative flex-1 flex flex-col justify-between overflow-hidden min-h-[calc(100vh-56px)]">
      <img
        src={STUDIO_BG_URL}
        alt=""
        className="absolute inset-0 w-full h-full object-cover opacity-38 pointer-events-none"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#050911]/88 via-[#070f1d]/70 to-[#050911]/95 pointer-events-none" />

      {/* Dramatic Objection Flash Overlay */}
      {flashText && (
        <div className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center bg-black/25">
          <div
            className={`px-9 py-4 rounded-2xl border-2 text-3xl sm:text-5xl font-black tracking-tight shadow-2xl animate-objection-pop ${
              flashText.includes('성공')
                ? 'bg-[#081f16]/95 border-[#10f48a] text-[#10f48a] shadow-[0_0_55px_rgba(16,244,138,0.45)]'
                : 'bg-[#2a0c14]/95 border-rose-500 text-rose-300 shadow-[0_0_45px_rgba(244,63,94,0.45)]'
            }`}
          >
            {flashText}
          </div>
        </div>
      )}

      {/* Phase header strip */}
      <div className="relative z-10 max-w-5xl w-full mx-auto px-4 sm:px-6 pt-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xs font-mono text-amber-300">
            {phase.title} ({phaseIndex + 1}/{episode.interrogations.length})
          </div>
          <p className="text-xs sm:text-sm text-slate-300 mt-0.5">{phase.prompt}</p>
        </div>

        <button
          type="button"
          onClick={() => {
            playSfx('click', muted);
            onReturnToPhones();
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900/85 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-sky-300 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Smartphone className="w-3.5 h-3.5" />
          <span>폰 다시 보기 ({pinnedClues.length}핀)</span>
        </button>
      </div>

      {/* Live Human Portrait Stage */}
      <div className="relative z-10 flex-1 flex items-end justify-center pt-3 pb-2 min-h-[300px] sm:min-h-[360px]">
        <CharacterStage
          mode="solo"
          soloCharacterId={displayCharacterId}
          expression={displayExpression}
          shakeKey={shakeKey}
        />
      </div>

      {/* Bottom dialogue & interrogation controls */}
      <div className="relative z-20 max-w-4xl w-full mx-auto px-4 sm:px-6 pb-5 space-y-3">
        {activeReaction ? (
          <DialogueBox
            line={activeReaction}
            actionLabel={reactionMode === 'success' && reactionQueue.length === 1 ? '계속' : '다음'}
            onAdvance={handleAdvanceReaction}
            onTypeTick={() => playSfx('typeTick', muted)}
          />
        ) : (
          <div className="rounded-2xl bg-[#080f1d]/94 backdrop-blur-md border border-slate-700/80 px-5 sm:px-7 py-5 shadow-[0_18px_50px_rgba(0,0,0,0.65)] space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: target.accentColor }}
                />
                <span className="text-sm sm:text-base font-bold text-white">{target.name}</span>
                <span className="text-xs font-mono text-slate-400">증언 중</span>
              </div>

              <div className="flex items-center gap-1.5">
                {visibleStatements.map((st, idx) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => onChangeStatementIndex(idx)}
                    className={`w-6 h-1.5 rounded-full transition-colors cursor-pointer ${
                      idx === safeIndex ? 'bg-[#10f48a]' : 'bg-slate-700 hover:bg-slate-500'
                    }`}
                    aria-label={`증언 ${idx + 1}`}
                  />
                ))}
                <span className="ml-2 text-xs font-mono text-slate-400 tabular-nums">
                  {safeIndex + 1}/{visibleStatements.length}
                </span>
              </div>
            </div>

            <p className="text-[15px] sm:text-[18px] leading-relaxed text-slate-100 font-medium min-h-[3.2rem]">
              &ldquo;{currentStmt.text}&rdquo;
            </p>

            <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={safeIndex <= 0}
                  onClick={() => onChangeStatementIndex(Math.max(0, safeIndex - 1))}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 disabled:opacity-35 border border-slate-700 text-xs font-semibold text-slate-200 cursor-pointer disabled:cursor-not-allowed whitespace-nowrap shrink-0"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>이전</span>
                </button>
                <button
                  type="button"
                  disabled={safeIndex >= visibleStatements.length - 1}
                  onClick={() =>
                    onChangeStatementIndex(Math.min(visibleStatements.length - 1, safeIndex + 1))
                  }
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 disabled:opacity-35 border border-slate-700 text-xs font-semibold text-slate-200 cursor-pointer disabled:cursor-not-allowed whitespace-nowrap shrink-0"
                >
                  <span>다음</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  data-testid="press-btn"
                  onClick={handlePress}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/60 text-amber-200 text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <MessageSquareWarning className="w-4 h-4" />
                  <span>추궁하기</span>
                </button>
                <button
                  type="button"
                  data-testid="present-evidence-btn"
                  onClick={() => {
                    playSfx('click', muted);
                    setEvidenceTrayOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#10f48a] hover:bg-[#38ff9f] text-[#05100b] text-xs sm:text-sm font-bold shadow-[0_0_20px_rgba(16,244,138,0.2)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Gavel className="w-4 h-4" />
                  <span>증거 제시</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Pinned Evidence Picker Modal */}
      {evidenceTrayOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setEvidenceTrayOpen(false)}
        >
          <div
            className="max-w-xl w-full rounded-2xl bg-[#0a1322] border border-slate-700 overflow-hidden shadow-2xl animate-panel-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Pin className="w-4 h-4 text-[#10f48a]" />
                  <span>제시할 단서 선택</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5 truncate max-w-[380px]">
                  증언: &ldquo;{currentStmt.text}&rdquo;
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEvidenceTrayOpen(false)}
                className="p-1.5 text-slate-400 hover:text-white cursor-pointer"
                aria-label="닫기"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 sm:p-5 max-h-[60vh] overflow-y-auto space-y-2.5">
              {pinnedClues.length === 0 ? (
                <div className="py-10 text-center space-y-3">
                  <p className="text-sm text-slate-300">
                    아직 핀으로 꽂아둔 단서가 없습니다!
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setEvidenceTrayOpen(false);
                      onReturnToPhones();
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-500/20 border border-sky-400/50 text-sky-200 text-xs font-bold cursor-pointer"
                  >
                    <Smartphone className="w-4 h-4" />
                    <span>용의자 폰 보러 가기</span>
                  </button>
                </div>
              ) : (
                pinnedClues.map((clue) => (
                  <button
                    key={clue.clueId}
                    type="button"
                    onClick={() => handlePresentClue(clue)}
                    className="w-full text-left rounded-xl bg-[#0e1b30] hover:bg-[#132542] border border-slate-700 hover:border-[#10f48a] p-3.5 transition-all cursor-pointer"
                  >
                    <div className="flex items-center justify-between text-[11px] font-mono text-sky-300">
                      <span>{clue.ownerName} · {clue.timestamp}</span>
                      <span className="text-[#10f48a]">제시하기 →</span>
                    </div>
                    <div className="text-sm font-bold text-white mt-0.5">{clue.title}</div>
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">{clue.snippet}</p>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
