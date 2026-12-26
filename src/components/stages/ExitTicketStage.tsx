import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Award,
  Camera,
  Download,
  Mic,
  Printer,
  Square,
  Star,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import type { CertificateState, ExitTicketData, Track, UnitData } from '../../types/lesson';
import { formatCountdown } from '../../utils/lessonLogic';
import { playCelebrationFanfare, speakEnglish } from '../../utils/speechAndSound';

interface ExitTicketStageProps {
  unit: UnitData;
  track: Track;
  data: ExitTicketData;
  showVietnamese: boolean;
}

const STORAGE_KEY_PREFIX = 'teenspeak_certificate_unit_';

function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function ExitTicketStage({
  unit,
  track,
  data,
  showVietnamese,
}: ExitTicketStageProps) {
  // MediaRecorder state
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [audioMime, setAudioMime] = useState<string>('audio/webm');
  const [recorderError, setRecorderError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  // Certificate Card state (persisted per unit in localStorage)
  const [cert, setCert] = useState<CertificateState>(() => {
    try {
      const saved = window.localStorage.getItem(`${STORAGE_KEY_PREFIX}${unit.id}`);
      if (saved) {
        return JSON.parse(saved) as CertificateState;
      }
    } catch {
      // Ignore storage errors
    }
    return {
      studentName: '',
      date: getTodayDateString(),
      confidence: 5,
      pronunciation: 4,
      vocabulary: 5,
      teacherNote: data.quickNotes[0] ?? 'Great speaking energy today!',
    };
  });

  const [snapshotOpen, setSnapshotOpen] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        `${STORAGE_KEY_PREFIX}${unit.id}`,
        JSON.stringify(cert),
      );
    } catch {
      // Ignore storage errors
    }
  }, [cert, unit.id]);

  // Close snapshot modal on Escape key
  useEffect(() => {
    if (!snapshotOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setSnapshotOpen(false);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [snapshotOpen]);

  // Recording elapsed timer
  useEffect(() => {
    if (!isRecording) return;
    const id = window.setInterval(() => {
      setRecordSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [isRecording]);

  // Cleanup MediaStream and object URLs on unmount
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
      if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
    };
  }, [audioUrl]);

  async function startRecording() {
    setRecorderError(null);

    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia ||
      typeof MediaRecorder === 'undefined'
    ) {
      setRecorderError(
        'Audio recording is not supported in this browser. Try Chrome, Edge, or Safari with microphone access.',
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];

      const preferredTypes = [
        'audio/webm;codecs=opus',
        'audio/webm',
        'audio/mp4',
        'audio/ogg',
      ];
      const supportedMime =
        preferredTypes.find((type) => MediaRecorder.isTypeSupported(type)) ?? '';

      const recorder = supportedMime
        ? new MediaRecorder(stream, { mimeType: supportedMime })
        : new MediaRecorder(stream);

      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const mime = recorder.mimeType || supportedMime || 'audio/webm';
        setAudioMime(mime);
        const blob = new Blob(chunksRef.current, { type: mime });
        if (audioUrl) {
          URL.revokeObjectURL(audioUrl);
        }
        const nextUrl = URL.createObjectURL(blob);
        setAudioUrl(nextUrl);
        playCelebrationFanfare(false);

        if (streamRef.current) {
          streamRef.current.getTracks().forEach((t) => t.stop());
          streamRef.current = null;
        }
      };

      recorder.start();
      setRecordSeconds(0);
      setIsRecording(true);
    } catch {
      setRecorderError(
        'Microphone permission was blocked or no microphone was detected. Please allow mic access in your browser bar and try again.',
      );
    }
  }

  function stopRecording() {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  }

  function clearRecording() {
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
    }
    setAudioUrl(null);
    setRecordSeconds(0);
  }

  function getDownloadFilename(): string {
    const cleanName = (cert.studentName.trim() || 'Student')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-');
    const ext = audioMime.includes('mp4')
      ? 'm4a'
      : audioMime.includes('ogg')
        ? 'ogg'
        : 'webm';
    return `teenspeak-unit-${unit.id}-${cleanName}-${cert.date}.${ext}`;
  }

  function updateCert<K extends keyof CertificateState>(
    key: K,
    value: CertificateState[K],
  ) {
    setCert((prev) => ({ ...prev, [key]: value }));
  }

  return (
    <section aria-labelledby="exit-heading" className="space-y-8 animate-pop-in">
      {/* Header */}
      <div className="no-print">
        <p className="text-sm font-bold ts-accent-text mb-1">
          {unit.id === 1 ? 'Stage 5 · 5 mins' : 'Stage 6 · 5 mins'} · Exit Ticket & Keepsake Output
        </p>
        <h2 id="exit-heading" className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-50">
          Voice Keepsake & Zalo Parent Card
        </h2>
        {showVietnamese && (
          <p className="text-base font-bold text-emerald-700 dark:text-emerald-400 mt-1">
            Thu âm 2–3 câu ngắn làm kỷ niệm và chụp phiếu tổng kết gửi phụ huynh qua Zalo!
          </p>
        )}
      </div>

      {/* PART 1: STUDENT MISSION + LIVE AUDIO RECORDER */}
      <div className="no-print ts-card border rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Mission Brief */}
          <div className="lg:col-span-6 space-y-4">
            <p className="text-xs font-bold text-orange-600 dark:text-orange-400">
              Student Speaking Mission · 2–3 Sentences
            </p>
            <h3 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-50">
              {data.missionTitle}
            </h3>
            <p className="text-lg font-bold text-slate-700 dark:text-slate-200 leading-relaxed">
              {data.missionPrompt}
            </p>
            {showVietnamese && (
              <p className="text-base font-bold text-emerald-700 dark:text-emerald-400">
                {data.vietnamesePrompt}
              </p>
            )}

            <div className="p-4 rounded-2xl ts-soft border space-y-2">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
                  Example Voice Card
                </p>
                <button
                  type="button"
                  onClick={() => speakEnglish(data.exampleSpeech, 0.75)}
                  className="inline-flex items-center gap-1 text-xs font-bold ts-accent-text hover:underline"
                >
                  <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Listen (0.75x)</span>
                </button>
              </div>
              <p className="text-base font-bold text-slate-800 dark:text-slate-100">
                “{data.exampleSpeech}”
              </p>
            </div>

            <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
              <span className="font-bold text-slate-700 dark:text-slate-200">Today’s words: </span>
              {data.suggestedWords.join(' · ')}
            </p>
          </div>

          {/* Live MediaRecorder Panel */}
          <div className="lg:col-span-6 ts-accent-soft border rounded-3xl p-6 space-y-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h4 className="font-display text-lg font-bold text-slate-900 dark:text-slate-50">
                  Live Audio Recorder
                </h4>
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Record, replay immediately, and download to send on Zalo
                </p>
              </div>
              <span
                className={`font-mono tabular-nums text-xl font-bold ${
                  isRecording ? 'text-rose-500' : 'text-slate-700 dark:text-slate-200'
                }`}
              >
                {formatCountdown(recordSeconds)}
              </span>
            </div>

            {/* Big Start / Stop Buttons */}
            <div className="flex flex-wrap items-center gap-3">
              {!isRecording ? (
                <button
                  type="button"
                  onClick={startRecording}
                  className="flex-1 min-w-[200px] inline-flex items-center justify-center gap-2.5 px-6 py-4 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-display text-lg font-bold shadow-sm transition-colors min-h-[58px]"
                >
                  <Mic className="w-5 h-5" aria-hidden="true" />
                  <span>{audioUrl ? 'Record Again' : 'Start Recording'}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={stopRecording}
                  className="flex-1 min-w-[200px] inline-flex items-center justify-center gap-2.5 px-6 py-4 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-display text-lg font-bold shadow-sm transition-colors min-h-[58px]"
                >
                  <Square className="w-5 h-5 fill-current" aria-hidden="true" />
                  <span>Stop Recording</span>
                </button>
              )}
            </div>

            {isRecording && (
              <div
                role="status"
                className="flex items-center justify-center gap-2 py-2 text-sm font-bold text-rose-700"
              >
                <span>Recording in progress — speak clearly into the mic!</span>
              </div>
            )}

            {recorderError && (
              <div
                role="alert"
                className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-sm font-bold text-rose-800"
              >
                {recorderError}
              </div>
            )}

            {/* Inline Audio Player & Download */}
            {audioUrl && (
              <div className="p-4 rounded-2xl bg-white border border-indigo-200 space-y-3 animate-pop-in">
                <p className="text-xs font-bold text-emerald-700">
                  Recording saved! Replay with your student below:
                </p>
                <audio controls src={audioUrl} className="w-full" />
                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <a
                    href={audioUrl}
                    download={getDownloadFilename()}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold min-h-[44px] whitespace-nowrap"
                  >
                    <Download className="w-4 h-4" aria-hidden="true" />
                    <span>Download Audio (.webm)</span>
                  </a>
                  <button
                    type="button"
                    onClick={clearRecording}
                    aria-label="Delete recorded audio"
                    className="inline-flex items-center justify-center px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-rose-100 text-slate-600 hover:text-rose-700 text-sm font-bold min-h-[44px]"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* PART 2: LESSON SUMMARY CERTIFICATE CARD (ZALO KEEPSAKE) */}
      <div className="space-y-4">
        <div className="no-print flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-50">
              Lesson Summary Certificate Card
            </h3>
            <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
              Edit inline, rate 3 skills, and screenshot or print to send parents on Zalo!
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setSnapshotOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl ts-card border hover:opacity-90 text-slate-900 dark:text-slate-100 text-sm font-bold min-h-[44px] whitespace-nowrap shrink-0"
            >
              <Camera className="w-4 h-4 ts-accent-text" aria-hidden="true" />
              <span>Clean Snapshot View</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl ts-accent-btn text-sm font-bold min-h-[44px] whitespace-nowrap shrink-0"
            >
              <Printer className="w-4 h-4" aria-hidden="true" />
              <span>Take Snapshot / Print Card</span>
            </button>
          </div>
        </div>

        {/* Editable Certificate Card (Also target of @media print) */}
        <div className="print-certificate-only ts-card border-2 rounded-3xl overflow-hidden shadow-sm">
          {/* Pastel Top Ribbon */}
          <div className="ts-cert-ribbon px-6 sm:px-8 py-6 border-b flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl ts-accent-btn flex items-center justify-center shrink-0">
                <Award className="w-8 h-8" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-bold ts-accent-text">
                  TeenSpeak 1-on-1 · Speaking Milestone Certificate
                </p>
                <h4 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-50">
                  Unit {unit.id}: {unit.title}
                </h4>
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
                  Track {track.id}: {track.title} · Level {unit.cefrLevel} · {unit.vietnameseTitle}
                </p>
              </div>
            </div>
            <span className="text-4xl" aria-hidden="true">
              {unit.emoji}
            </span>
          </div>

          {/* Card Body */}
          <div className="p-6 sm:p-8 space-y-6">
            {/* Student Name & Date Row */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-5">
              <div className="sm:col-span-8">
                <label
                  htmlFor="cert-student-name"
                  className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5"
                >
                  Student Name (Học sinh)
                </label>
                <input
                  id="cert-student-name"
                  type="text"
                  value={cert.studentName}
                  onChange={(e) => updateCert('studentName', e.target.value)}
                  placeholder="Type student name (e.g., Nguyễn Minh Anh)"
                  className="w-full px-4 py-3 rounded-2xl border border-slate-300 dark:border-slate-600 ts-soft focus:bg-white dark:focus:bg-slate-800 font-display text-xl font-bold text-slate-900 dark:text-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="sm:col-span-4">
                <label
                  htmlFor="cert-date"
                  className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5"
                >
                  Lesson Date (Ngày học)
                </label>
                <input
                  id="cert-date"
                  type="date"
                  value={cert.date}
                  onChange={(e) => updateCert('date', e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl border border-slate-300 dark:border-slate-600 ts-soft focus:bg-white dark:focus:bg-slate-800 font-mono text-base font-bold text-slate-900 dark:text-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            {/* 3 Quick Teacher Rating Star Rows */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <RatingRow
                label="Confidence"
                vnLabel="Sự tự tin"
                emoji="🌟"
                value={cert.confidence}
                onChange={(val) => updateCert('confidence', val)}
              />
              <RatingRow
                label="Pronunciation"
                vnLabel="Phát âm"
                emoji="🗣️"
                value={cert.pronunciation}
                onChange={(val) => updateCert('pronunciation', val)}
              />
              <RatingRow
                label="Vocabulary"
                vnLabel="Từ vựng"
                emoji="📚"
                value={cert.vocabulary}
                onChange={(val) => updateCert('vocabulary', val)}
              />
            </div>

            {/* Teacher Note Box + Quick Praise Buttons */}
            <div className="space-y-3">
              <label
                htmlFor="cert-teacher-note"
                className="block text-xs font-bold text-slate-500 dark:text-slate-400"
              >
                Teacher’s Note for Student & Parents (Nhận xét của giáo viên)
              </label>
              <textarea
                id="cert-teacher-note"
                rows={3}
                value={cert.teacherNote}
                onChange={(e) => updateCert('teacherNote', e.target.value)}
                placeholder="Write a warm encouraging note..."
                className="w-full px-4 py-3 rounded-2xl border border-slate-300 dark:border-slate-600 ts-soft focus:bg-white dark:focus:bg-slate-800 text-base font-semibold text-slate-800 dark:text-slate-100 leading-relaxed focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />

              {/* Quick Teacher Note Inserters (Hidden in print) */}
              <div className="no-print flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-slate-400 dark:text-slate-500 mr-1">
                  Quick notes:
                </span>
                {data.quickNotes.map((note, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => updateCert('teacherNote', note)}
                    className="px-3 py-1.5 rounded-xl ts-soft border hover:opacity-90 text-slate-700 dark:text-slate-200 text-xs font-bold transition-colors text-left"
                  >
                    + “{note.slice(0, 38)}{note.length > 38 ? '…' : ''}”
                  </button>
                ))}
              </div>
            </div>

            {/* Footer Word List */}
            <div className="pt-4 border-t border-slate-200/70 dark:border-slate-700/70 flex flex-wrap items-center justify-between gap-3 text-sm font-semibold text-slate-500 dark:text-slate-400">
              <span>
                <strong className="text-slate-700 dark:text-slate-200">Words mastered:</strong>{' '}
                {data.suggestedWords.join(' · ')}
              </span>
              <span className="font-display font-bold ts-accent-text">
                Keep shining! 🎉
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* CLEAN SNAPSHOT MODAL FOR INSTANT ZALO SCREENSHOT (Portaled to body) */}
      {snapshotOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Clean Certificate Snapshot for Zalo"
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                setSnapshotOpen(false);
              }
            }}
            className="no-print fixed inset-0 z-[60] bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
          >
            <div className="w-full max-w-2xl space-y-4 my-auto animate-pop-in">
              <div className="flex items-center justify-between text-white">
                <p className="text-sm font-bold">
                  Ready to screenshot & paste into Zalo!
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl ts-accent-btn text-xs font-bold"
                  >
                    <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Print / Save PDF</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSnapshotOpen(false)}
                    aria-label="Close snapshot view"
                    className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-white/15 hover:bg-white/25 text-white"
                  >
                    <X className="w-5 h-5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Clean Read-Only Keepsake View (zero inputs/chrome) */}
              <div className="bg-white rounded-3xl overflow-hidden border-2 border-indigo-200 shadow-2xl">
                <div className="bg-gradient-to-r from-indigo-50 via-white to-orange-50 px-7 py-6 border-b border-indigo-100 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shrink-0">
                      <Award className="w-8 h-8" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-indigo-700">
                        TeenSpeak 1-on-1 · Speaking Achievement Card
                      </p>
                      <h4 className="font-display text-2xl font-bold text-slate-900">
                        Unit {unit.id}: {unit.title}
                      </h4>
                      <p className="text-xs font-bold text-slate-500">
                        {cert.date} · Track {track.id}: {track.title} · {unit.cefrLevel}
                      </p>
                    </div>
                  </div>
                  <span className="text-5xl" aria-hidden="true">
                    {unit.emoji}
                  </span>
                </div>

                <div className="p-7 space-y-5">
                  <div>
                    <p className="text-xs font-bold text-slate-400">Presented to</p>
                    <p className="font-display text-3xl font-bold text-slate-900">
                      {cert.studentName.trim() || 'Super Star Student'}
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { label: 'Confidence', score: cert.confidence, emoji: '🌟' },
                      { label: 'Pronunciation', score: cert.pronunciation, emoji: '🗣️' },
                      { label: 'Vocabulary', score: cert.vocabulary, emoji: '📚' },
                    ].map((item) => (
                      <div
                        key={item.label}
                        className="p-3.5 rounded-2xl bg-[#faf9f6] border border-slate-200 text-center"
                      >
                        <p className="text-xs font-bold text-slate-500 mb-1">
                          {item.emoji} {item.label}
                        </p>
                        <p className="text-lg tracking-wider text-amber-500 font-bold">
                          {'★'.repeat(item.score)}
                          <span className="text-slate-300">
                            {'★'.repeat(5 - item.score)}
                          </span>
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="p-4 rounded-2xl bg-indigo-50/60 border border-indigo-100">
                    <p className="text-xs font-bold text-indigo-700 mb-1">
                      Teacher’s Note
                    </p>
                    <p className="text-base font-bold text-slate-800 leading-relaxed">
                      “{cert.teacherNote.trim() || 'Great speaking job today!'}”
                    </p>
                  </div>

                  <p className="text-xs font-bold text-slate-500 text-center pt-1">
                    Today’s Words: {data.suggestedWords.join(' · ')}
                  </p>
                </div>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </section>
  );
}

interface RatingRowProps {
  label: string;
  vnLabel: string;
  emoji: string;
  value: number;
  onChange: (value: number) => void;
}

function RatingRow({ label, vnLabel, emoji, value, onChange }: RatingRowProps) {
  return (
    <div className="p-4 rounded-2xl ts-soft border space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-bold text-slate-800 dark:text-slate-100">
          <span aria-hidden="true" className="mr-1.5">
            {emoji}
          </span>
          {label}
        </span>
        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">{vnLabel}</span>
      </div>

      <div className="flex items-center gap-1" role="radiogroup" aria-label={`${label} rating`}>
        {[1, 2, 3, 4, 5].map((starNum) => {
          const filled = starNum <= value;
          return (
            <button
              key={starNum}
              type="button"
              role="radio"
              aria-checked={value === starNum}
              aria-label={`Rate ${label} ${starNum} out of 5 stars`}
              onClick={() => onChange(starNum)}
              className="p-1 rounded-lg hover:bg-amber-100/70 dark:hover:bg-amber-900/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              <Star
                className={`w-6 h-6 transition-colors ${
                  filled
                    ? 'fill-amber-400 text-amber-500'
                    : 'text-slate-300 dark:text-slate-600 hover:text-amber-300'
                }`}
                aria-hidden="true"
              />
            </button>
          );
        })}
        <span className="ml-auto font-mono tabular-nums text-xs font-bold text-slate-500 dark:text-slate-400">
          {value}/5
        </span>
      </div>
    </div>
  );
}
