import { createInitialPersistedState } from './rules.ts';
import type { PersistedState } from './types.ts';

export const STORAGE_KEY = 'night_shift_forensics_v4';

export function loadPersistedState(): PersistedState {
  if (typeof window === 'undefined') return createInitialPersistedState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialPersistedState();
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    if (!parsed || parsed.version !== 4) {
      return createInitialPersistedState();
    }
    return {
      version: 4,
      totalXp: typeof parsed.totalXp === 'number' ? parsed.totalXp : 0,
      muted: Boolean(parsed.muted),
      archive: parsed.archive && typeof parsed.archive === 'object' ? parsed.archive : {},
      activeSession: parsed.activeSession
        ? {
            ...parsed.activeSession,
            unlockedGates: Array.isArray(parsed.activeSession.unlockedGates)
              ? parsed.activeSession.unlockedGates
              : [],
            culpritConfirmed: Boolean(parsed.activeSession.culpritConfirmed),
          }
        : null,
    };
  } catch {
    return createInitialPersistedState();
  }
}

export function savePersistedState(state: PersistedState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota/storage errors
  }
}

export function clearPersistedState(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
}
