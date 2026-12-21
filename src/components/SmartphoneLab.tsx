import {
  BatteryCharging,
  Bell,
  ChevronLeft,
  FileText,
  Gavel,
  Globe,
  Image as ImageIcon,
  Lock,
  MessageCircle,
  Mic,
  Pause,
  Pin,
  PinOff,
  Play,
  Trash2,
  Unlock,
  Wifi,
  X,
  ZoomIn,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { CHARACTERS } from '../game/episodes.ts';
import { formatClock, verifyNotePin } from '../game/rules.ts';
import { isGateUnlocked, type LockGateType } from '../game/mathPuzzle.ts';
import { playSfx, startVoiceMemoPreview, stopVoiceMemoPreview } from '../game/sound.ts';
import type {
  CharacterId,
  EpisodeData,
  EpisodeMode,
  GalleryPhoto,
  PhoneAppId,
  PhoneNote,
  PinnedClue,
} from '../game/types.ts';
import { MathUnlockModal } from './MathUnlockModal.tsx';
import { ScreenshotMock } from './ScreenshotMock.tsx';

interface SmartphoneLabProps {
  episode: EpisodeData;
  mode: EpisodeMode;
  activePhoneId: CharacterId;
  activeApp: PhoneAppId;
  pinnedClues: PinnedClue[];
  unlockedNoteIds: string[];
  unlockedGates: string[];
  muted: boolean;
  onChangePhone: (id: CharacterId) => void;
  onChangeApp: (app: PhoneAppId) => void;
  onTogglePin: (clue: PinnedClue) => void;
  onUnlockNote: (noteId: string) => void;
  onUnlockGate: (ownerId: CharacterId, gate: LockGateType) => void;
  onGateMistake?: () => void;
  onProceedToInterrogate: () => void;
}

const APP_ITEMS: Array<{
  id: Exclude<PhoneAppId, 'home'>;
  label: string;
  sub: string;
  icon: typeof MessageCircle;
  bgClass: string;
}> = [
  { id: 'messages', label: '메시지', sub: '대화·DM', icon: MessageCircle, bgClass: 'from-emerald-500 to-teal-600' },
  { id: 'gallery', label: '갤러리', sub: '사진·휴지통', icon: ImageIcon, bgClass: 'from-sky-500 to-blue-600' },
  { id: 'voice', label: '음성 메모', sub: '녹음·파형', icon: Mic, bgClass: 'from-rose-500 to-amber-600' },
  { id: 'browser', label: '브라우저', sub: '검색·방문', icon: Globe, bgClass: 'from-indigo-500 to-sky-600' },
  { id: 'notes', label: '메모장', sub: '노트·잠금', icon: FileText, bgClass: 'from-amber-400 to-orange-500' },
  { id: 'logs', label: '알림·로그', sub: '계정·네트워크', icon: Bell, bgClass: 'from-slate-500 to-slate-700' },
];

export function SmartphoneLab({
  episode,
  mode,
  activePhoneId,
  activeApp,
  pinnedClues,
  unlockedNoteIds,
  unlockedGates,
  muted,
  onChangePhone,
  onChangeApp,
  onTogglePin,
  onUnlockNote,
  onUnlockGate,
  onGateMistake,
  onProceedToInterrogate,
}: SmartphoneLabProps) {
  const safePhoneId = episode.phones[activePhoneId] ? activePhoneId : episode.suspectIds[0];
  const phone = episode.phones[safePhoneId]!;
  const owner = CHARACTERS[safePhoneId];

  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null);
  const [galleryFilter, setGalleryFilter] = useState<'all' | 'trash'>('all');
  const [zoomPhoto, setZoomPhoto] = useState<GalleryPhoto | null>(null);
  const [showExif, setShowExif] = useState(true);
  const [playingMemoId, setPlayingMemoId] = useState<string | null>(null);
  const [memoProgressSec, setMemoProgressSec] = useState(0);
  const [lockedNoteTarget, setLockedNoteTarget] = useState<PhoneNote | null>(null);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);
  const [pendingGate, setPendingGate] = useState<LockGateType | null>(null);

  const browserUnlocked = isGateUnlocked(unlockedGates, safePhoneId, 'browser');
  const trashUnlocked = isGateUnlocked(unlockedGates, safePhoneId, 'trash');

  useEffect(() => {
    setSelectedThreadId(null);
    setGalleryFilter('all');
    setZoomPhoto(null);
    setLockedNoteTarget(null);
    setPinInput('');
    setPinError(false);
    setPendingGate(null);
    stopVoiceMemoPreview();
    setPlayingMemoId(null);
    setMemoProgressSec(0);
  }, [safePhoneId, episode.id]);

  useEffect(() => {
    return () => {
      stopVoiceMemoPreview();
    };
  }, []);

  const isPinned = (clueId: string) => pinnedClues.some((c) => c.clueId === clueId);

  const handlePinButton = (
    clueId: string,
    app: Exclude<PhoneAppId, 'home'>,
    title: string,
    snippet: string,
    timestamp: string,
  ) => {
    onTogglePin({
      clueId,
      ownerId: safePhoneId,
      ownerName: owner.name,
      app,
      title,
      snippet,
      timestamp,
    });
  };

  const renderPinControl = (
    clueId: string,
    app: Exclude<PhoneAppId, 'home'>,
    title: string,
    snippet: string,
    timestamp: string,
    compact = false,
  ) => {
    const pinned = isPinned(clueId);
    return (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          handlePinButton(clueId, app, title, snippet, timestamp);
        }}
        className={`inline-flex items-center gap-1 rounded-md border font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
          compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
        } ${
          pinned
            ? 'bg-[#10f48a]/15 border-[#10f48a]/60 text-[#10f48a]'
            : 'bg-slate-800/80 border-slate-700 text-slate-300 hover:border-sky-400 hover:text-white'
        }`}
      >
        {pinned ? <PinOff className="w-3 h-3" /> : <Pin className="w-3 h-3" />}
        <span>{pinned ? '핀 해제' : '단서 핀'}</span>
      </button>
    );
  };

  const handlePinDigit = (digit: string) => {
    if (!lockedNoteTarget) return;
    const targetNote = lockedNoteTarget;
    playSfx('click', muted);
    setPinInput((prev) => {
      if (prev.length >= 4) return prev;
      const next = prev + digit;
      setPinError(false);
      if (next.length === 4) {
        if (verifyNotePin(targetNote.pin, next)) {
          window.setTimeout(() => {
            playSfx('unlock', muted);
            onUnlockNote(targetNote.id);
            setLockedNoteTarget(null);
            setPinInput('');
            setPinError(false);
          }, 0);
        } else {
          window.setTimeout(() => {
            playSfx('objectionFail', muted);
            setPinError(true);
            window.setTimeout(() => {
              setPinInput('');
            }, 420);
          }, 0);
        }
      }
      return next;
    });
  };

  const activeThread =
    phone.chats.find((t) => t.id === selectedThreadId) ?? null;

  const filteredPhotos =
    galleryFilter === 'trash'
      ? phone.photos.filter((p) => p.isDeleted)
      : phone.photos.filter((p) => !p.isDeleted);

  const trashCount = phone.photos.filter((p) => p.isDeleted).length;

  const appLabel =
    activeApp === 'home'
      ? owner.name
      : APP_ITEMS.find((i) => i.id === activeApp)?.label ?? '';

  return (
    <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-4 sm:py-6 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* Left column: Suspect phone switcher + instructions */}
      <aside className="lg:col-span-3 space-y-4">
        <div className="space-y-2">
          <div className="text-xs font-mono text-slate-400">용의자 스마트폰 선택</div>
          <div className="grid grid-cols-3 lg:grid-cols-1 gap-2">
            {episode.suspectIds.map((id) => {
              const ch = CHARACTERS[id];
              const p = episode.phones[id];
              if (!p) return null;
              const selected = id === safePhoneId;
              const ownerPins = pinnedClues.filter((c) => c.ownerId === id).length;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    playSfx('click', muted);
                    onChangePhone(id);
                  }}
                  className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                    selected
                      ? 'bg-[#0f1d35] border-[#10f48a] shadow-[0_0_18px_rgba(16,244,138,0.14)]'
                      : 'bg-[#091221] border-slate-800 hover:border-slate-600'
                  }`}
                >
                  <img
                    src={ch.portraitUrl}
                    alt={ch.name}
                    className="w-10 h-11 rounded-lg object-cover object-top shrink-0 border border-slate-700"
                  />
                  <div className="min-w-0 flex-1 hidden sm:block">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-sm font-bold text-white truncate">
                        {ch.name} <span className="text-[11px] font-mono text-slate-400 font-normal">{ch.age}</span>
                      </span>
                      {ownerPins > 0 && (
                        <span className="text-[11px] font-mono text-[#10f48a] tabular-nums">
                          {ownerPins}핀
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-400 truncate">{p.deviceName}</div>
                  </div>
                  <span className="sm:hidden text-[11px] font-bold text-white truncate">
                    {ch.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="hidden lg:block rounded-xl bg-[#091221]/90 border border-slate-800 p-4 space-y-2 text-xs text-slate-300 leading-relaxed">
          <div className="font-bold text-white">자유 탐색 안내</div>
          <p className="text-slate-400">
            정해진 순서 없이 세 사람의 폰을 자유롭게 대조해 보세요. 모두에게 수상한 흔적과 거짓 단서가 섞여 있습니다.
          </p>
          <p className="text-slate-400">
            <span className="text-amber-300 font-semibold">브라우저</span>와 <span className="text-amber-300 font-semibold">최근 삭제됨</span>은 사칙연산 4문제 보안 복호화 후 열람됩니다.
          </p>
        </div>
      </aside>

      {/* Center column: Interactive Dark-Mode Smartphone Frame */}
      <section className="lg:col-span-5 flex justify-center">
        <div className="w-full max-w-[390px] rounded-[2.4rem] bg-[#060a13] border-[3px] border-slate-700/90 shadow-[0_28px_75px_rgba(0,0,0,0.72)] overflow-hidden flex flex-col min-h-[600px] sm:min-h-[640px] max-h-[760px]">
          {/* Phone Status Bar */}
          <div className="px-6 pt-3 pb-2 flex items-center justify-between text-[11px] font-mono text-slate-200 bg-black/40">
            <span className="tabular-nums font-semibold">{phone.clockTime}</span>
            <div className="w-20 h-4 rounded-full bg-black border border-slate-800" />
            <div className="flex items-center gap-1.5">
              <Wifi className="w-3.5 h-3.5" />
              <BatteryCharging className="w-3.5 h-3.5 text-[#10f48a]" />
              <span className="tabular-nums">{phone.batteryPct}%</span>
            </div>
          </div>

          {/* App Navigation Header when inside an app */}
          {activeApp !== 'home' && (
            <div className="px-4 py-2.5 bg-[#0b1322] border-b border-slate-800 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  playSfx('click', muted);
                  if (activeApp === 'messages' && selectedThreadId) {
                    setSelectedThreadId(null);
                  } else {
                    stopVoiceMemoPreview();
                    setPlayingMemoId(null);
                    onChangeApp('home');
                  }
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-sky-400 hover:text-sky-300 cursor-pointer whitespace-nowrap shrink-0"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>{activeApp === 'messages' && selectedThreadId ? '대화 목록' : '홈 화면'}</span>
              </button>
              <span className="text-xs font-bold text-white truncate">{appLabel}</span>
              <span className="text-[11px] text-slate-500 font-mono whitespace-nowrap shrink-0">
                {owner.name}
              </span>
            </div>
          )}

          {/* Phone Screen Body */}
          <div className="flex-1 overflow-y-auto relative">
            {activeApp === 'home' && (
              <div className={`min-h-full p-5 bg-gradient-to-b ${phone.wallpaperTint} flex flex-col justify-between gap-6`}>
                <div className="flex items-center gap-3.5 pt-2">
                  <img
                    src={owner.portraitUrl}
                    alt={owner.name}
                    className="w-14 h-16 rounded-xl object-cover object-top border border-white/20 shadow-lg"
                  />
                  <div className="min-w-0">
                    <div className="text-base font-bold text-white">{phone.deviceName}</div>
                    <div className="text-xs text-slate-300 font-mono">{phone.osVersion} · {owner.handle}</div>
                    <div className="text-xs text-slate-300/85 mt-1 truncate">
                      &ldquo;{phone.statusMessage}&rdquo;
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-y-5 gap-x-3 my-auto">
                  {APP_ITEMS.map((item) => {
                    const Icon = item.icon;
                    let badgeNum = 0;
                    if (item.id === 'messages') badgeNum = phone.chats.length;
                    if (item.id === 'gallery') badgeNum = phone.photos.length;
                    if (item.id === 'voice') badgeNum = phone.voiceMemos.length;
                    if (item.id === 'browser') badgeNum = phone.browserHistory.length;
                    if (item.id === 'notes') badgeNum = phone.notes.length;
                    if (item.id === 'logs') badgeNum = phone.logs.length;

                    const isEncryptedBrowser = item.id === 'browser' && !browserUnlocked;

                    return (
                      <button
                        key={item.id}
                        type="button"
                        data-testid={`phone-app-${item.id}`}
                        onClick={() => {
                          if (isEncryptedBrowser) {
                            playSfx('click', muted);
                            setPendingGate('browser');
                            return;
                          }
                          playSfx('click', muted);
                          onChangeApp(item.id);
                        }}
                        className="group flex flex-col items-center gap-1.5 cursor-pointer"
                      >
                        <div className={`relative w-14 h-14 rounded-2xl bg-gradient-to-br ${item.bgClass} flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform`}>
                          <Icon className="w-6 h-6 text-white" />
                          {isEncryptedBrowser ? (
                            <span
                              className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-amber-500 border border-[#09101d] text-[#09101d] flex items-center justify-center"
                              title="보안 복호화 필요"
                            >
                              <Lock className="w-3 h-3" />
                            </span>
                          ) : (
                            <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-[#09101d] border border-slate-600 text-[10px] font-mono text-slate-200 flex items-center justify-center tabular-nums">
                              {badgeNum}
                            </span>
                          )}
                        </div>
                        <span className="text-xs font-semibold text-white">{item.label}</span>
                        <span className="text-[10px] text-slate-400">
                          {isEncryptedBrowser ? '복호화 필요' : item.sub}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="rounded-xl bg-black/35 border border-white/10 px-3.5 py-2.5 text-[11px] text-slate-300 flex items-center justify-between">
                  <span>앱 아이콘을 눌러 내부 기록 탐색</span>
                  <span className="font-mono text-sky-300">{owner.handle}</span>
                </div>
              </div>
            )}

            {/* Messages App */}
            {activeApp === 'messages' && !activeThread && (
              <div className="divide-y divide-slate-800/80">
                {phone.chats.map((thread) => (
                  <button
                    key={thread.id}
                    type="button"
                    onClick={() => {
                      playSfx('click', muted);
                      setSelectedThreadId(thread.id);
                    }}
                    className="w-full px-4 py-3.5 text-left hover:bg-slate-900/80 flex items-center gap-3 transition-colors cursor-pointer"
                  >
                    <div
                      className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-[#050911] shrink-0"
                      style={{ backgroundColor: thread.avatarColor }}
                    >
                      {thread.partnerName.slice(0, 1)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-white truncate">
                          {thread.partnerName}
                        </span>
                        <span className="text-[11px] font-mono text-slate-400 tabular-nums shrink-0">
                          {thread.lastTime}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 truncate mt-0.5">
                        {thread.messages[thread.messages.length - 1]?.text}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {activeApp === 'messages' && activeThread && (
              <div className="p-4 space-y-3">
                <div className="text-center text-[11px] font-mono text-slate-500 pb-1">
                  {activeThread.partnerName} ({activeThread.partnerHandle})
                </div>
                {activeThread.messages.map((msg) => {
                  const isOwner = msg.from === 'owner';
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isOwner ? 'items-end' : 'items-start'} gap-1`}
                    >
                      <div
                        className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed ${
                          isOwner
                            ? 'bg-sky-600/30 border border-sky-400/40 text-slate-100 rounded-br-sm'
                            : 'bg-slate-800/90 border border-slate-700/80 text-slate-200 rounded-bl-sm'
                        }`}
                      >
                        {msg.tag && (
                          <span className="inline-block text-[10px] font-mono text-amber-300 mr-1.5">
                            [{msg.tag}]
                          </span>
                        )}
                        {msg.text}
                      </div>
                      <div className="flex items-center gap-2 text-[10px] font-mono text-slate-500">
                        <span>{msg.senderName} · {msg.time}</span>
                        {msg.pinnable &&
                          renderPinControl(
                            msg.pinnable.clueId,
                            'messages',
                            msg.pinnable.label,
                            msg.pinnable.snippet,
                            msg.time,
                            true,
                          )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Gallery App */}
            {activeApp === 'gallery' && (
              <div className="p-4 space-y-3.5">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      playSfx('click', muted);
                      setGalleryFilter('all');
                    }}
                    className={`flex-1 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                      galleryFilter === 'all'
                        ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                        : 'bg-slate-900 border-slate-800 text-slate-400'
                    }`}
                  >
                    전체 사진 ({phone.photos.length - trashCount})
                  </button>
                  <button
                    type="button"
                    data-testid="gallery-trash-tab"
                    onClick={() => {
                      playSfx('click', muted);
                      if (!trashUnlocked) {
                        setPendingGate('trash');
                        return;
                      }
                      setGalleryFilter('trash');
                    }}
                    className={`flex-1 py-2 rounded-lg text-xs font-semibold border inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                      galleryFilter === 'trash'
                        ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                        : 'bg-slate-900 border-slate-800 text-slate-400'
                    }`}
                  >
                    {trashUnlocked ? (
                      <Trash2 className="w-3.5 h-3.5" />
                    ) : (
                      <Lock className="w-3.5 h-3.5 text-amber-400" />
                    )}
                    <span>최근 삭제됨 ({trashCount})</span>
                  </button>
                </div>

                {filteredPhotos.length === 0 ? (
                  <div className="py-16 text-center text-xs text-slate-500">
                    최근 삭제된 항목이 비어 있습니다.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {filteredPhotos.map((photo) => (
                      <article
                        key={photo.id}
                        className="rounded-xl bg-[#0b1322] border border-slate-800 overflow-hidden"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            playSfx('shutter', muted);
                            setZoomPhoto(photo);
                          }}
                          className="w-full text-left block group cursor-pointer focus:outline-none"
                          aria-label={`${photo.title} 확대 및 EXIF 보기`}
                        >
                          {photo.kind === 'image' && photo.imageUrl ? (
                            <img
                              src={photo.imageUrl}
                              alt={photo.title}
                              className="w-full h-[190px] object-cover group-hover:brightness-110 transition-all"
                            />
                          ) : (
                            <div className="p-2 group-hover:brightness-105 transition-all">
                              <ScreenshotMock type={photo.screenshotType} />
                            </div>
                          )}
                        </button>

                        <div className="p-3 space-y-2 border-t border-slate-800/80">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="text-sm font-bold text-white truncate">
                                {photo.title}
                              </div>
                              <div className="text-[11px] font-mono text-slate-400 tabular-nums space-y-0.5 mt-0.5">
                                <div className="truncate">{photo.filename}</div>
                                <div className="text-slate-500">{photo.capturedAt}</div>
                              </div>
                            </div>
                          </div>
                          {photo.deletedNote && (
                            <div className="text-[11px] text-amber-300 font-mono">
                              {photo.deletedNote}
                            </div>
                          )}
                          <p className="text-xs text-slate-300 leading-relaxed">{photo.caption}</p>
                          <div className="flex items-center justify-between gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => {
                                playSfx('shutter', muted);
                                setZoomPhoto(photo);
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-800/80 hover:bg-slate-700 border border-slate-700 text-[11px] text-slate-200 font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              <ZoomIn className="w-3 h-3 text-sky-300" />
                              <span>확대·EXIF</span>
                            </button>
                            {renderPinControl(
                              photo.clueId,
                              'gallery',
                              photo.title,
                              photo.caption,
                              photo.capturedAt,
                            )}
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Voice Memos App */}
            {activeApp === 'voice' && (
              <div className="p-4 space-y-3">
                {phone.voiceMemos.map((memo) => {
                  const playing = playingMemoId === memo.id;
                  const pct = playing
                    ? Math.min(100, (memoProgressSec / Math.max(1, memo.durationSec)) * 100)
                    : 0;
                  return (
                    <article
                      key={memo.id}
                      className="rounded-xl bg-[#0b1322] border border-slate-800 p-3.5 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-white truncate">{memo.title}</div>
                          <div className="text-[11px] font-mono text-slate-400 tabular-nums">
                            {memo.recordedAt} · {formatClock(memo.durationSec)}
                          </div>
                        </div>
                        {renderPinControl(
                          memo.clueId,
                          'voice',
                          memo.title,
                          memo.highlightLabel,
                          memo.recordedAt,
                        )}
                      </div>

                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            if (playing) {
                              stopVoiceMemoPreview();
                              setPlayingMemoId(null);
                              return;
                            }
                            playSfx('click', muted);
                            setPlayingMemoId(memo.id);
                            setMemoProgressSec(0);
                            startVoiceMemoPreview(
                              memo.pattern,
                              memo.durationSec,
                              muted,
                              (sec) => setMemoProgressSec(sec),
                              () => setPlayingMemoId(null),
                            );
                          }}
                          className="w-9 h-9 rounded-full bg-rose-500/20 border border-rose-400/50 text-rose-300 flex items-center justify-center shrink-0 hover:bg-rose-500/30 cursor-pointer"
                          aria-label={playing ? '일시 정지' : '음성 메모 재생'}
                        >
                          {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
                        </button>

                        <svg
                          viewBox="0 0 240 44"
                          className="flex-1 h-10"
                          aria-label="음성 파형"
                        >
                          {memo.bars.map((val, i) => {
                            const barPct = (i / memo.bars.length) * 100;
                            const active = playing && barPct <= pct;
                            const h = Math.max(4, (val / 100) * 36);
                            return (
                              <rect
                                key={i}
                                x={i * 10 + 2}
                                y={22 - h / 2}
                                width={6}
                                height={h}
                                rx={3}
                                fill={active ? '#10f48a' : '#334155'}
                              />
                            );
                          })}
                        </svg>
                      </div>

                      <div className="rounded-lg bg-slate-950/70 border border-slate-800/80 px-3 py-2 text-xs text-slate-300 leading-relaxed">
                        <div className="text-[10px] font-mono text-sky-400 mb-1">
                          자동 녹취록 · 하이라이트 {formatClock(memo.highlightSec)}
                        </div>
                        {memo.transcript}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {/* Browser History App */}
            {activeApp === 'browser' && (
              <div className="p-4 space-y-2.5">
                {!browserUnlocked ? (
                  <div className="rounded-xl bg-[#0b1322] border border-amber-400/40 p-6 text-center space-y-3">
                    <Lock className="w-7 h-7 text-amber-400 mx-auto" />
                    <div className="text-sm font-bold text-white">브라우저 기록 암호화됨</div>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      사칙연산 4문제를 풀어야 방문·검색 기록을 열람할 수 있습니다.
                    </p>
                    <button
                      type="button"
                      onClick={() => setPendingGate('browser')}
                      className="px-4 py-2 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/50 text-amber-200 text-xs font-bold cursor-pointer"
                    >
                      복호화 시작 (4문제)
                    </button>
                  </div>
                ) : (
                  phone.browserHistory.map((entry) => (
                    <article
                      key={entry.id}
                      className="rounded-xl bg-[#0b1322] border border-slate-800 p-3.5 space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-[11px] font-mono text-slate-400 tabular-nums">
                            {entry.time} · {entry.category}
                          </div>
                          <div className="text-sm font-bold text-white leading-snug mt-0.5">
                            {entry.title}
                          </div>
                        </div>
                        {renderPinControl(
                          entry.clueId,
                          'browser',
                          entry.title,
                          entry.snippet,
                          entry.time,
                        )}
                      </div>
                      <div className="text-[11px] font-mono text-sky-400 truncate">{entry.url}</div>
                      <p className="text-xs text-slate-300 leading-relaxed">{entry.snippet}</p>
                    </article>
                  ))
                )}
              </div>
            )}

            {/* Notes App (with 4-digit PIN lock) */}
            {activeApp === 'notes' && (
              <div className="p-4 space-y-3">
                {phone.notes.map((note) => {
                  const locked = Boolean(note.pin) && !unlockedNoteIds.includes(note.id);
                  return (
                    <article
                      key={note.id}
                      className="rounded-xl bg-[#0b1322] border border-slate-800 p-3.5 space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 text-sm font-bold text-white">
                            {locked ? (
                              <Lock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                            ) : note.pin ? (
                              <Unlock className="w-3.5 h-3.5 text-[#10f48a] shrink-0" />
                            ) : null}
                            <span className="truncate">{note.title}</span>
                          </div>
                          <div className="text-[11px] font-mono text-slate-400 tabular-nums mt-0.5">
                            {note.folder} · {note.updatedAt}
                          </div>
                        </div>

                        {!locked &&
                          renderPinControl(
                            note.clueId,
                            'notes',
                            note.title,
                            note.body.replace(/\s+/g, ' ').slice(0, 75),
                            note.updatedAt,
                          )}
                      </div>

                      {locked ? (
                        <div className="rounded-lg bg-slate-950/80 border border-slate-800 p-3 flex items-center justify-between gap-3">
                          <div className="text-xs text-slate-400">
                            <div className="font-semibold text-amber-300">잠긴 메모</div>
                            <div className="text-[11px] mt-0.5">{note.pinHint}</div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              playSfx('click', muted);
                              setLockedNoteTarget(note);
                              setPinInput('');
                              setPinError(false);
                            }}
                            className="px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/50 text-amber-200 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            PIN 입력
                          </button>
                        </div>
                      ) : (
                        <pre className="whitespace-pre-wrap font-sans text-xs text-slate-200 leading-relaxed bg-slate-950/60 border border-slate-800/70 rounded-lg p-3">
                          {note.body}
                        </pre>
                      )}
                    </article>
                  );
                })}
              </div>
            )}

            {/* Notifications & System Logs App */}
            {activeApp === 'logs' && (
              <div className="p-4 space-y-2.5">
                {phone.logs.map((log) => (
                  <article
                    key={log.id}
                    className="rounded-xl bg-[#0b1322] border border-slate-800 p-3.5 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-[11px] font-mono text-slate-400 tabular-nums">
                          {log.time} · {log.app} · {log.level}
                        </div>
                        <div className="text-sm font-bold text-white leading-snug mt-0.5">
                          {log.title}
                        </div>
                      </div>
                      {renderPinControl(
                        log.clueId,
                        'logs',
                        log.title,
                        log.detail,
                        log.time,
                      )}
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed font-mono">{log.detail}</p>
                  </article>
                ))}
              </div>
            )}

            {/* In-phone PIN Keypad Modal */}
            {lockedNoteTarget && (
              <div className="absolute inset-0 bg-[#050911]/95 backdrop-blur-sm z-30 flex flex-col items-center justify-center p-6 gap-5">
                <button
                  type="button"
                  onClick={() => setLockedNoteTarget(null)}
                  className="absolute top-3 right-3 p-1.5 rounded-lg text-slate-400 hover:text-white cursor-pointer"
                  aria-label="닫기"
                >
                  <X className="w-4 h-4" />
                </button>
                <div className="text-center space-y-1">
                  <Lock className="w-6 h-6 text-amber-400 mx-auto" />
                  <div className="text-sm font-bold text-white">{lockedNoteTarget.title}</div>
                  <div className="text-xs text-slate-400">{lockedNoteTarget.pinHint}</div>
                </div>

                <div className="flex items-center gap-3">
                  {[0, 1, 2, 3].map((idx) => (
                    <div
                      key={idx}
                      className={`w-3.5 h-3.5 rounded-full border transition-colors ${
                        pinError
                          ? 'border-rose-500 bg-rose-500'
                          : idx < pinInput.length
                            ? 'border-[#10f48a] bg-[#10f48a]'
                            : 'border-slate-600'
                      }`}
                    />
                  ))}
                </div>

                {pinError && (
                  <div className="text-xs text-rose-400 font-semibold">비밀번호가 일치하지 않습니다</div>
                )}

                <div className="grid grid-cols-3 gap-2.5 w-full max-w-[230px]">
                  {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '←'].map((key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        if (key === 'C') {
                          setPinInput('');
                          setPinError(false);
                        } else if (key === '←') {
                          setPinInput((p) => p.slice(0, -1));
                        } else {
                          handlePinDigit(key);
                        }
                      }}
                      className="h-12 rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-slate-700 text-base font-mono font-bold text-white cursor-pointer"
                    >
                      {key}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Phone Bottom Home Bar */}
          <div className="py-2.5 bg-black/50 flex justify-center">
            <button
              type="button"
              onClick={() => {
                playSfx('click', muted);
                stopVoiceMemoPreview();
                setPlayingMemoId(null);
                onChangeApp('home');
              }}
              className="w-28 h-1.5 rounded-full bg-slate-600 hover:bg-slate-400 transition-colors cursor-pointer"
              aria-label="홈 화면으로"
            />
          </div>
        </div>
      </section>

      {/* Right column: Player's Pinned Clues Tray + Enter Interrogation */}
      <aside className="lg:col-span-4 space-y-4">
        <div className="rounded-2xl bg-[#091221] border border-slate-800 p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Pin className="w-4 h-4 text-[#10f48a]" />
                <span>내 단서 트레이</span>
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                심문에서 들이밀 증거를 여기에 모아 두세요.
              </p>
            </div>
            <span className="font-mono text-sm font-bold text-[#10f48a] tabular-nums">
              {pinnedClues.length}건
            </span>
          </div>

          {pinnedClues.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-700/80 py-8 px-4 text-center text-xs text-slate-400 leading-relaxed">
              아직 핀으로 꽂은 단서가 없습니다.
              <br />
              왼쪽 용의자 폰의 각 앱을 눌러 수상한 기록을 찾아보세요!
            </div>
          ) : (
            <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
              {pinnedClues.map((clue) => (
                <div
                  key={clue.clueId}
                  className="rounded-xl bg-[#0d192e] border border-slate-700/80 p-3 flex items-start justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="text-[11px] font-mono text-sky-300">
                      {clue.ownerName} · {clue.timestamp}
                    </div>
                    <div className="text-xs font-bold text-white mt-0.5 truncate">
                      {clue.title}
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-2 leading-relaxed">
                      {clue.snippet}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onTogglePin(clue)}
                    className="p-1 text-slate-500 hover:text-rose-400 transition-colors cursor-pointer shrink-0"
                    aria-label="단서 제거"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <button
            type="button"
            data-testid="enter-interrogation-btn"
            onClick={() => {
              playSfx('press', muted);
              stopVoiceMemoPreview();
              setPlayingMemoId(null);
              onProceedToInterrogate();
            }}
            className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl bg-[#10f48a] hover:bg-[#38ff9f] text-[#05100b] font-bold text-sm shadow-[0_0_24px_rgba(16,244,138,0.2)] transition-all cursor-pointer whitespace-nowrap"
          >
            <Gavel className="w-4 h-4" />
            <span>직접 심문 시작하기</span>
          </button>
          <p className="text-[11px] text-slate-500 text-center">
            심문 중에도 언제든 [폰 다시 보기]로 돌아올 수 있습니다.
          </p>
        </div>
      </aside>

      {/* Gallery 2x Zoom + EXIF Modal */}
      {zoomPhoto && (
        <div
          className="fixed inset-0 z-50 bg-black/82 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setZoomPhoto(null)}
        >
          <div
            className="max-w-3xl w-full rounded-2xl bg-[#0a1322] border border-slate-700 overflow-hidden shadow-2xl animate-panel-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-slate-800 flex items-center justify-between gap-3">
              <div>
                <div className="text-sm font-bold text-white">{zoomPhoto.title}</div>
                <div className="text-xs font-mono text-slate-400 tabular-nums">
                  {zoomPhoto.filename} · {zoomPhoto.capturedAt}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowExif((v) => !v)}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-xs text-slate-200 cursor-pointer"
                >
                  EXIF {showExif ? '숨기기' : '보기'}
                </button>
                <button
                  type="button"
                  onClick={() => setZoomPhoto(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white cursor-pointer"
                  aria-label="확대 닫기"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-4 sm:p-5 space-y-4">
              {zoomPhoto.kind === 'image' && zoomPhoto.imageUrl ? (
                <div className="rounded-xl overflow-hidden bg-black flex justify-center">
                  <img
                    src={zoomPhoto.imageUrl}
                    alt={zoomPhoto.title}
                    className="max-h-[420px] w-auto object-contain"
                  />
                </div>
              ) : (
                <ScreenshotMock type={zoomPhoto.screenshotType} zoomed />
              )}

              {showExif && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono bg-[#060c17] border border-slate-800 rounded-xl p-3 tabular-nums">
                  <div>
                    <div className="text-slate-500">기기</div>
                    <div className="text-slate-200 mt-0.5">{zoomPhoto.device}</div>
                  </div>
                  <div>
                    <div className="text-slate-500">촬영 시각</div>
                    <div className="text-slate-200 mt-0.5">{zoomPhoto.capturedAt}</div>
                  </div>
                  <div>
                    <div className="text-slate-500">설정</div>
                    <div className="text-slate-200 mt-0.5">{zoomPhoto.exposure}</div>
                  </div>
                  <div>
                    <div className="text-slate-500">용량 · 위치</div>
                    <div className="text-slate-200 mt-0.5">
                      {zoomPhoto.size} · {zoomPhoto.location}
                    </div>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-slate-200">
                  {zoomPhoto.zoomNote ?? zoomPhoto.caption}
                </p>
                {renderPinControl(
                  zoomPhoto.clueId,
                  'gallery',
                  zoomPhoto.title,
                  zoomPhoto.caption,
                  zoomPhoto.capturedAt,
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 4-Question Arithmetic Decryption Modal (Browser / Deleted Trash) */}
      {pendingGate && (
        <MathUnlockModal
          ownerName={owner.name}
          gateType={pendingGate}
          mode={mode}
          muted={muted}
          onMistakePenalty={onGateMistake}
          onCancel={() => setPendingGate(null)}
          onSuccess={() => {
            const gate = pendingGate;
            setPendingGate(null);
            onUnlockGate(safePhoneId, gate);
            if (gate === 'browser') {
              onChangeApp('browser');
            } else {
              setGalleryFilter('trash');
            }
          }}
        />
      )}
    </div>
  );
}
