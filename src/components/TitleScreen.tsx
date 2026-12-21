import { Archive, BookOpen, Play, RotateCcw, Smartphone, Users, Volume2, VolumeX, X } from 'lucide-react';
import { useState } from 'react';
import { CHARACTERS, CHARACTER_ORDER, STUDIO_BG_URL } from '../game/episodes.ts';
import { getInvestigatorRank } from '../game/rules.ts';

interface TitleScreenProps {
  totalXp: number;
  hasActiveSession: boolean;
  activeSessionLabel?: string;
  clearedCount: number;
  totalEpisodes: number;
  muted: boolean;
  onStart: () => void;
  onContinue: () => void;
  onOpenEpisodes: () => void;
  onOpenArchive: () => void;
  onOpenGuide: () => void;
  onToggleMute: () => void;
}

export function TitleScreen({
  totalXp,
  hasActiveSession,
  activeSessionLabel,
  clearedCount,
  totalEpisodes,
  muted,
  onStart,
  onContinue,
  onOpenEpisodes,
  onOpenArchive,
  onOpenGuide,
  onToggleMute,
}: TitleScreenProps) {
  const rank = getInvestigatorRank(totalXp);
  const [castModalOpen, setCastModalOpen] = useState(false);

  return (
    <main className="relative min-h-screen w-full overflow-hidden flex flex-col justify-between bg-[#050911]">
      <img
        src={STUDIO_BG_URL}
        alt="야간 수사실"
        className="absolute inset-0 w-full h-full object-cover object-center opacity-50 scale-[1.02]"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-[#050911]/96 via-[#070f1e]/84 to-[#050911]/74" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#050911] via-transparent to-[#050911]/60" />

      <header className="relative z-20 flex items-center justify-between px-5 sm:px-10 pt-5">
        <div className="flex items-center gap-2.5 text-xs sm:text-sm font-mono text-slate-300 tabular-nums">
          <Smartphone className="w-4 h-4 text-[#10f48a] shrink-0" />
          <span className="font-semibold text-white">NIGHT SHIFT</span>
          <span className="text-slate-500">·</span>
          <span>LV.{rank.level} {rank.title}</span>
          <span className="hidden sm:inline text-slate-500">·</span>
          <span className="hidden sm:inline text-sky-300">해결 {clearedCount}/{totalEpisodes}</span>
        </div>

        <button
          type="button"
          onClick={onToggleMute}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900/75 hover:bg-slate-800 border border-slate-700/80 text-xs text-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          aria-label={muted ? '소리 켜기' : '소리 끄기'}
        >
          {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5 text-[#10f48a]" />}
          <span>{muted ? '음소거' : '사운드 ON'}</span>
        </button>
      </header>

      <section className="relative z-20 flex-1 flex items-center max-w-7xl w-full mx-auto px-5 sm:px-10 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center w-full">
          <div className="lg:col-span-5 space-y-5 animate-panel-in">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-[0.2em] text-rose-400">
                <span className="w-5 h-[1.5px] bg-rose-400" />
                <span>Dark Psychological Mystery</span>
              </div>
              <h1 className="font-display text-4xl sm:text-5xl xl:text-[3.4rem] font-extrabold tracking-tight text-white leading-[1.06]">
                Digital Forensics:
                <span className="block text-[#10f48a] mt-1">NIGHT SHIFT</span>
              </h1>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-lg">
                설계된 왕따와 배신, 박경리를 둘러싼 두 남자의 혈투, 그리고 최민서를 지키려 어둠을 택한 순정까지. 일곱 인물의 폰을 뒤져 숨겨진 진심을 끌어내세요.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                data-start="true"
                onClick={onStart}
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-[#10f48a] hover:bg-[#38ff9f] text-[#05100b] font-bold text-base shadow-[0_0_28px_rgba(16,244,138,0.28)] transition-all hover:-translate-y-0.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>START</span>
              </button>

              {hasActiveSession && (
                <button
                  type="button"
                  onClick={onContinue}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/50 text-sky-200 font-semibold text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>이어하기{activeSessionLabel ? ` · ${activeSessionLabel}` : ''}</span>
                </button>
              )}
            </div>

            <nav className="flex flex-wrap items-center gap-4 pt-1 text-xs sm:text-sm text-slate-300">
              <button
                type="button"
                onClick={onOpenEpisodes}
                className="inline-flex items-center gap-1.5 hover:text-[#10f48a] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Smartphone className="w-4 h-4" />
                <span>EPISODES</span>
              </button>
              <button
                type="button"
                data-testid="open-cast-btn"
                onClick={() => setCastModalOpen(true)}
                className="inline-flex items-center gap-1.5 hover:text-[#10f48a] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Users className="w-4 h-4" />
                <span>인물·관계도</span>
              </button>
              <button
                type="button"
                onClick={onOpenArchive}
                className="inline-flex items-center gap-1.5 hover:text-[#10f48a] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Archive className="w-4 h-4" />
                <span>ARCHIVE</span>
              </button>
              <button
                type="button"
                onClick={onOpenGuide}
                className="inline-flex items-center gap-1.5 hover:text-[#10f48a] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <BookOpen className="w-4 h-4" />
                <span>HOW TO PLAY</span>
              </button>
            </nav>
          </div>

          {/* 7-Character Compact Gallery Grid */}
          <div className="lg:col-span-7 space-y-2.5">
            <div className="grid grid-cols-4 gap-2 sm:gap-3">
              {CHARACTER_ORDER.slice(0, 4).map((id) => {
                const ch = CHARACTERS[id];
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setCastModalOpen(true)}
                    className="group relative aspect-[3/4] rounded-xl overflow-hidden border border-slate-700/75 hover:border-sky-400/80 shadow-xl transition-transform duration-200 hover:-translate-y-1 cursor-pointer text-left"
                    style={{ boxShadow: `0 12px 30px rgba(0,0,0,0.55), 0 0 18px ${ch.accentColor}1c` }}
                  >
                    <img
                      src={ch.portraitUrl}
                      alt={ch.name}
                      className="w-full h-full object-cover object-top"
                    />
                    <div className="absolute inset-x-0 bottom-0 h-[44%] bg-gradient-to-t from-[#050911] via-[#050911]/88 to-transparent" />
                    <div className="absolute bottom-2 left-2 right-2">
                      <div className="text-[11px] sm:text-xs font-bold text-white leading-tight truncate">
                        {ch.name} <span className="font-mono text-[10px] text-slate-400 font-normal">{ch.age}</span>
                      </div>
                      <div className="hidden sm:block text-[10px] font-mono text-slate-400 truncate">
                        {ch.handle}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
            <div className="grid grid-cols-3 gap-2 sm:gap-3 max-w-[78%] mx-auto">
              {CHARACTER_ORDER.slice(4, 7).map((id) => {
                const ch = CHARACTERS[id];
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setCastModalOpen(true)}
                    className="group relative aspect-[3/4] rounded-xl overflow-hidden border border-slate-700/75 hover:border-rose-400/80 shadow-xl transition-transform duration-200 hover:-translate-y-1 cursor-pointer text-left"
                    style={{ boxShadow: `0 12px 30px rgba(0,0,0,0.55), 0 0 18px ${ch.accentColor}1c` }}
                  >
                    <img
                      src={ch.portraitUrl}
                      alt={ch.name}
                      className="w-full h-full object-cover object-top"
                    />
                    <div className="absolute inset-x-0 bottom-0 h-[44%] bg-gradient-to-t from-[#050911] via-[#050911]/88 to-transparent" />
                    <div className="absolute bottom-2 left-2 right-2">
                      <div className="text-[11px] sm:text-xs font-bold text-white leading-tight truncate">
                        {ch.name} <span className="font-mono text-[10px] text-slate-400 font-normal">{ch.age}</span>
                      </div>
                      <div className="hidden sm:block text-[10px] font-mono text-slate-400 truncate">
                        {ch.handle}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <footer className="relative z-20 px-5 sm:px-10 pb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
        <span>나이 서열: 조우범(25) &gt; 박우주·김주훈(23) &gt; 박경리·엄성현·안건호·최민서(21)</span>
        <span className="font-mono tabular-nums">7 Cast · 3 Episodes</span>
      </footer>

      {/* 7-Character Relationship & Age Modal */}
      {castModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/82 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setCastModalOpen(false)}
        >
          <div
            className="max-w-4xl w-full max-h-[88vh] overflow-y-auto rounded-2xl bg-[#0a1322] border border-slate-700 p-5 sm:p-6 space-y-5 shadow-2xl animate-panel-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-extrabold text-white">등장인물 · 나이 · 관계도</h2>
                <p className="text-xs font-mono text-slate-400 mt-1">
                  조우범(25) &gt; 박우주(23) = 김주훈(23) &gt; 박경리(21) = 엄성현(21) = 안건호(21) = 최민서(21)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCastModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-white cursor-pointer"
                aria-label="닫기"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
              <div className="rounded-xl bg-[#0e1b30] border border-rose-500/35 p-3">
                <div className="font-bold text-rose-300">엄성현 ↔ 안건호 (동갑 21)</div>
                <div className="text-slate-300 mt-1">가장 가까운 친구 얼굴 뒤에 감춰진 열등감과 왕따 설계</div>
              </div>
              <div className="rounded-xl bg-[#0e1b30] border border-amber-500/35 p-3">
                <div className="font-bold text-amber-300">조우범(25) · 박우주(23) → 박경리(21)</div>
                <div className="text-slate-300 mt-1">한 여자를 두고 결국 옥상 혈투와 폭로로 번진 삼각관계</div>
              </div>
              <div className="rounded-xl bg-[#0e1b30] border border-teal-400/35 p-3">
                <div className="font-bold text-teal-300">김주훈(23) → 최민서(21)</div>
                <div className="text-slate-300 mt-1">민서를 너무 사랑해 대신 죄를 뒤집어쓰려 하는 위험한 순정</div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {CHARACTER_ORDER.map((id) => {
                const ch = CHARACTERS[id];
                return (
                  <div
                    key={id}
                    className="rounded-xl bg-[#07101d] border border-slate-800 p-3 flex items-start gap-3"
                  >
                    <img
                      src={ch.portraitUrl}
                      alt={ch.name}
                      className="w-14 h-16 rounded-lg object-cover object-top shrink-0 border border-slate-700"
                    />
                    <div className="min-w-0 space-y-1">
                      <div className="text-sm font-bold text-white">
                        {ch.name}{' '}
                        <span className="text-[11px] font-mono text-slate-400 font-normal">
                          {ch.gender} · {ch.age}세
                        </span>
                      </div>
                      <div className="text-[11px] font-mono" style={{ color: ch.accentColor }}>
                        {ch.relationTag}
                      </div>
                      <p className="text-[11px] text-slate-400 leading-relaxed">{ch.shortBio}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
