export type CharacterId =
  | 'gyeongri'
  | 'wobum'
  | 'wooju'
  | 'juhun'
  | 'seonghyeon'
  | 'geonho'
  | 'choi_minseo';

export type Expression = 'neutral' | 'smug' | 'flustered' | 'sweat' | 'confess';

export type EpisodeMode = 'STORY' | 'CHALLENGE';

export type AppScreen =
  | 'title'
  | 'select'
  | 'opening'
  | 'explore'
  | 'interrogate'
  | 'ending'
  | 'report'
  | 'archive'
  | 'guide';

export type PhoneAppId =
  | 'home'
  | 'messages'
  | 'gallery'
  | 'voice'
  | 'browser'
  | 'notes'
  | 'logs';

export type AudioPattern =
  | 'keyboard'
  | 'discord'
  | 'rain'
  | 'cafe'
  | 'stream'
  | 'microwave';

export interface CharacterProfile {
  id: CharacterId;
  name: string;
  age: number;
  gender: '남' | '여';
  handle: string;
  role: string;
  accentColor: string;
  portraitUrl: string;
  shortBio: string;
  relationTag: string;
}

export interface DialogueLine {
  id: string;
  speaker: CharacterId | 'narrator' | 'player';
  expression?: Expression;
  text: string;
  badge?: string;
}

export interface ChatMessage {
  id: string;
  from: 'owner' | 'other';
  senderName: string;
  time: string;
  text: string;
  tag?: '삭제됨' | '수정됨';
  pinnable?: {
    clueId: string;
    label: string;
    snippet: string;
    isKey?: boolean;
  };
}

export interface ChatThread {
  id: string;
  partnerName: string;
  partnerHandle: string;
  avatarColor: string;
  unread?: number;
  lastTime: string;
  messages: ChatMessage[];
}

export interface GalleryPhoto {
  id: string;
  clueId: string;
  filename: string;
  title: string;
  capturedAt: string;
  location: string;
  device: string;
  exposure: string;
  size: string;
  isDeleted?: boolean;
  deletedNote?: string;
  kind: 'image' | 'screenshot';
  imageUrl?: string;
  screenshotType?:
    | 'chat_edit'
    | 'rooftop_frame'
    | 'obs_overlap'
    | 'review_crop'
    | 'meme_draft'
    | 'ramyun_timer'
    | 'palette_check';
  caption: string;
  zoomNote?: string;
  isKey?: boolean;
}

export interface VoiceMemoItem {
  id: string;
  clueId: string;
  title: string;
  recordedAt: string;
  durationSec: number;
  pattern: AudioPattern;
  bars: number[];
  transcript: string;
  highlightSec: number;
  highlightLabel: string;
  isKey?: boolean;
}

export interface BrowserEntry {
  id: string;
  clueId: string;
  time: string;
  title: string;
  url: string;
  category: '검색' | '탭' | '다운로드' | '방문';
  snippet: string;
  isKey?: boolean;
}

export interface PhoneNote {
  id: string;
  clueId: string;
  title: string;
  updatedAt: string;
  folder: string;
  pin?: string;
  pinHint?: string;
  body: string;
  isKey?: boolean;
}

export interface DeviceLogEntry {
  id: string;
  clueId: string;
  time: string;
  app: string;
  level: '알림' | '계정' | '네트워크' | '시스템';
  title: string;
  detail: string;
  isKey?: boolean;
}

export interface SuspectPhone {
  ownerId: CharacterId;
  deviceName: string;
  osVersion: string;
  batteryPct: number;
  clockTime: string;
  wallpaperTint: string;
  statusMessage: string;
  chats: ChatThread[];
  photos: GalleryPhoto[];
  voiceMemos: VoiceMemoItem[];
  browserHistory: BrowserEntry[];
  notes: PhoneNote[];
  logs: DeviceLogEntry[];
}

export interface PinnedClue {
  clueId: string;
  ownerId: CharacterId;
  ownerName: string;
  app: Exclude<PhoneAppId, 'home'>;
  title: string;
  snippet: string;
  timestamp: string;
}

export interface InterrogationStatement {
  id: string;
  speaker: CharacterId;
  expression: Expression;
  text: string;
  pressLines: DialogueLine[];
  unlocksStatementId?: string;
  hiddenByDefault?: boolean;
  contradictionClueIds?: string[];
  successLines?: DialogueLine[];
  hintNote?: string;
}

export interface InterrogationPhase {
  id: string;
  title: string;
  targetId: CharacterId;
  prompt: string;
  statements: InterrogationStatement[];
  wrongReaction: DialogueLine;
}

export interface EpisodeData {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  summary?: string;
  themeTag: string;
  dateLabel: string;
  culpritId: CharacterId;
  suspectIds: [CharacterId, CharacterId, CharacterId];
  castIds: CharacterId[];
  challengeSeconds: number;
  hints: [string, string, string];
  phones: Partial<Record<CharacterId, SuspectPhone>>;
  openingLines: DialogueLine[];
  interrogations: InterrogationPhase[];
  wrongAccusationReactions?: Partial<Record<CharacterId, DialogueLine>>;
  endingLines: DialogueLine[];
  takeaway: {
    title: string;
    points: string[];
  };
  keyClueIds: string[];
}

export type GradeLetter = 'S' | 'A' | 'B' | 'C' | 'D';

export interface ActiveSession {
  episodeId: string;
  mode: EpisodeMode;
  screen: 'opening' | 'explore' | 'interrogate' | 'ending' | 'report';
  dialogueIndex: number;
  activePhoneId: CharacterId;
  activeApp: PhoneAppId;
  pinnedClues: PinnedClue[];
  unlockedNoteIds: string[];
  unlockedGates: string[];
  inspectedItemIds: string[];
  accusedId?: CharacterId;
  culpritConfirmed?: boolean;
  phaseIndex: number;
  statementIndex: number;
  unlockedStatementIds: string[];
  pressedStatementIds: string[];
  trust: number;
  maxTrust: number;
  wrongAttempts: number;
  hintsUsed: number;
  remainingSeconds: number;
  startedAt: number;
  report?: EpisodeReport;
}

export interface ScoreBreakdown {
  deduction: number;   // 50
  evidence: number;    // 25
  trust: number;       // 15
  hints: number;       // 10
  total: number;       // 100
}

export interface EpisodeReport {
  episodeId: string;
  mode: EpisodeMode;
  cleared: boolean;
  timedOut: boolean;
  grade: GradeLetter;
  breakdown: ScoreBreakdown;
  keyCluesFound: number;
  totalKeyClues: number;
  pinnedCount: number;
  trustRemaining: number;
  maxTrust: number;
  hintsUsed: number;
  wrongAttempts: number;
  elapsedSeconds: number;
  missedKeyLabels: string[];
}

export interface ArchiveEntry {
  episodeId: string;
  bestScore: number;
  bestGrade: GradeLetter;
  lastMode: EpisodeMode;
  cleared: boolean;
  clearsCount: number;
  lastClearedAt: string;
}

export interface PersistedState {
  version: 4;
  totalXp: number;
  muted: boolean;
  archive: Record<string, ArchiveEntry>;
  activeSession: ActiveSession | null;
}

export interface PinnableCatalogItem {
  clueId: string;
  ownerId: CharacterId;
  ownerName: string;
  app: Exclude<PhoneAppId, 'home'>;
  title: string;
  snippet: string;
  timestamp: string;
  isKey: boolean;
}
