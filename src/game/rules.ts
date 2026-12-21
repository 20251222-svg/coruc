import type {
  ActiveSession,
  ArchiveEntry,
  CharacterId,
  EpisodeData,
  EpisodeMode,
  EpisodeReport,
  GradeLetter,
  PersistedState,
  PinnableCatalogItem,
  PinnedClue,
  ScoreBreakdown,
} from './types.ts';

export const MODE_CONFIG: Record<
  EpisodeMode,
  {
    label: string;
    subtitle: string;
    maxTrust: number;
    maxHints: number;
    timed: boolean;
    badge: string;
  }
> = {
  STORY: {
    label: '스토리 모드',
    subtitle: '시간 제한 없음 · 신뢰도 4칸 · 힌트 2회 · 보안 복호화 포함',
    maxTrust: 4,
    maxHints: 2,
    timed: false,
    badge: '일반 추리',
  },
  CHALLENGE: {
    label: '챌린지 모드',
    subtitle: '제한 시간 적용 · 신뢰도 3칸 · 힌트 1회 · 고난도 연산',
    maxTrust: 3,
    maxHints: 1,
    timed: true,
    badge: '하드코어',
  },
};

export function createInitialPersistedState(): PersistedState {
  return {
    version: 4,
    totalXp: 0,
    muted: false,
    archive: {},
    activeSession: null,
  };
}

export function createFreshSession(
  episode: EpisodeData,
  mode: EpisodeMode,
  nowMs: number = Date.now(),
): ActiveSession {
  const cfg = MODE_CONFIG[mode];
  return {
    episodeId: episode.id,
    mode,
    screen: 'opening',
    dialogueIndex: 0,
    activePhoneId: episode.suspectIds[0],
    activeApp: 'home',
    pinnedClues: [],
    unlockedNoteIds: [],
    unlockedGates: [],
    inspectedItemIds: [],
    culpritConfirmed: false,
    phaseIndex: 0,
    statementIndex: 0,
    unlockedStatementIds: [],
    pressedStatementIds: [],
    trust: cfg.maxTrust,
    maxTrust: cfg.maxTrust,
    wrongAttempts: 0,
    hintsUsed: 0,
    remainingSeconds: episode.challengeSeconds,
    startedAt: nowMs,
  };
}

export function checkCulpritAccusation(
  culpritId: CharacterId,
  accusedId: CharacterId,
): boolean {
  return culpritId === accusedId;
}

export function getGradeFromScore(score: number): GradeLetter {
  if (score >= 95) return 'S';
  if (score >= 85) return 'A';
  if (score >= 70) return 'B';
  if (score >= 50) return 'C';
  return 'D';
}

export function getInvestigatorRank(totalXp: number): {
  level: number;
  title: string;
  nextXp: number;
} {
  if (totalXp >= 450) {
    return { level: 5, title: '심야 수사반장', nextXp: 600 };
  }
  if (totalXp >= 300) {
    return { level: 4, title: '디지털 감식 에이스', nextXp: 450 };
  }
  if (totalXp >= 180) {
    return { level: 3, title: 'SNS 단서 추적관', nextXp: 300 };
  }
  if (totalXp >= 80) {
    return { level: 2, title: '야간 수습 수사관', nextXp: 180 };
  }
  return { level: 1, title: '신입 폰 분석가', nextXp: 80 };
}

export function formatClock(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function collectEpisodeClueCatalog(
  episode: EpisodeData,
  characterNames: Record<CharacterId, string>,
): PinnableCatalogItem[] {
  const items: PinnableCatalogItem[] = [];
  const ownerIds: CharacterId[] = episode.suspectIds;

  for (const ownerId of ownerIds) {
    const phone = episode.phones[ownerId];
    if (!phone) continue;
    const ownerName = characterNames[ownerId];

    for (const thread of phone.chats) {
      for (const msg of thread.messages) {
        if (msg.pinnable) {
          items.push({
            clueId: msg.pinnable.clueId,
            ownerId,
            ownerName,
            app: 'messages',
            title: msg.pinnable.label,
            snippet: msg.pinnable.snippet,
            timestamp: msg.time,
            isKey: Boolean(msg.pinnable.isKey),
          });
        }
      }
    }

    for (const photo of phone.photos) {
      items.push({
        clueId: photo.clueId,
        ownerId,
        ownerName,
        app: 'gallery',
        title: photo.title,
        snippet: photo.caption,
        timestamp: photo.capturedAt,
        isKey: Boolean(photo.isKey),
      });
    }

    for (const memo of phone.voiceMemos) {
      items.push({
        clueId: memo.clueId,
        ownerId,
        ownerName,
        app: 'voice',
        title: memo.title,
        snippet: memo.highlightLabel,
        timestamp: memo.recordedAt,
        isKey: Boolean(memo.isKey),
      });
    }

    for (const entry of phone.browserHistory) {
      items.push({
        clueId: entry.clueId,
        ownerId,
        ownerName,
        app: 'browser',
        title: entry.title,
        snippet: entry.snippet,
        timestamp: entry.time,
        isKey: Boolean(entry.isKey),
      });
    }

    for (const note of phone.notes) {
      items.push({
        clueId: note.clueId,
        ownerId,
        ownerName,
        app: 'notes',
        title: note.title,
        snippet: note.body.replace(/\s+/g, ' ').slice(0, 72),
        timestamp: note.updatedAt,
        isKey: Boolean(note.isKey),
      });
    }

    for (const log of phone.logs) {
      items.push({
        clueId: log.clueId,
        ownerId,
        ownerName,
        app: 'logs',
        title: log.title,
        snippet: log.detail,
        timestamp: log.time,
        isKey: Boolean(log.isKey),
      });
    }
  }

  return items;
}

export function verifyNotePin(expectedPin: string | undefined, enteredPin: string): boolean {
  if (!expectedPin) return true;
  return enteredPin.trim() === expectedPin.trim();
}

export function checkContradiction(
  contradictionClueIds: string[] | undefined,
  presentedClueId: string,
): boolean {
  if (!contradictionClueIds || contradictionClueIds.length === 0) return false;
  return contradictionClueIds.includes(presentedClueId);
}

export function togglePinnedClue(
  current: PinnedClue[],
  clue: PinnedClue,
): { next: PinnedClue[]; added: boolean } {
  const exists = current.some((item) => item.clueId === clue.clueId);
  if (exists) {
    return {
      next: current.filter((item) => item.clueId !== clue.clueId),
      added: false,
    };
  }
  return {
    next: [...current, clue],
    added: true,
  };
}

export function countKeyCluesFound(
  keyClueIds: string[],
  pinnedClues: PinnedClue[],
): { found: number; total: number; missedIds: string[] } {
  const pinnedSet = new Set(pinnedClues.map((c) => c.clueId));
  const missedIds = keyClueIds.filter((id) => !pinnedSet.has(id));
  return {
    found: keyClueIds.length - missedIds.length,
    total: keyClueIds.length,
    missedIds,
  };
}

export function calculateScoreBreakdown(params: {
  cleared: boolean;
  keyCluesFound: number;
  totalKeyClues: number;
  trustRemaining: number;
  maxTrust: number;
  hintsUsed: number;
  wrongAttempts: number;
}): ScoreBreakdown {
  const {
    cleared,
    keyCluesFound,
    totalKeyClues,
    trustRemaining,
    maxTrust,
    hintsUsed,
    wrongAttempts,
  } = params;

  const deductionBase = cleared ? 50 : Math.max(0, 15 - wrongAttempts * 5);
  const deductionPenalty = cleared ? Math.min(18, wrongAttempts * 6) : 0;
  const deduction = Math.max(0, deductionBase - deductionPenalty);

  const evidenceRatio =
    totalKeyClues > 0 ? Math.min(1, keyCluesFound / totalKeyClues) : 1;
  const evidence = Math.round(evidenceRatio * 25);

  const trustRatio = maxTrust > 0 ? Math.max(0, trustRemaining / maxTrust) : 0;
  const trust = cleared ? Math.round(trustRatio * 15) : Math.round(trustRatio * 6);

  const hints = Math.max(0, 10 - hintsUsed * 3);

  const total = Math.max(0, Math.min(100, deduction + evidence + trust + hints));
  return { deduction, evidence, trust, hints, total };
}

export function buildEpisodeReport(params: {
  episode: EpisodeData;
  session: ActiveSession;
  cleared: boolean;
  timedOut: boolean;
  characterNames: Record<CharacterId, string>;
  nowMs?: number;
}): EpisodeReport {
  const { episode, session, cleared, timedOut, characterNames, nowMs = Date.now() } = params;
  const keyCheck = countKeyCluesFound(episode.keyClueIds, session.pinnedClues);
  const catalog = collectEpisodeClueCatalog(episode, characterNames);
  const labelMap = new Map(catalog.map((item) => [item.clueId, `${item.ownerName} · ${item.title}`]));
  const missedKeyLabels = keyCheck.missedIds.map((id) => labelMap.get(id) ?? id);

  const breakdown = calculateScoreBreakdown({
    cleared,
    keyCluesFound: keyCheck.found,
    totalKeyClues: keyCheck.total,
    trustRemaining: session.trust,
    maxTrust: session.maxTrust,
    hintsUsed: session.hintsUsed,
    wrongAttempts: session.wrongAttempts,
  });

  const elapsedSeconds = Math.max(
    1,
    episode.challengeSeconds > session.remainingSeconds && MODE_CONFIG[session.mode].timed
      ? episode.challengeSeconds - session.remainingSeconds
      : Math.round((nowMs - session.startedAt) / 1000),
  );

  return {
    episodeId: episode.id,
    mode: session.mode,
    cleared,
    timedOut,
    grade: getGradeFromScore(breakdown.total),
    breakdown,
    keyCluesFound: keyCheck.found,
    totalKeyClues: keyCheck.total,
    pinnedCount: session.pinnedClues.length,
    trustRemaining: session.trust,
    maxTrust: session.maxTrust,
    hintsUsed: session.hintsUsed,
    wrongAttempts: session.wrongAttempts,
    elapsedSeconds,
    missedKeyLabels,
  };
}

export function upsertArchive(
  current: Record<string, ArchiveEntry>,
  report: EpisodeReport,
  nowIso: string = new Date().toISOString(),
): Record<string, ArchiveEntry> {
  const prev = current[report.episodeId];
  const bestScore = prev ? Math.max(prev.bestScore, report.breakdown.total) : report.breakdown.total;
  const bestGrade = getGradeFromScore(bestScore);
  const cleared = Boolean(prev?.cleared || report.cleared);
  const clearsCount = (prev?.clearsCount ?? 0) + (report.cleared ? 1 : 0);

  return {
    ...current,
    [report.episodeId]: {
      episodeId: report.episodeId,
      bestScore,
      bestGrade,
      lastMode: report.mode,
      cleared,
      clearsCount,
      lastClearedAt: nowIso,
    },
  };
}
