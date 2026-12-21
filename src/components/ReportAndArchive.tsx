import {
  ArrowLeft,
  CheckCircle2,
  Gavel,
  Pin,
  Play,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import { CHARACTERS, EPISODES } from '../game/episodes.ts';
import { MODE_CONFIG, formatClock, getInvestigatorRank } from '../game/rules.ts';
import type { ArchiveEntry, EpisodeData, EpisodeReport } from '../game/types.ts';

interface ReportScreenProps {
  episode: EpisodeData;
  report: EpisodeReport;
  totalXp: number;
  onReplay: () => void;
  onNextEpisode: () => void;
  onReturnTitle: () => void;
}

const GRADE_STYLE: Record<string, string> = {
  S: 'text-[#10f48a] border-[#10f48a]/60 bg-[#10f48a]/12',
  A: 'text-sky-300 border-sky-400/60 bg-sky-400/12',
  B: 'text-amber-300 border-amber-400/60 bg-amber-400/12',
  C: 'text-slate-200 border-slate-500 bg-slate-800',
  D: 'text-rose-300 border-rose-500/60 bg-rose-950/50',
};

export function ReportScreen({
  episode,
  report,
  totalXp,
  onReplay,
  onNextEpisode,
  onReturnTitle,
}: ReportScreenProps) {
  const culprit = CHARACTERS[episode.culpritId];
  const rank = getInvestigatorRank(totalXp);
  const currentIdx = EPISODES.findIndex((e) => e.id === episode.id);
  const hasNext = currentIdx >= 0 && currentIdx < EPISODES.length - 1;

  return (
    <main className="min-h-screen bg-[#050911] text-slate-100 py-8 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto space-y-6 animate-panel-in">
        <div className="rounded-2xl bg-[#091221] border border-slate-800 p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <img
              src={culprit.portraitUrl}
              alt={culprit.name}
              className="w-16 h-20 rounded-xl object-cover object-top border border-slate-700"
            />
            <div>
              <div className="text-xs font-mono text-[#10f48a]">
                {episode.code} · {report.cleared ? '사건 해결 완료' : report.timedOut ? '시간 종료' : '신뢰도 소진'}
              </div>
              <h1 className="font-display text-2xl font-extrabold text-white mt-0.5">
                {episode.title}
              </h1>
              <div className="text-xs text-slate-400 mt-1">
                진범: <span className="text-white font-semibold">{culprit.name}</span> · {MODE_CONFIG[report.mode].label} · 소요 {formatClock(report.elapsedSeconds)}
              </div>
            </div>
          </div>

          <div className={`px-6 py-3 rounded-2xl border-2 text-center shrink-0 ${GRADE_STYLE[report.grade]}`}>
            <div className="text-[11px] font-mono opacity-80">GRADE</div>
            <div className="font-display text-4xl font-black leading-none">{report.grade}</div>
            <div className="text-xs font-mono mt-1 tabular-nums">{report.breakdown.total} / 100</div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: '반박·추리', value: report.breakdown.deduction, max: 50 },
            { label: '핵심 단서 발굴', value: report.breakdown.evidence, max: 25 },
            { label: '남은 신뢰도', value: report.breakdown.trust, max: 15 },
            { label: '힌트 절약', value: report.breakdown.hints, max: 10 },
          ].map((row) => (
            <div
              key={row.label}
              className="rounded-xl bg-[#091221] border border-slate-800 p-4 space-y-1"
            >
              <div className="text-xs text-slate-400">{row.label}</div>
              <div className="font-mono text-xl font-bold text-white tabular-nums">
                {row.value}
                <span className="text-xs text-slate-500"> / {row.max}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="rounded-2xl bg-[#091221] border border-slate-800 p-5 space-y-3">
          <div className="flex items-center justify-between text-xs font-mono text-slate-400 tabular-nums">
            <span>핵심 단서 {report.keyCluesFound} / {report.totalKeyClues} 발견</span>
            <span>총 핀 {report.pinnedCount}건 · 오답 {report.wrongAttempts}회 · 힌트 {report.hintsUsed}회</span>
          </div>
          {report.missedKeyLabels.length > 0 && (
            <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-3 text-xs text-slate-300 space-y-1">
              <div className="font-semibold text-amber-300">놓친 재밌는 핵심 단서</div>
              <ul className="list-disc list-inside space-y-0.5 text-slate-400">
                {report.missedKeyLabels.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="rounded-2xl bg-[#0b1628] border border-sky-500/30 p-5 space-y-2.5">
          <div className="flex items-center gap-2 text-sm font-bold text-sky-300">
            <ShieldCheck className="w-4 h-4" />
            <span>{episode.takeaway.title}</span>
          </div>
          <ul className="space-y-1.5 text-xs sm:text-sm text-slate-300 leading-relaxed list-disc list-inside">
            {episode.takeaway.points.map((pt) => (
              <li key={pt}>{pt}</li>
            ))}
          </ul>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <div className="text-xs font-mono text-slate-400">
            누적 등급: LV.{rank.level} {rank.title} ({totalXp} XP)
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onReplay}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs sm:text-sm font-semibold text-white cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-4 h-4" />
              <span>다시 수사하기</span>
            </button>
            {hasNext && (
              <button
                type="button"
                onClick={onNextEpisode}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#10f48a] hover:bg-[#38ff9f] text-[#05100b] text-xs sm:text-sm font-bold cursor-pointer whitespace-nowrap shrink-0"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>다음 에피소드</span>
              </button>
            )}
            <button
              type="button"
              onClick={onReturnTitle}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/50 text-sky-200 text-xs sm:text-sm font-semibold cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>타이틀로</span>
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}

interface ArchiveScreenProps {
  archive: Record<string, ArchiveEntry>;
  totalXp: number;
  onPlayEpisode: (episodeId: string) => void;
  onBack: () => void;
}

export function ArchiveScreen({ archive, totalXp, onPlayEpisode, onBack }: ArchiveScreenProps) {
  const rank = getInvestigatorRank(totalXp);

  return (
    <main className="min-h-screen bg-[#050911] text-slate-100 py-8 px-5 sm:px-8">
      <div className="max-w-5xl mx-auto space-y-6 animate-panel-in">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-sm text-slate-300 hover:text-white cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>타이틀로</span>
          </button>
          <span className="text-xs font-mono text-[#10f48a] tabular-nums">
            LV.{rank.level} {rank.title} · {totalXp} XP
          </span>
        </div>

        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
            사건 아카이브
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            해결한 에피소드의 최고 등급과 점수를 확인하고 언제든 다시 플레이하세요.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {EPISODES.map((ep) => {
            const entry = archive[ep.id];
            const culprit = CHARACTERS[ep.culpritId];
            return (
              <div
                key={ep.id}
                className="rounded-2xl bg-[#091221] border border-slate-800 p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-sky-400">{ep.code}</span>
                    {entry?.cleared ? (
                      <span className="inline-flex items-center gap-1 text-[#10f48a]">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        해결됨 ({entry.clearsCount}회)
                      </span>
                    ) : (
                      <span className="text-slate-500">미해결</span>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    {entry?.cleared ? (
                      <img
                        src={culprit.portraitUrl}
                        alt={culprit.name}
                        className="w-12 h-14 rounded-lg object-cover object-top border border-slate-700"
                      />
                    ) : (
                      <div className="w-12 h-14 rounded-lg bg-slate-900 border border-dashed border-slate-700 flex items-center justify-center text-slate-500 font-mono text-lg font-bold">
                        ?
                      </div>
                    )}
                    <div className="min-w-0">
                      <h2 className="text-base font-bold text-white leading-snug">{ep.title}</h2>
                      <div className="text-xs text-slate-400 mt-0.5">{ep.themeTag}</div>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
                  <div className="text-xs font-mono tabular-nums text-slate-300">
                    {entry?.cleared ? `${entry.bestGrade}등급 · ${entry.bestScore}점` : '기록 없음'}
                  </div>
                  <button
                    type="button"
                    onClick={() => onPlayEpisode(ep.id)}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-sky-500/25 border border-slate-700 hover:border-sky-400/60 text-xs font-semibold text-white cursor-pointer"
                  >
                    {entry?.cleared ? '다시 보기' : '시작하기'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </main>
  );
}

interface GuideScreenProps {
  onBack: () => void;
  onStart: () => void;
}

export function GuideScreen({ onBack, onStart }: GuideScreenProps) {
  return (
    <main className="min-h-screen bg-[#050911] text-slate-100 py-8 px-5 sm:px-8">
      <div className="max-w-4xl mx-auto space-y-6 animate-panel-in">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm text-slate-300 hover:text-white cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>타이틀로</span>
        </button>

        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
            플레이 가이드
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            강제 체크리스트는 없습니다. 실제 스마트폰을 뒤지듯 자유롭게 탐색하고 직접 심문하세요.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              icon: Sparkles,
              title: '1. 인물 대화',
              body: '사건 직후 당사자들과 얼굴을 맞대고 대화합니다. 모든 용의자의 말이 진짜일 수도, 꾸며낸 변명일 수도 있습니다.',
            },
            {
              icon: Smartphone,
              title: '2. 암호화 폰 탐색',
              body: '세 사람 모두 수상한 흔적과 거짓 단서를 품고 있습니다. 브라우저와 최근 삭제된 기록은 사칙연산 4문제를 풀어 복호화하고, 결정적 단서에 [단서 핀]을 꽂으세요.',
            },
            {
              icon: Gavel,
              title: '3. 진범 지목 & 다중 증언 심문',
              body: '먼저 진짜 범인을 직접 지목한 뒤, 여러 증언 중 모순이 숨은 문장을 골라 [추궁하기]와 [증거 제시]로 무너뜨리세요.',
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.title}
                className="rounded-2xl bg-[#091221] border border-slate-800 p-5 space-y-3"
              >
                <Icon className="w-6 h-6 text-[#10f48a]" />
                <h2 className="text-base font-bold text-white">{card.title}</h2>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{card.body}</p>
              </div>
            );
          })}
        </div>

        <div className="rounded-2xl bg-[#091221] border border-slate-800 p-5 space-y-2 text-xs sm:text-sm text-slate-300">
          <div className="font-bold text-white flex items-center gap-2">
            <Pin className="w-4 h-4 text-sky-400" />
            <span>점수 기준 (100점 만점)</span>
          </div>
          <p className="text-slate-400">
            반박·추리 성공 50점 · 핵심 단서 발굴 25점 · 남은 신뢰도 15점 · 힌트 절약 10점 (S ≥ 95 · A ≥ 85 · B ≥ 70 · C ≥ 50 · D &lt; 50)
          </p>
        </div>

        <button
          type="button"
          onClick={onStart}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#10f48a] hover:bg-[#38ff9f] text-[#05100b] font-bold text-sm cursor-pointer"
        >
          <Play className="w-4 h-4 fill-current" />
          <span>에피소드 선택하러 가기</span>
        </button>
      </div>
    </main>
  );
}
