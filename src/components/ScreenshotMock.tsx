import type { GalleryPhoto } from '../game/types.ts';

interface ScreenshotMockProps {
  type: GalleryPhoto['screenshotType'];
  zoomed?: boolean;
}

export function ScreenshotMock({ type, zoomed = false }: ScreenshotMockProps) {
  const heightClass = zoomed ? 'h-[360px] sm:h-[420px]' : 'h-[190px]';

  if (type === 'chat_edit') {
    return (
      <div className={`w-full ${heightClass} rounded-xl bg-[#0e1118] border border-rose-500/40 overflow-hidden flex flex-col font-mono text-[10px] sm:text-xs`}>
        <div className="px-3 py-1.5 bg-[#1b1218] border-b border-rose-500/30 flex items-center justify-between text-rose-300">
          <span>PhotoEditor · 레이어 2개 활성</span>
          <span>01:41</span>
        </div>
        <div className="flex-1 p-3 space-y-2.5 flex flex-col justify-center">
          <div className="rounded-lg bg-slate-800/80 border border-slate-700 p-2 text-slate-400">
            <div className="text-[9px] text-slate-500 mb-0.5">원본 레이어 (숨김됨)</div>
            <div>안건호: &ldquo;내가 먼저 미안하다고 말할게.&rdquo;</div>
          </div>
          <div className="rounded-lg bg-rose-950/60 border border-dashed border-rose-400 p-2 text-rose-200">
            <div className="text-[9px] text-rose-300 mb-0.5">합성 레이어 (자간 불일치)</div>
            <div>안건호: &ldquo;다들 위선자야, 꼴 보기 싫어.&rdquo;</div>
          </div>
        </div>
        <div className="px-3 py-1 bg-[#0a0d13] border-t border-slate-800 text-[10px] text-slate-500 flex justify-between">
          <span>내보내기: chat_edit_v1.png</span>
          <span>@zero_mask 업로드용</span>
        </div>
      </div>
    );
  }

  if (type === 'rooftop_frame') {
    return (
      <div className={`w-full ${heightClass} rounded-xl bg-[#0b1019] border border-amber-400/50 overflow-hidden flex flex-col font-mono text-[10px] sm:text-xs`}>
        <div className="px-3 py-1.5 bg-black/70 border-b border-slate-800 flex items-center justify-between text-amber-300">
          <span>CAM-04 · 옥상 비상구</span>
          <span className="tabular-nums">2025-03-02 02:32:14</span>
        </div>
        <div className="relative flex-1 bg-gradient-to-b from-[#131d2e] to-[#0a0f18] p-3 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 text-[10px]">
            <span className="px-2 py-0.5 rounded bg-emerald-950/85 border border-emerald-400/50 text-emerald-300">
              좌: 조우범 (박경리를 뒤로 감싸 방어)
            </span>
            <span className="px-2 py-0.5 rounded bg-rose-950/85 border border-rose-400/60 text-rose-300">
              우: 박우주 (머그컵 치켜듦)
            </span>
          </div>
          <svg viewBox="0 0 280 90" className="w-full flex-1 my-1 opacity-90" aria-label="옥상 대치 구도">
            <line x1="0" y1="80" x2="280" y2="80" stroke="#334155" strokeWidth="2" />
            {/* Gyeongri behind Wobum */}
            <circle cx="52" cy="40" r="8" fill="#38bdf8" opacity="0.85" />
            <rect x="44" y="49" width="16" height="30" rx="5" fill="#1e3a5f" />
            {/* Wobum shielding */}
            <circle cx="84" cy="36" r="9" fill="#10f48a" />
            <rect x="73" y="46" width="22" height="33" rx="6" fill="#0f2f24" />
            <line x1="95" y1="54" x2="115" y2="48" stroke="#10f48a" strokeWidth="3" strokeLinecap="round" />
            {/* Wooju raising mug */}
            <circle cx="204" cy="37" r="9" fill="#f59e0b" />
            <rect x="193" y="47" width="22" height="32" rx="6" fill="#3b2610" />
            <line x1="193" y1="53" x2="170" y2="28" stroke="#f59e0b" strokeWidth="3" strokeLinecap="round" />
            <rect x="160" y="18" width="11" height="12" rx="2" fill="#f43f5e" />
          </svg>
          <div className="text-[10px] text-amber-200 bg-black/55 px-2.5 py-1 rounded flex justify-between">
            <span>선제 위협 행동 판별됨</span>
            <span>원본 타임코드 일치</span>
          </div>
        </div>
      </div>
    );
  }

  if (type === 'obs_overlap') {
    return (
      <div className={`w-full ${heightClass} rounded-xl bg-[#111827] border border-slate-700 overflow-hidden flex flex-col font-mono text-[10px] sm:text-xs`}>
        <div className="flex items-center justify-between px-3 py-1.5 bg-[#0a0f1a] border-b border-slate-800 text-slate-400">
          <span>OBS Studio 30.1 · Scene #2</span>
          <span className="text-rose-400 font-bold">● LIVE 00:01</span>
        </div>
        <div className="relative flex-1 bg-slate-900 p-3 flex flex-col justify-between">
          <div className="rounded-lg border border-sky-500/40 bg-sky-950/30 p-2.5 text-sky-200">
            <div className="font-bold">합방 게임 화면 (창 캡처 중)</div>
          </div>
          <div className="rounded-lg border-2 border-amber-400 bg-[#1a1523] p-2.5 shadow-xl">
            <div className="text-amber-300 font-bold">Discord · 비밀 초대창</div>
            <div className="mt-1 px-2 py-1 rounded bg-black/50 text-[#10f48a] truncate">
              cloud.nightshift.example/s/secret-ep4?dl=1
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (type === 'review_crop') {
    return (
      <div className={`w-full ${heightClass} rounded-xl bg-[#181310] border border-teal-400/40 overflow-hidden relative flex flex-col justify-between p-3`}>
        <div className="flex items-center justify-between text-[10px] sm:text-xs font-mono text-slate-300">
          <span className="bg-black/60 px-2 py-0.5 rounded">timestamp_patch.png</span>
          <span className="bg-black/60 px-2 py-0.5 rounded text-teal-300">EXIF 03:13</span>
        </div>
        <div className="my-auto mx-auto w-[85%] h-[55%] rounded-lg bg-[#2f231b] border border-[#594435] relative shadow-inner flex items-center justify-center overflow-hidden">
          <div className="w-[78%] h-[55%] rounded bg-[#0c1421] border border-teal-500/40 p-2 font-mono text-[9px] sm:text-[10px] text-teal-300 flex flex-col justify-center">
            <div>$ touch -d &quot;2025-03-19 04:00&quot;</div>
            <div className="text-slate-400 mt-0.5">&gt; target: competitor_draft.psd</div>
          </div>
          <svg
            viewBox="0 0 40 40"
            className="w-8 h-8 sm:w-10 sm:h-10 absolute bottom-2 right-2 drop-shadow-[0_0_8px_rgba(56,189,248,0.85)]"
            aria-label="하늘색 초승달 스티커"
          >
            <path
              d="M27 7a13 13 0 1 0 0 26 10 10 0 1 1 0-26z"
              fill="#38bdf8"
              stroke="#e0f2fe"
              strokeWidth="1.5"
            />
          </svg>
        </div>
        <div className="text-[10px] sm:text-xs text-sky-300 font-mono bg-black/55 px-2.5 py-1 rounded flex justify-between">
          <span>오른쪽 아래 하늘색 초승달 스티커 일치</span>
          <span>iPhone 15 Pro</span>
        </div>
      </div>
    );
  }

  if (type === 'ramyun_timer') {
    return (
      <div className={`w-full ${heightClass} rounded-xl bg-[#0d1420] border border-slate-700 overflow-hidden flex flex-col items-center justify-center gap-2 p-4`}>
        <div className="text-xs font-mono text-amber-400">야식 라면 타이머</div>
        <div className="font-mono text-4xl sm:text-5xl font-bold text-white tabular-nums tracking-wider">
          03:40
        </div>
      </div>
    );
  }

  if (type === 'palette_check') {
    return (
      <div className={`w-full ${heightClass} rounded-xl bg-[#0c1322] border border-slate-700 overflow-hidden p-4 flex flex-col justify-between`}>
        <div className="text-xs font-mono text-slate-300">Exhibit Color Study</div>
        <div className="grid grid-cols-4 gap-2 my-3">
          <div className="h-16 rounded-lg bg-[#09101d] border border-slate-700" />
          <div className="h-16 rounded-lg bg-[#2dd4bf]" />
          <div className="h-16 rounded-lg bg-[#f472b6]" />
          <div className="h-16 rounded-lg bg-[#a78bfa]" />
        </div>
        <div className="text-[11px] font-mono text-slate-400">2025.01.12 · 원본 PSD 컬러 기록</div>
      </div>
    );
  }

  return (
    <div className={`w-full ${heightClass} rounded-xl bg-[#101828] border border-slate-700 overflow-hidden p-4 flex flex-col items-center justify-center text-center gap-2`}>
      <div className="text-xs font-mono text-sky-400">MEME DRAFT</div>
      <div className="text-lg font-extrabold text-white">&ldquo;밤샘 후 작업실&rdquo;</div>
    </div>
  );
}
