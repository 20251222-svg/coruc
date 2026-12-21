import type { CharacterId, EpisodeMode } from './types.ts';

export type MathOperator = '+' | '-' | '×' | '÷';
export type LockGateType = 'browser' | 'trash';

export interface MathQuestion {
  id: string;
  operator: MathOperator;
  expression: string;
  answer: number;
}

export const MATH_QUESTION_COUNT = 4;
export const MAX_MATH_MISTAKES = 3;

function randInt(min: number, max: number, rng: () => number): number {
  return min + Math.floor(rng() * (max - min + 1));
}

function shuffle<T>(items: T[], rng: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function buildQuestion(
  op: MathOperator,
  mode: EpisodeMode,
  idx: number,
  rng: () => number,
): MathQuestion {
  const hard = mode === 'CHALLENGE';

  if (op === '+') {
    const a = randInt(hard ? 48 : 17, hard ? 149 : 68, rng);
    const b = randInt(hard ? 37 : 13, hard ? 129 : 54, rng);
    return {
      id: `q_${idx}_add`,
      operator: '+',
      expression: `${a} + ${b}`,
      answer: a + b,
    };
  }

  if (op === '-') {
    const a = randInt(hard ? 95 : 46, hard ? 210 : 120, rng);
    const b = randInt(hard ? 32 : 14, Math.min(a - 9, hard ? 115 : 65), rng);
    return {
      id: `q_${idx}_sub`,
      operator: '-',
      expression: `${a} - ${b}`,
      answer: a - b,
    };
  }

  if (op === '×') {
    const a = randInt(hard ? 11 : 6, hard ? 19 : 14, rng);
    const b = randInt(hard ? 6 : 4, hard ? 12 : 9, rng);
    return {
      id: `q_${idx}_mul`,
      operator: '×',
      expression: `${a} × ${b}`,
      answer: a * b,
    };
  }

  // Division always produces a clean positive integer quotient
  const divisor = randInt(hard ? 6 : 4, hard ? 14 : 9, rng);
  const quotient = randInt(hard ? 7 : 5, hard ? 18 : 14, rng);
  const dividend = divisor * quotient;
  return {
    id: `q_${idx}_div`,
    operator: '÷',
    expression: `${dividend} ÷ ${divisor}`,
    answer: quotient,
  };
}

/**
 * Generates exactly 4 mental-math problems covering +, -, ×, ÷ in randomized order.
 */
export function generateMathPuzzle(
  mode: EpisodeMode = 'STORY',
  rng: () => number = Math.random,
): MathQuestion[] {
  const ops = shuffle<MathOperator>(['+', '-', '×', '÷'], rng);
  return ops.slice(0, MATH_QUESTION_COUNT).map((op, idx) => buildQuestion(op, mode, idx, rng));
}

export function verifyMathAnswer(question: MathQuestion, rawInput: string): boolean {
  const trimmed = rawInput.trim();
  if (!/^-?\d+$/.test(trimmed)) return false;
  return Number.parseInt(trimmed, 10) === question.answer;
}

export function makeGateKey(ownerId: CharacterId, gate: LockGateType): string {
  return `${ownerId}:${gate}`;
}

export function isGateUnlocked(
  unlockedGates: string[],
  ownerId: CharacterId,
  gate: LockGateType,
): boolean {
  return unlockedGates.includes(makeGateKey(ownerId, gate));
}

export function unlockGate(
  unlockedGates: string[],
  ownerId: CharacterId,
  gate: LockGateType,
): string[] {
  const key = makeGateKey(ownerId, gate);
  return unlockedGates.includes(key) ? unlockedGates : [...unlockedGates, key];
}
