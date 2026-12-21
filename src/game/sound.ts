import type { AudioPattern } from './types.ts';

let sharedCtx: AudioContext | null = null;
let activeMemoTimers: number[] = [];
let activeMemoNodes: AudioNode[] = [];

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedCtx) {
    sharedCtx = new Ctx();
  }
  if (sharedCtx.state === 'suspended') {
    sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

function playTone(
  freq: number,
  durationSec: number,
  type: OscillatorType = 'sine',
  volume = 0.05,
  delaySec = 0,
  endFreq?: number,
) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + delaySec;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + durationSec);
  }
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(volume, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + durationSec + 0.02);
}

function playNoiseBurst(durationSec: number, filterFreq: number, volume = 0.04, delaySec = 0) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + delaySec;
  const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * durationSec));
  const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < sampleCount; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(filterFreq, now);
  filter.Q.setValueAtTime(1.8, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(volume, now + 0.006);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

  source.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  source.start(now);
  source.stop(now + durationSec + 0.02);
}

export function playSfx(
  kind:
    | 'click'
    | 'typeTick'
    | 'pin'
    | 'unpin'
    | 'unlock'
    | 'press'
    | 'objectionSuccess'
    | 'objectionFail'
    | 'hint'
    | 'complete'
    | 'shutter',
  muted: boolean,
) {
  if (muted) return;
  try {
    switch (kind) {
      case 'click':
        playTone(620, 0.05, 'triangle', 0.035);
        break;
      case 'typeTick':
        playTone(900 + Math.random() * 220, 0.018, 'square', 0.009);
        break;
      case 'pin':
        playTone(660, 0.08, 'sine', 0.05, 0);
        playTone(990, 0.11, 'sine', 0.05, 0.055);
        break;
      case 'unpin':
        playTone(460, 0.08, 'triangle', 0.035, 0, 310);
        break;
      case 'unlock':
        playTone(523, 0.08, 'sine', 0.05, 0);
        playTone(659, 0.08, 'sine', 0.05, 0.07);
        playTone(1046, 0.16, 'sine', 0.055, 0.14);
        break;
      case 'press':
        playTone(392, 0.12, 'sawtooth', 0.035, 0, 523);
        break;
      case 'objectionSuccess':
        playTone(523, 0.12, 'triangle', 0.07, 0);
        playTone(659, 0.14, 'triangle', 0.07, 0.08);
        playTone(784, 0.16, 'triangle', 0.075, 0.16);
        playTone(1046, 0.32, 'sine', 0.08, 0.24);
        break;
      case 'objectionFail':
        playTone(230, 0.16, 'sawtooth', 0.05, 0, 170);
        playTone(165, 0.24, 'sawtooth', 0.045, 0.12, 120);
        break;
      case 'hint':
        playTone(740, 0.09, 'sine', 0.045, 0);
        playTone(880, 0.12, 'sine', 0.045, 0.08);
        break;
      case 'complete':
        playTone(523, 0.14, 'sine', 0.06, 0);
        playTone(659, 0.14, 'sine', 0.06, 0.1);
        playTone(784, 0.16, 'sine', 0.06, 0.2);
        playTone(1046, 0.38, 'triangle', 0.065, 0.32);
        break;
      case 'shutter':
        playNoiseBurst(0.055, 2200, 0.07, 0);
        playTone(190, 0.06, 'triangle', 0.03, 0.02);
        break;
    }
  } catch {
    // Ignore audio errors in restricted headless environments
  }
}

export function stopVoiceMemoPreview() {
  for (const id of activeMemoTimers) {
    window.clearTimeout(id);
    window.clearInterval(id);
  }
  activeMemoTimers = [];
  for (const node of activeMemoNodes) {
    try {
      node.disconnect();
    } catch {
      // Ignore disconnect errors
    }
  }
  activeMemoNodes = [];
}

export function startVoiceMemoPreview(
  pattern: AudioPattern,
  durationSec: number,
  muted: boolean,
  onTick: (elapsedSec: number) => void,
  onDone: () => void,
) {
  stopVoiceMemoPreview();
  const startedAt = Date.now();
  const playDurationMs = Math.min(durationSec * 1000, 12000);

  const tickId = window.setInterval(() => {
    const elapsed = (Date.now() - startedAt) / 1000;
    const mapped = Math.min(durationSec, elapsed * (durationSec / Math.max(1, playDurationMs / 1000)));
    onTick(mapped);
    if (Date.now() - startedAt >= playDurationMs) {
      stopVoiceMemoPreview();
      onDone();
    }
  }, 80);
  activeMemoTimers.push(tickId);

  if (muted) return;

  try {
    const ctx = getCtx();
    if (!ctx) return;

    if (pattern === 'keyboard') {
      // Subtle mechanical blue-switch clacks + soft rain hiss
      const clackId = window.setInterval(() => {
        playNoiseBurst(0.028, 2800 + Math.random() * 900, 0.05);
        playTone(1450 + Math.random() * 350, 0.015, 'triangle', 0.02, 0.008);
      }, 210);
      activeMemoTimers.push(clackId);
    } else if (pattern === 'discord') {
      // Discord-style two-note ping amidst whispered tones
      playTone(587, 0.09, 'sine', 0.06, 0.25);
      playTone(880, 0.14, 'sine', 0.065, 0.34);
      const pingId = window.setInterval(() => {
        playTone(587, 0.08, 'sine', 0.055, 0);
        playTone(880, 0.13, 'sine', 0.06, 0.085);
      }, 2800);
      activeMemoTimers.push(pingId);
    } else if (pattern === 'rain') {
      // Soft rain burst + wall clock tick-tock
      const rainId = window.setInterval(() => {
        playNoiseBurst(0.28, 950, 0.025);
      }, 260);
      const tickTockId = window.setInterval(() => {
        playTone(1120, 0.022, 'square', 0.02);
      }, 950);
      activeMemoTimers.push(rainId, tickTockId);
    } else if (pattern === 'cafe') {
      const chordId = window.setInterval(() => {
        playTone(330, 0.38, 'sine', 0.025, 0);
        playTone(415, 0.38, 'sine', 0.022, 0.06);
        playTone(494, 0.42, 'sine', 0.02, 0.12);
      }, 1500);
      activeMemoTimers.push(chordId);
    } else if (pattern === 'stream') {
      const beepId = window.setInterval(() => {
        playTone(720, 0.07, 'sine', 0.03, 0);
        playTone(840, 0.09, 'sine', 0.03, 0.12);
      }, 1300);
      activeMemoTimers.push(beepId);
    } else if (pattern === 'microwave') {
      playNoiseBurst(0.3, 420, 0.02, 0);
      const dingId = window.setTimeout(() => {
        playTone(1568, 0.25, 'sine', 0.055, 0);
      }, 2200);
      activeMemoTimers.push(dingId);
    }
  } catch {
    // Ignore audio errors
  }
}
