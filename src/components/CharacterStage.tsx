import { CHARACTERS, CHARACTER_ORDER } from '../game/episodes.ts';
import type { CharacterId, Expression } from '../game/types.ts';

interface CharacterStageProps {
  mode: 'cast' | 'solo';
  castIds?: CharacterId[];
  activeSpeaker?: CharacterId | 'narrator' | 'player';
  soloCharacterId?: CharacterId;
  expression?: Expression;
  shakeKey?: number;
}

const EXPRESSION_META: Record<
  Expression,
  { label: string; ringClass: string; badgeClass: string; imgFilter: string }
> = {
  neutral: {
    label: '',
    ringClass: 'ring-sky-400/35',
    badgeClass: 'bg-slate-900/90 text-slate-200 border-slate-700',
    imgFilter: 'brightness-100 contrast-100',
  },
  smug: {
    label: '여유',
    ringClass: 'ring-sky-400/65',
    badgeClass: 'bg-sky-950/95 text-sky-300 border-sky-400/50',
    imgFilter: 'brightness-105 contrast-105',
  },
  flustered: {
    label: '당황!',
    ringClass: 'ring-amber-400/80',
    badgeClass: 'bg-amber-950/95 text-amber-300 border-amber-400/60',
    imgFilter: 'brightness-105 saturate-110',
  },
  sweat: {
    label: '흔들림',
    ringClass: 'ring-rose-300/75',
    badgeClass: 'bg-rose-950/95 text-rose-200 border-rose-400/50',
    imgFilter: 'brightness-95 contrast-105 saturate-90',
  },
  confess: {
    label: '고백',
    ringClass: 'ring-emerald-400/80',
    badgeClass: 'bg-emerald-950/95 text-emerald-300 border-emerald-400/60',
    imgFilter: 'brightness-90 contrast-105 saturate-75',
  },
};

export function CharacterStage({
  mode,
  castIds,
  activeSpeaker,
  soloCharacterId,
  expression = 'neutral',
  shakeKey = 0,
}: CharacterStageProps) {
  if (mode === 'solo' && soloCharacterId) {
    const ch = CHARACTERS[soloCharacterId];
    const meta = EXPRESSION_META[expression];
    return (
      <div
        key={`${soloCharacterId}-${shakeKey}`}
        className={`relative flex items-end justify-center h-full ${shakeKey > 0 ? 'animate-vn-shake' : ''}`}
      >
        <div
          className="relative w-[248px] sm:w-[310px] md:w-[360px] aspect-[3/4] rounded-2xl overflow-hidden shadow-[0_28px_70px_rgba(0,0,0,0.65)] ring-2 transition-all duration-300"
          style={{
            boxShadow: `0 24px 64px rgba(0,0,0,0.68), 0 0 42px ${ch.accentColor}26`,
          }}
        >
          <img
            src={ch.portraitUrl}
            alt={ch.name}
            className={`w-full h-full object-cover object-top transition-all duration-300 ${meta.imgFilter}`}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#060b14] via-transparent to-transparent opacity-60 pointer-events-none" />
          <div className={`absolute inset-0 rounded-2xl ring-2 pointer-events-none ${meta.ringClass}`} />

          {meta.label && (
            <div
              className={`absolute top-3.5 right-3.5 px-3 py-1.5 rounded-lg border text-xs sm:text-sm font-extrabold tracking-tight shadow-lg ${meta.badgeClass}`}
            >
              {meta.label}
            </div>
          )}

          <div className="absolute bottom-3 left-3.5 right-3.5 flex items-end justify-between">
            <div>
              <div className="text-base sm:text-lg font-bold text-white leading-tight">
                {ch.name}{' '}
                <span className="text-xs font-mono text-slate-300 font-normal">({ch.age})</span>
              </div>
              <div className="text-xs text-slate-300 font-mono">{ch.handle}</div>
            </div>
            <span className="text-[11px] text-slate-300/90 font-medium">{ch.role}</span>
          </div>
        </div>
      </div>
    );
  }

  const displayIds = castIds && castIds.length > 0 ? castIds : CHARACTER_ORDER.slice(0, 4);

  return (
    <div className="flex items-end justify-center gap-2 sm:gap-4 md:gap-5 h-full px-3 max-w-6xl mx-auto">
      {displayIds.map((id) => {
        const ch = CHARACTERS[id];
        const isActive = activeSpeaker === id;
        const meta = isActive ? EXPRESSION_META[expression] : EXPRESSION_META.neutral;

        return (
          <div
            key={id}
            className={`relative transition-all duration-300 ease-out ${
              displayIds.length >= 4
                ? isActive
                  ? 'w-[92px] sm:w-[162px] md:w-[205px] scale-100 opacity-100 z-20 -translate-y-1.5'
                  : activeSpeaker === 'narrator' || !activeSpeaker
                    ? 'w-[80px] sm:w-[144px] md:w-[182px] scale-[0.97] opacity-92 z-10'
                    : 'w-[74px] sm:w-[130px] md:w-[166px] scale-[0.92] opacity-42 z-10'
                : isActive
                  ? 'w-[116px] sm:w-[190px] md:w-[230px] scale-100 opacity-100 z-20 -translate-y-1.5'
                  : activeSpeaker === 'narrator' || !activeSpeaker
                    ? 'w-[100px] sm:w-[172px] md:w-[208px] scale-[0.97] opacity-92 z-10'
                    : 'w-[92px] sm:w-[156px] md:w-[188px] scale-[0.92] opacity-42 z-10'
            }`}
          >
            <div
              className={`relative aspect-[3/4] rounded-xl sm:rounded-2xl overflow-hidden shadow-2xl ring-2 transition-all duration-300 ${
                isActive ? meta.ringClass : 'ring-slate-700/40'
              }`}
              style={
                isActive
                  ? { boxShadow: `0 20px 48px rgba(0,0,0,0.6), 0 0 28px ${ch.accentColor}30` }
                  : undefined
              }
            >
              <img
                src={ch.portraitUrl}
                alt={ch.name}
                className={`w-full h-full object-cover object-top transition-all duration-300 ${
                  isActive ? meta.imgFilter : 'grayscale-[25%] brightness-75'
                }`}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#050911]/95 via-transparent to-transparent" />
              {isActive && meta.label && (
                <div
                  className={`absolute top-2 right-2 px-2 py-0.5 rounded border text-[10px] sm:text-xs font-bold ${meta.badgeClass}`}
                >
                  {meta.label}
                </div>
              )}
              <div className="absolute bottom-2 left-2 right-2">
                <div
                  className={`text-[11px] sm:text-sm font-bold leading-tight truncate ${
                    isActive ? 'text-white' : 'text-slate-300'
                  }`}
                >
                  {ch.name}
                  <span className="hidden sm:inline text-[11px] font-mono text-slate-400 font-normal ml-1">
                    {ch.age}
                  </span>
                </div>
                <div className="hidden sm:block text-[10px] font-mono text-slate-400 truncate">
                  {ch.handle}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
