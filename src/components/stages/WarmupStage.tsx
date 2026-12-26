import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Link2,
  MessageCircle,
  Play,
  RotateCcw,
  Timer,
  Video,
  Volume2,
} from 'lucide-react';
import type { WarmupData } from '../../types/lesson';
import { LessonImage } from '../LessonImage';
import { parseSafeVideoEmbedUrl } from '../../utils/lessonLogic';
import {
  playCelebrationFanfare,
  playCountdownTick,
  speakEnglish,
} from '../../utils/speechAndSound';

interface WarmupStageProps {
  data: WarmupData;
  unitId: number;
  showVietnamese: boolean;
}

type WarmupTab = 'scavenger' | 'question' | 'video';

export function WarmupStage({
  data,
  unitId,
  showVietnamese,
}: WarmupStageProps) {
  const [activeTab, setActiveTab] = useState<WarmupTab>('scavenger');

  // 15-second Scavenger Hunt countdown state
  const initialSec = data.scavengerHunt.durationSeconds;
  const [secondsLeft, setSecondsLeft] = useState(initialSec);
  const [huntRunning, setHuntRunning] = useState(false);
  const [huntDone, setHuntDone] = useState(false);

  // Optional custom YouTube embed URL
  const [videoInput, setVideoInput] = useState(data.videoPrompt.defaultEmbedUrl ?? '');
  const [embedUrl, setEmbedUrl] = useState<string | null>(null);
  const [videoError, setVideoError] = useState<string | null>(null);
  const [playingClipIdx, setPlayingClipIdx] = useState<number | null>(null);

  useEffect(() => {
    setSecondsLeft(data.scavengerHunt.durationSeconds);
    setHuntRunning(false);
    setHuntDone(false);
  }, [data.scavengerHunt.durationSeconds, unitId]);

  useEffect(() => {
    if (!huntRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          setHuntRunning(false);
          setHuntDone(true);
          playCelebrationFanfare(false);
          return 0;
        }
        playCountdownTick(prev <= 4, false);
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [huntRunning]);

  function startScavengerCountdown() {
    if (secondsLeft === 0) {
      setSecondsLeft(initialSec);
    }
    setHuntDone(false);
    setHuntRunning(true);
    playCountdownTick(false, false);
  }

  function resetScavengerCountdown() {
    setHuntRunning(false);
    setHuntDone(false);
    setSecondsLeft(initialSec);
  }

  function handleLoadYoutube(e: React.FormEvent) {
    e.preventDefault();
    if (!videoInput.trim()) {
      setEmbedUrl(null);
      setVideoError(null);
      return;
    }
    const parsed = parseSafeVideoEmbedUrl(videoInput);
    if (!parsed) {
      setVideoError('Please paste a valid YouTube link (youtube.com/watch?v=... or youtu.be/...).');
      setEmbedUrl(null);
      return;
    }
    setVideoError(null);
    setEmbedUrl(parsed);
  }

  const progressPct = Math.max(0, Math.min(100, (secondsLeft / initialSec) * 100));

  return (
    <section aria-labelledby="warmup-heading" className="space-y-6 animate-pop-in">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-bold text-orange-600 dark:text-orange-400 mb-1">
            {unitId === 1 ? 'Stage 1 · 7 mins' : 'Stage 2 · 5 mins'} · Icebreaker
          </p>
          <h2 id="warmup-heading" className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-50">
            Warm-up Opener
          </h2>
          {showVietnamese && (
            <p className="text-base font-semibold text-emerald-700 dark:text-emerald-400 mt-1">
              Hoạt động khởi động vui vẻ giúp em tự tin mở lời ngay đầu buổi!
            </p>
          )}
        </div>

        {/* 3 Warm-up Format Switcher */}
        <div
          role="tablist"
          aria-label="Warm-up formats"
          className="flex flex-wrap items-center gap-1 p-1 ts-soft border rounded-2xl"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'scavenger'}
            onClick={() => setActiveTab('scavenger')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold transition-colors whitespace-nowrap shrink-0 min-h-[40px] ${
              activeTab === 'scavenger'
                ? 'ts-card text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Timer className="w-4 h-4 text-orange-500" aria-hidden="true" />
            <span>Scavenger Hunt</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'question'}
            onClick={() => setActiveTab('question')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold transition-colors whitespace-nowrap shrink-0 min-h-[40px] ${
              activeTab === 'question'
                ? 'ts-card text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <MessageCircle className="w-4 h-4 ts-accent-text" aria-hidden="true" />
            <span>Guiding Question</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'video'}
            onClick={() => setActiveTab('video')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold transition-colors whitespace-nowrap shrink-0 min-h-[40px] ${
              activeTab === 'video'
                ? 'ts-card text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Video className="w-4 h-4 text-sky-500" aria-hidden="true" />
            <span>Video Prompt</span>
          </button>
        </div>
      </div>

      {/* FORMAT 1: SCAVENGER HUNT WITH GIANT 15s COUNTDOWN */}
      {activeTab === 'scavenger' && (
        <div className="ts-card border rounded-3xl p-6 sm:p-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="text-6xl" aria-hidden="true">
                {data.scavengerHunt.emoji}
              </div>
              <h3 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-slate-50 leading-tight">
                {data.scavengerHunt.prompt}
              </h3>
              {showVietnamese && (
                <p className="text-lg font-bold text-emerald-700 dark:text-emerald-400">
                  {data.scavengerHunt.vietnamesePrompt}
                </p>
              )}

              <div className="pt-3 border-t border-slate-200/70 dark:border-slate-700/70">
                <p className="text-sm font-bold text-slate-500 dark:text-slate-400 mb-1">
                  Teacher Follow-Up Prompt
                </p>
                <p className="text-lg font-bold text-slate-800 dark:text-slate-100">
                  “{data.scavengerHunt.followUpQuestion}”
                </p>
                {showVietnamese && (
                  <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-400 mt-1">
                    {data.scavengerHunt.vietnameseFollowUp}
                  </p>
                )}
              </div>
            </div>

            {/* Giant 15s Countdown Box */}
            <div className="lg:col-span-5 bg-orange-50/80 dark:bg-orange-950/35 border border-orange-200 dark:border-orange-800/70 rounded-3xl p-7 text-center flex flex-col items-center justify-center">
              <p className="text-sm font-bold text-orange-800 dark:text-orange-300 mb-2">
                {huntDone
                  ? 'Time is up! Show your camera!'
                  : huntRunning
                    ? 'Go! Go! Go!'
                    : `${initialSec}-Second Challenge`}
              </p>

              <div
                data-testid="scavenger-countdown-value"
                className={`font-mono tabular-nums text-7xl sm:text-8xl font-bold tracking-tight my-2 transition-transform ${
                  huntRunning && secondsLeft <= 5
                    ? 'text-rose-600 scale-105'
                    : huntDone
                      ? 'text-emerald-600'
                      : 'text-orange-600'
                }`}
              >
                {secondsLeft}s
              </div>

              {/* Clean Progress Bar */}
              <div className="w-full h-3 bg-white rounded-full overflow-hidden border border-orange-200 my-4">
                <div
                  className={`h-full transition-all duration-500 ${
                    huntDone
                      ? 'bg-emerald-500'
                      : secondsLeft <= 5
                        ? 'bg-rose-500'
                        : 'bg-orange-500'
                  }`}
                  style={{ width: `${progressPct}%` }}
                />
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 w-full mt-2">
                {!huntRunning ? (
                  <button
                    type="button"
                    onClick={startScavengerCountdown}
                    className="flex-1 min-w-[180px] inline-flex items-center justify-center gap-2.5 px-6 py-4 rounded-2xl bg-orange-500 hover:bg-orange-600 text-white font-display text-lg font-bold shadow-sm transition-colors min-h-[56px]"
                  >
                    <Play className="w-5 h-5" aria-hidden="true" />
                    <span>{huntDone ? 'Play Again (15s)' : `Start ${initialSec}s Countdown`}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setHuntRunning(false)}
                    className="flex-1 min-w-[180px] inline-flex items-center justify-center gap-2 px-6 py-4 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-display text-lg font-bold min-h-[56px]"
                  >
                    <span>Pause ({secondsLeft}s)</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={resetScavengerCountdown}
                  aria-label="Reset 15-second scavenger hunt timer"
                  className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-white hover:bg-orange-100 border border-orange-200 text-orange-700 transition-colors shrink-0"
                >
                  <RotateCcw className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>

              {huntDone && (
                <p className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-700 mt-4">
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  <span>Awesome hustle! Now describe what you found!</span>
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* FORMAT 2: GUIDING QUESTION + LARGE VISUAL CARD */}
      {activeTab === 'question' && (
        <div className="ts-card border rounded-3xl p-6 sm:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-6">
              <LessonImage
                src={data.guidingQuestion.imageUrl}
                alt={data.guidingQuestion.imageAlt}
                fallbackEmoji={data.guidingQuestion.emoji}
                className="w-full h-72 lg:h-full object-cover rounded-2xl border border-slate-200 dark:border-slate-700"
              />
            </div>

            <div className="lg:col-span-6 flex flex-col justify-center space-y-5">
              <div className="text-5xl" aria-hidden="true">
                {data.guidingQuestion.emoji}
              </div>
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-50 leading-snug">
                {data.guidingQuestion.question}
              </h3>

              {showVietnamese && (
                <p className="text-lg font-bold text-emerald-700 dark:text-emerald-400">
                  {data.guidingQuestion.vietnameseQuestion}
                </p>
              )}

              <div className="p-5 rounded-2xl ts-accent-soft border">
                <p className="text-xs font-bold ts-accent-text mb-1.5">
                  Speaking Starter (Read together)
                </p>
                <p className="font-display text-xl font-bold text-slate-900 dark:text-slate-50">
                  “{data.guidingQuestion.starterHint}”
                </p>
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => speakEnglish(data.guidingQuestion.question, 0.75)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl ts-soft border hover:opacity-90 text-slate-800 dark:text-slate-100 text-sm font-bold min-h-[44px]"
                >
                  <Volume2 className="w-4 h-4 ts-accent-text" aria-hidden="true" />
                  <span>Listen to Question (Slow 0.75x)</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FORMAT 3: OPTIONAL EMBEDDED SHORT VIDEO PROMPT BOX */}
      {activeTab === 'video' && (
        <div className="ts-card border rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="max-w-3xl">
            <h3 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-50 mb-2">
              {data.videoPrompt.title}
            </h3>
            <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              {data.videoPrompt.watchPrompt}
            </p>
            {showVietnamese && (
              <p className="text-base font-bold text-emerald-700 dark:text-emerald-400 mt-1.5">
                {data.videoPrompt.vietnameseWatchPrompt}
              </p>
            )}
          </div>

          {/* Built-in Audio Story Clips */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {data.videoPrompt.suggestedClips.map((clip, idx) => {
              const isPlaying = playingClipIdx === idx;
              return (
                <div
                  key={clip.label}
                  className={`rounded-2xl p-5 border flex flex-col justify-between transition-colors ${
                    isPlaying
                      ? 'bg-sky-50 dark:bg-sky-950/60 border-sky-400'
                      : 'ts-soft'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="text-xs font-bold text-sky-700 dark:text-sky-300">
                        {clip.label}
                      </span>
                      <span className="text-3xl" aria-hidden="true">
                        {clip.emoji}
                      </span>
                    </div>
                    <p className="text-base font-bold text-slate-800 dark:text-slate-100 leading-relaxed mb-4">
                      {clip.caption}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setPlayingClipIdx(idx);
                      speakEnglish(
                        clip.spokenCue,
                        0.75,
                        () => setPlayingClipIdx(idx),
                        () => setPlayingClipIdx(null),
                      );
                    }}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl ts-card border hover:opacity-90 text-slate-800 dark:text-slate-100 text-sm font-bold min-h-[42px]"
                  >
                    <Play className="w-4 h-4 text-sky-500" aria-hidden="true" />
                    <span>{isPlaying ? 'Playing Clip...' : 'Play Spoken Clip'}</span>
                  </button>
                </div>
              );
            })}
          </div>

          {/* Optional YouTube Clip Embed Input for Teachers */}
          <div className="pt-5 border-t border-slate-200/70 dark:border-slate-700/70">
            <form onSubmit={handleLoadYoutube} className="flex flex-wrap items-end gap-3">
              <div className="flex-1 min-w-[240px]">
                <label
                  htmlFor="warmup-youtube-url"
                  className="block text-sm font-bold text-slate-700 dark:text-slate-200 mb-1.5"
                >
                  Optional: Embed a short YouTube clip for screen share
                </label>
                <input
                  id="warmup-youtube-url"
                  type="url"
                  value={videoInput}
                  onChange={(e) => setVideoInput(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=..."
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 ts-soft text-slate-900 dark:text-slate-100 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500 min-h-[44px]"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl ts-accent-btn text-sm font-bold min-h-[44px] whitespace-nowrap shrink-0"
              >
                <Link2 className="w-4 h-4" aria-hidden="true" />
                <span>Load Video</span>
              </button>
            </form>

            {videoError && (
              <p role="alert" className="text-sm font-bold text-rose-600 mt-2">
                {videoError}
              </p>
            )}

            {embedUrl && (
              <div className="mt-4 aspect-video w-full max-w-2xl rounded-2xl overflow-hidden border border-slate-200 bg-slate-900">
                <iframe
                  src={embedUrl}
                  title="Warm-up short video prompt"
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
