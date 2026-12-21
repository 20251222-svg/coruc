import {
  Clock,
  Gavel,
  Heart,
  Lightbulb,
  Pin,
  Smartphone,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { CHARACTER_NAMES, EPISODES, STUDIO_BG_URL, getEpisodeById } from './game/episodes.ts';
import {
  MODE_CONFIG,
  buildEpisodeReport,
  createFreshSession,
  formatClock,
  togglePinnedClue,
  upsertArchive,
} from './game/rules.ts';
import { unlockGate } from './game/mathPuzzle.ts';
import { playSfx, stopVoiceMemoPreview } from './game/sound.ts';
import { loadPersistedState, savePersistedState } from './game/storage.ts';
import type {
  ActiveSession,
  AppScreen,
  CharacterId,
  EpisodeMode,
  PersistedState,
  PhoneAppId,
  PinnedClue,
} from './game/types.ts';
import { CharacterStage } from './components/CharacterStage.tsx';
import { DialogueBox } from './components/DialogueBox.tsx';
import { EpisodeSelect } from './components/EpisodeSelect.tsx';
import { InterrogationStage } from './components/InterrogationStage.tsx';
import { ArchiveScreen, GuideScreen, ReportScreen } from './components/ReportAndArchive.tsx';
import { SmartphoneLab } from './components/SmartphoneLab.tsx';
import { TitleScreen } from './components/TitleScreen.tsx';

export default function App() {
  const [persisted, setPersisted] = useState<PersistedState>(() => loadPersistedState());
  const [screen, setScreen] = useState<AppScreen>(() => {
    if (typeof window !== 'undefined' && window.location.search.includes('autostart=1')) {
      return 'opening';
    }
    return 'title';
  });
  const [hintModalOpen, setHintModalOpen] = useState(false);

  // Support ?autostart=1 for quick test entry
  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.search.includes('autostart=1')) {
      setPersisted((prev) => {
        if (prev.activeSession) return prev;
        return {
          ...prev,
          activeSession: createFreshSession(EPISODES[0], 'STORY'),
        };
      });
    }
  }, []);

  // Persist every meaningful change to localStorage
  useEffect(() => {
    savePersistedState(persisted);
  }, [persisted]);

  // Sync body[data-state] and always reset scroll to top when changing screens
  useEffect(() => {
    document.body.dataset.state = screen;
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    if (screen !== 'explore') {
      stopVoiceMemoPreview();
    }
  }, [screen]);

  const session = persisted.activeSession;
  const activeEpisode = session ? getEpisodeById(session.episodeId) : EPISODES[0];

  const finishEpisode = (
    currentSession: ActiveSession,
    cleared: boolean,
    timedOut: boolean,
  ) => {
    const ep = getEpisodeById(currentSession.episodeId);
    const report = buildEpisodeReport({
      episode: ep,
      session: currentSession,
      cleared,
      timedOut,
      characterNames: CHARACTER_NAMES,
    });
    const xpGain = cleared ? Math.round(report.breakdown.total * 0.8) + 20 : 15;
    playSfx(cleared ? 'complete' : 'objectionFail', persisted.muted);

    setPersisted((prev) => ({
      ...prev,
      totalXp: prev.totalXp + xpGain,
      archive: upsertArchive(prev.archive, report),
      activeSession: {
        ...currentSession,
        screen: 'report',
        report,
      },
    }));
    setScreen('report');
  };

  // Challenge Mode countdown timer
  useEffect(() => {
    if (
      !session ||
      MODE_CONFIG[session.mode].timed !== true ||
      (screen !== 'explore' && screen !== 'interrogate')
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      setPersisted((prev) => {
        const s = prev.activeSession;
        if (!s || !MODE_CONFIG[s.mode].timed) return prev;
        if (s.remainingSeconds <= 1) {
          const ep = getEpisodeById(s.episodeId);
          const report = buildEpisodeReport({
            episode: ep,
            session: { ...s, remainingSeconds: 0 },
            cleared: false,
            timedOut: true,
            characterNames: CHARACTER_NAMES,
          });
          setScreen('report');
          return {
            ...prev,
            archive: upsertArchive(prev.archive, report),
            activeSession: {
              ...s,
              remainingSeconds: 0,
              screen: 'report',
              report,
            },
          };
        }
        return {
          ...prev,
          activeSession: {
            ...s,
            remainingSeconds: s.remainingSeconds - 1,
          },
        };
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [session?.mode, session?.episodeId, screen]);

  const startEpisode = (episodeId: string, mode: EpisodeMode) => {
    playSfx('click', persisted.muted);
    const ep = getEpisodeById(episodeId);
    const fresh = createFreshSession(ep, mode);
    setPersisted((prev) => ({ ...prev, activeSession: fresh }));
    setScreen('opening');
  };

  const updateSession = (updater: (s: ActiveSession) => ActiveSession) => {
    setPersisted((prev) => {
      if (!prev.activeSession) return prev;
      return {
        ...prev,
        activeSession: updater(prev.activeSession),
      };
    });
  };

  const toggleMute = () => {
    setPersisted((prev) => {
      const nextMuted = !prev.muted;
      if (nextMuted) stopVoiceMemoPreview();
      return { ...prev, muted: nextMuted };
    });
  };

  const handleTogglePin = (clue: PinnedClue) => {
    if (!session) return;
    const { next, added } = togglePinnedClue(session.pinnedClues, clue);
    playSfx(added ? 'pin' : 'unpin', persisted.muted);
    updateSession((s) => ({ ...s, pinnedClues: next }));
  };

  const clearedCount = Object.values(persisted.archive).filter((a) => a.cleared).length;

  // Non-HUD Screens
  if (screen === 'title') {
    return (
      <TitleScreen
        totalXp={persisted.totalXp}
        hasActiveSession={Boolean(session && session.screen !== 'report')}
        activeSessionLabel={session ? getEpisodeById(session.episodeId).code : undefined}
        clearedCount={clearedCount}
        totalEpisodes={EPISODES.length}
        muted={persisted.muted}
        onStart={() => {
          playSfx('click', persisted.muted);
          setScreen('select');
        }}
        onContinue={() => {
          if (!session) return;
          playSfx('click', persisted.muted);
          setScreen(session.screen === 'report' ? 'select' : session.screen);
        }}
        onOpenEpisodes={() => {
          playSfx('click', persisted.muted);
          setScreen('select');
        }}
        onOpenArchive={() => {
          playSfx('click', persisted.muted);
          setScreen('archive');
        }}
        onOpenGuide={() => {
          playSfx('click', persisted.muted);
          setScreen('guide');
        }}
        onToggleMute={toggleMute}
      />
    );
  }

  if (screen === 'select') {
    return (
      <EpisodeSelect
        archive={persisted.archive}
        onStartEpisode={startEpisode}
        onBack={() => setScreen('title')}
      />
    );
  }

  if (screen === 'archive') {
    return (
      <ArchiveScreen
        archive={persisted.archive}
        totalXp={persisted.totalXp}
        onPlayEpisode={(epId) => startEpisode(epId, 'STORY')}
        onBack={() => setScreen('title')}
      />
    );
  }

  if (screen === 'guide') {
    return (
      <GuideScreen
        onBack={() => setScreen('title')}
        onStart={() => setScreen('select')}
      />
    );
  }

  if (screen === 'report' && session?.report) {
    const idx = EPISODES.findIndex((e) => e.id === activeEpisode.id);
    const nextEp = EPISODES[idx + 1];
    return (
      <ReportScreen
        episode={activeEpisode}
        report={session.report}
        totalXp={persisted.totalXp}
        onReplay={() => startEpisode(activeEpisode.id, session.mode)}
        onNextEpisode={() => {
          if (nextEp) startEpisode(nextEp.id, session.mode);
        }}
        onReturnTitle={() => setScreen('title')}
      />
    );
  }

  // Fallback safeguard if session somehow missing
  if (!session) {
    return (
      <EpisodeSelect
        archive={persisted.archive}
        onStartEpisode={startEpisode}
        onBack={() => setScreen('title')}
      />
    );
  }

  const modeCfg = MODE_CONFIG[session.mode];
  const canUseMoreHints = session.hintsUsed < modeCfg.maxHints;
  const lowTime = modeCfg.timed && session.remainingSeconds <= 90;

  return (
    <div className="min-h-screen bg-[#050911] text-slate-100 flex flex-col">
      {/* Shared Top Investigation Header */}
      <header className="sticky top-0 z-40 h-14 px-4 sm:px-6 bg-[#070d18]/95 backdrop-blur-md border-b border-slate-800/90 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => {
              playSfx('click', persisted.muted);
              setScreen('title');
            }}
            className="text-xs font-mono font-bold text-[#10f48a] hover:text-[#4dffaa] whitespace-nowrap shrink-0 cursor-pointer"
          >
            NIGHT SHIFT
          </button>
          <span className="text-slate-600 hidden sm:inline">·</span>
          <span className="text-xs sm:text-sm font-bold text-white truncate">
            {activeEpisode.code} {activeEpisode.title}
          </span>
        </div>

        {/* Mode toggle buttons during play */}
        {(screen === 'explore' || screen === 'interrogate') && (
          <div className="hidden md:flex items-center gap-1 bg-slate-900/90 border border-slate-800 rounded-lg p-1">
            <button
              type="button"
              onClick={() => {
                updateSession((s) => ({ ...s, screen: 'explore' }));
                setScreen('explore');
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
                screen === 'explore'
                  ? 'bg-sky-500/20 text-sky-200'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>폰 탐색</span>
            </button>
            <button
              type="button"
              onClick={() => {
                updateSession((s) => ({ ...s, screen: 'interrogate' }));
                setScreen('interrogate');
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
                screen === 'interrogate'
                  ? 'bg-[#10f48a]/20 text-[#10f48a]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Gavel className="w-3.5 h-3.5" />
              <span>직접 심문</span>
            </button>
          </div>
        )}

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {modeCfg.timed && (
            <span
              className={`inline-flex items-center gap-1 text-xs font-mono font-bold tabular-nums whitespace-nowrap ${
                lowTime ? 'text-rose-400 animate-warn-pulse' : 'text-sky-300'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              {formatClock(session.remainingSeconds)}
            </span>
          )}

          <span
            className="hidden sm:inline-flex items-center gap-1 text-xs font-mono text-rose-300 tabular-nums whitespace-nowrap"
            title="남은 신뢰도"
          >
            <Heart className="w-3.5 h-3.5 fill-rose-400 text-rose-400" />
            {session.trust}/{session.maxTrust}
          </span>

          <span className="inline-flex items-center gap-1 text-xs font-mono text-[#10f48a] tabular-nums whitespace-nowrap">
            <Pin className="w-3.5 h-3.5" />
            {session.pinnedClues.length}
          </span>

          <button
            type="button"
            onClick={() => {
              playSfx('hint', persisted.muted);
              setHintModalOpen(true);
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/50 text-amber-200 text-xs font-bold cursor-pointer whitespace-nowrap shrink-0"
          >
            <Lightbulb className="w-3.5 h-3.5" />
            <span>힌트</span>
          </button>

          <button
            type="button"
            onClick={toggleMute}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white cursor-pointer"
            aria-label={persisted.muted ? '소리 켜기' : '소리 끄기'}
          >
            {persisted.muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Main Active Stage */}
      {(screen === 'opening' || screen === 'ending') && (() => {
        const lines = screen === 'opening' ? activeEpisode.openingLines : activeEpisode.endingLines;
        const idx = Math.min(session.dialogueIndex, lines.length - 1);
        const line = lines[idx];

        const handleAdvance = () => {
          if (idx + 1 < lines.length) {
            updateSession((s) => ({ ...s, dialogueIndex: idx + 1 }));
          } else if (screen === 'opening') {
            playSfx('click', persisted.muted);
            updateSession((s) => ({
              ...s,
              screen: 'explore',
              dialogueIndex: 0,
              activeApp: 'home',
            }));
            setScreen('explore');
          } else {
            finishEpisode(session, true, false);
          }
        };

        return (
          <div className="relative flex-1 flex flex-col justify-between overflow-hidden min-h-[calc(100vh-56px)]">
            <img
              src={STUDIO_BG_URL}
              alt=""
              className="absolute inset-0 w-full h-full object-cover opacity-48 pointer-events-none"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#050911]/82 via-[#070f1e]/60 to-[#050911]/95 pointer-events-none" />

            <div className="relative z-10 max-w-5xl w-full mx-auto px-4 sm:px-6 pt-4 flex items-center justify-between text-xs font-mono">
              <span className="text-[#10f48a]">
                {screen === 'opening' ? 'OPENING SCENE' : 'CASE RESOLVED'}
              </span>
              {screen === 'opening' && (
                <button
                  type="button"
                  onClick={() => {
                    updateSession((s) => ({ ...s, screen: 'explore', dialogueIndex: 0, activeApp: 'home' }));
                    setScreen('explore');
                  }}
                  className="text-slate-400 hover:text-white underline cursor-pointer"
                >
                  바로 폰 탐색으로 건너뛰기
                </button>
              )}
            </div>

            <div className="relative z-10 flex-1 flex items-end justify-center pt-4 pb-3 min-h-[280px] sm:min-h-[360px]">
              <CharacterStage
                mode="cast"
                castIds={activeEpisode.castIds}
                activeSpeaker={line.speaker}
                expression={line.expression ?? 'neutral'}
              />
            </div>

            <div className="relative z-20 max-w-4xl w-full mx-auto px-4 sm:px-6 pb-5">
              <DialogueBox
                line={line}
                stepText={`${idx + 1} / ${lines.length}`}
                actionLabel={
                  idx + 1 < lines.length
                    ? '다음'
                    : screen === 'opening'
                      ? '스마트폰 조사 시작'
                      : '수사 보고서 보기'
                }
                onAdvance={handleAdvance}
                onTypeTick={() => playSfx('typeTick', persisted.muted)}
              />
            </div>
          </div>
        );
      })()}

      {screen === 'explore' && (
        <SmartphoneLab
          episode={activeEpisode}
          mode={session.mode}
          activePhoneId={session.activePhoneId}
          activeApp={session.activeApp}
          pinnedClues={session.pinnedClues}
          unlockedNoteIds={session.unlockedNoteIds}
          unlockedGates={session.unlockedGates}
          muted={persisted.muted}
          onChangePhone={(id: CharacterId) =>
            updateSession((s) => ({ ...s, activePhoneId: id, activeApp: 'home' }))
          }
          onChangeApp={(app: PhoneAppId) =>
            updateSession((s) => ({ ...s, activeApp: app }))
          }
          onTogglePin={handleTogglePin}
          onUnlockNote={(noteId: string) =>
            updateSession((s) => ({
              ...s,
              unlockedNoteIds: s.unlockedNoteIds.includes(noteId)
                ? s.unlockedNoteIds
                : [...s.unlockedNoteIds, noteId],
            }))
          }
          onUnlockGate={(ownerId, gate) =>
            updateSession((s) => ({
              ...s,
              unlockedGates: unlockGate(s.unlockedGates, ownerId, gate),
            }))
          }
          onGateMistake={() => {
            if (MODE_CONFIG[session.mode].timed) {
              updateSession((s) => ({
                ...s,
                remainingSeconds: Math.max(5, s.remainingSeconds - 10),
              }));
            }
          }}
          onProceedToInterrogate={() => {
            updateSession((s) => ({ ...s, screen: 'interrogate' }));
            setScreen('interrogate');
          }}
        />
      )}

      {screen === 'interrogate' && (
        <InterrogationStage
          episode={activeEpisode}
          culpritConfirmed={Boolean(session.culpritConfirmed)}
          phaseIndex={session.phaseIndex}
          statementIndex={session.statementIndex}
          unlockedStatementIds={session.unlockedStatementIds}
          pinnedClues={session.pinnedClues}
          muted={persisted.muted}
          onConfirmCulprit={(suspectId) =>
            updateSession((s) => ({
              ...s,
              accusedId: suspectId,
              culpritConfirmed: true,
              phaseIndex: 0,
              statementIndex: 0,
            }))
          }
          onWrongAccusation={(suspectId) => {
            const nextTrust = session.trust - 1;
            const nextWrong = session.wrongAttempts + 1;
            if (nextTrust <= 0) {
              finishEpisode(
                { ...session, accusedId: suspectId, trust: 0, wrongAttempts: nextWrong },
                false,
                false,
              );
            } else {
              updateSession((s) => ({
                ...s,
                accusedId: suspectId,
                trust: s.trust - 1,
                wrongAttempts: s.wrongAttempts + 1,
              }));
            }
          }}
          onChangeStatementIndex={(idx) =>
            updateSession((s) => ({ ...s, statementIndex: idx }))
          }
          onMarkPressed={(stmtId, unlocksId) =>
            updateSession((s) => ({
              ...s,
              pressedStatementIds: s.pressedStatementIds.includes(stmtId)
                ? s.pressedStatementIds
                : [...s.pressedStatementIds, stmtId],
              unlockedStatementIds:
                unlocksId && !s.unlockedStatementIds.includes(unlocksId)
                  ? [...s.unlockedStatementIds, unlocksId]
                  : s.unlockedStatementIds,
            }))
          }
          onContradictionSuccess={(isLastPhase) => {
            if (isLastPhase) {
              updateSession((s) => ({ ...s, screen: 'ending', dialogueIndex: 0 }));
              setScreen('ending');
            } else {
              updateSession((s) => ({
                ...s,
                phaseIndex: s.phaseIndex + 1,
                statementIndex: 0,
              }));
            }
          }}
          onContradictionFail={() => {
            const nextTrust = session.trust - 1;
            const nextWrong = session.wrongAttempts + 1;
            if (nextTrust <= 0) {
              finishEpisode(
                { ...session, trust: 0, wrongAttempts: nextWrong },
                false,
                false,
              );
            } else {
              updateSession((s) => ({
                ...s,
                trust: s.trust - 1,
                wrongAttempts: s.wrongAttempts + 1,
              }));
            }
          }}
          onReturnToPhones={() => {
            updateSession((s) => ({ ...s, screen: 'explore' }));
            setScreen('explore');
          }}
        />
      )}

      {/* 3-Tier Hint Modal */}
      {hintModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/78 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setHintModalOpen(false)}
        >
          <div
            className="max-w-lg w-full rounded-2xl bg-[#0a1322] border border-slate-700 p-5 space-y-4 shadow-2xl animate-panel-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-amber-300 font-bold">
                <Lightbulb className="w-5 h-5" />
                <span>수사 힌트 ({session.hintsUsed}/{modeCfg.maxHints})</span>
              </div>
              <button
                type="button"
                onClick={() => setHintModalOpen(false)}
                className="p-1 text-slate-400 hover:text-white cursor-pointer"
                aria-label="힌트 닫기"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2.5">
              {activeEpisode.hints.map((text, idx) => {
                const unlocked = idx < session.hintsUsed;
                return (
                  <div
                    key={idx}
                    className={`rounded-xl border p-3.5 text-xs sm:text-sm leading-relaxed ${
                      unlocked
                        ? 'bg-[#0e1b30] border-amber-400/40 text-slate-200'
                        : 'bg-slate-950/70 border-slate-800 text-slate-500'
                    }`}
                  >
                    <div className="text-[11px] font-mono text-amber-300/90 mb-1">
                      {idx + 1}단계 힌트
                    </div>
                    {unlocked ? text : '잠겨 있습니다. 필요할 때만 열어 보세요.'}
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-1">
              <span className="text-[11px] text-slate-400">
                힌트 1회당 점수 3점 차감
              </span>
              <button
                type="button"
                disabled={!canUseMoreHints}
                onClick={() => {
                  playSfx('hint', persisted.muted);
                  updateSession((s) => ({
                    ...s,
                    hintsUsed: Math.min(modeCfg.maxHints, s.hintsUsed + 1),
                  }));
                }}
                className="px-4 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 disabled:opacity-40 border border-amber-400/60 text-amber-200 text-xs font-bold cursor-pointer disabled:cursor-not-allowed"
              >
                {canUseMoreHints ? '다음 단계 힌트 열기' : '사용 가능 힌트 모두 열림'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
