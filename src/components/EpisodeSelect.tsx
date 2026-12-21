import { ArrowLeft, CheckCircle2, Clock, Play, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { CHARACTERS, EPISODES, STUDIO_BG_URL } from '../game/episodes.ts';
import { MODE_CONFIG, formatClock } from '../game/rules.ts';
import type { ArchiveEntry, EpisodeMode } from '../game/types.ts';

interface EpisodeSelectProps {
  archive: Record<string, ArchiveEntry>;
  onStartEpisode: (episodeId: string, mode: EpisodeMode) => void;
  onBack: () => void;
}

export function EpisodeSelect({ archive, onStartEpisode, onBack }: EpisodeSelectProps) {
  const [selectedEpId, setSelectedEpId] = useState(EPISODES[0].id);
  const [mode, setMode] = useState<EpisodeMode>('STORY');

  const selectedEp = EPISODES.find((ep) => ep.id === selectedEpId) ?? EPISODES[0];

  return (
    <main className="relative min-h-screen bg-[#050911] text-slate-100 flex flex-col">
      <img
        src={STUDIO_BG_URL}
        alt=""
        className="absolute inset-0 w-full h-full object-cover opacity-18 pointer-events-none"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#050911]/90 via-[#070f1d]/92 to-[#050911] pointer-events-none" />

      <div className="relative z-10 max-w-6xl w-full mx-auto px-5 sm:px-8 py-6 flex-1 flex flex-col justify-between gap-5">
        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-sm text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>타이틀로</span>
          </button>
          <div className="text-xs font-mono text-slate-400">EPISODE SELECT · 3 CASES</div>
        </div>

        <div className="space-y-5 animate-panel-in">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              수사할 사건 선택
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              왕따 설계, 혈투극, 위험한 순정까지. 각 사건의 핵심 3인 스마트폰을 뒤져 진실을 밝혀내세요.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {EPISODES.map((ep) => {
              const selected = ep.id === selectedEpId;
              const entry = archive[ep.id];
              return (
                <button
                  key={ep.id}
                  type="button"
                  onClick={() => setSelectedEpId(ep.id)}
                  className={`text-left rounded-2xl p-4 border transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                    selected
                      ? 'bg-[#0e1b30] border-[#10f48a] shadow-[0_0_24px_rgba(16,244,138,0.16)]'
                      : 'bg-[#0a1322]/90 border-slate-800 hover:border-slate-600'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2 text-xs font-mono">
                      <span className={selected ? 'text-[#10f48a] font-bold' : 'text-sky-400'}>
                        {ep.code}
                      </span>
                      <span className="text-rose-300/90">{ep.themeTag}</span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {ep.suspectIds.map((sid) => {
                        const sc = CHARACTERS[sid];
                        return (
                          <img
                            key={sid}
                            src={sc.portraitUrl}
                            alt={sc.name}
                            title={sc.name}
                            className="w-10 h-12 rounded-lg object-cover object-top border border-slate-700/80"
                          />
                        );
                      })}
                      <span className="text-[11px] text-slate-400 ml-1 leading-tight">
                        {ep.suspectIds.map((sid) => CHARACTERS[sid].name).join(' · ')}
                      </span>
                    </div>

                    <div className="min-w-0">
                      <h2 className="text-base font-bold text-white leading-snug">{ep.title}</h2>
                      <p className="text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                        {ep.subtitle}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2.5 border-t border-slate-800/80 text-xs font-mono tabular-nums">
                    <span className="text-slate-400">{ep.dateLabel}</span>
                    {entry?.cleared ? (
                      <span className="inline-flex items-center gap-1 text-[#10f48a] font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {entry.bestGrade} · {entry.bestScore}점
                      </span>
                    ) : (
                      <span className="text-slate-500">미해결</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {(['STORY', 'CHALLENGE'] as EpisodeMode[]).map((m) => {
              const cfg = MODE_CONFIG[m];
              const active = mode === m;
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMode(m)}
                  className={`text-left rounded-xl px-4 py-3.5 border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                    active
                      ? 'bg-sky-500/12 border-sky-400 text-white'
                      : 'bg-[#0a1322]/90 border-slate-800 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2 text-sm font-bold">
                      {m === 'STORY' ? (
                        <Sparkles className="w-4 h-4 text-[#10f48a]" />
                      ) : (
                        <Clock className="w-4 h-4 text-amber-400" />
                      )}
                      <span>{cfg.label}</span>
                      <span className="text-xs font-mono font-normal text-slate-400">
                        · {cfg.badge}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">
                      {m === 'CHALLENGE'
                        ? `제한 시간 ${formatClock(selectedEp.challengeSeconds)} · 신뢰도 ${cfg.maxTrust}칸 · 힌트 ${cfg.maxHints}회`
                        : cfg.subtitle}
                    </p>
                  </div>
                  <div
                    className={`w-4 h-4 rounded-full border-2 shrink-0 ${
                      active ? 'border-sky-400 bg-sky-400' : 'border-slate-600'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-slate-800/80">
          <div className="text-sm text-slate-300">
            <span className="font-mono text-[#10f48a] mr-2">{selectedEp.code}</span>
            <span className="font-semibold text-white">{selectedEp.title}</span>
            <span className="text-slate-500 mx-2">·</span>
            <span className="text-slate-400">{MODE_CONFIG[mode].label}</span>
          </div>

          <button
            type="button"
            onClick={() => onStartEpisode(selectedEp.id, mode)}
            className="inline-flex items-center justify-center gap-2 px-7 py-3 rounded-xl bg-[#10f48a] hover:bg-[#38ff9f] text-[#05100b] font-bold text-sm shadow-[0_0_24px_rgba(16,244,138,0.22)] transition-all whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>수사 시작</span>
          </button>
        </div>
      </div>
    </main>
  );
}
