import { useState } from 'react';
import { ArrowRight, BookOpen, CheckCircle2, Clock } from 'lucide-react';
import { CURRICULUM_UNITS, TRACKS } from '../data/curriculum';
import type { TrackId, UnitData } from '../types/lesson';
import { filterUnitsByTrack } from '../utils/lessonLogic';

interface HomeDashboardProps {
  onOpenUnit: (unitId: number) => void;
  showVietnamese: boolean;
}

export function HomeDashboard({
  onOpenUnit,
  showVietnamese,
}: HomeDashboardProps) {
  const [selectedTrack, setSelectedTrack] = useState<TrackId | 'all'>('all');

  const visibleTracks =
    selectedTrack === 'all'
      ? TRACKS
      : TRACKS.filter((track) => track.id === selectedTrack);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Strict 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 ts-header backdrop-blur-md border-b">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setSelectedTrack('all');
            }}
            className="font-display text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0"
          >
            TeenSpeak 1-on-1
          </a>

          <nav
            aria-label="Curriculum Tracks"
            className="hidden md:flex items-center gap-6 text-sm font-bold text-slate-600 dark:text-slate-300"
          >
            {TRACKS.map((track) => (
              <button
                key={track.id}
                type="button"
                onClick={() => setSelectedTrack(track.id)}
                className={`transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 ${
                  selectedTrack === track.id
                    ? 'ts-accent-text border-current'
                    : 'border-transparent hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                Track {track.id}
              </button>
            ))}
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => onOpenUnit(1)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl ts-accent-btn text-sm font-bold transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
            >
              <span>Start Unit 1</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 pt-10 pb-28">
        {/* Clean Screen-Share Hero Intro */}
        <section className="mb-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-center">
              <p className="text-sm font-bold ts-accent-text mb-3">
                A1 to A2- CEFR Speaking Curriculum · 24 Units · 45 Mins / Lesson
              </p>
              <h1 className="font-display text-3xl sm:text-5xl font-bold text-slate-900 dark:text-slate-50 tracking-tight leading-[1.12] mb-4">
                Screen-share English lessons built for{' '}
                <span className="whitespace-nowrap">1-on-1</span> teen tutoring
              </h1>
              <p className="text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl mb-7">
                Open any of the 24 units directly—no locking. Designed for low-proficiency
                Vietnamese teens with big readable slides, clickable sentence frames,
                slow/normal audio, and a printable Zalo keepsake card.
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onOpenUnit(1)}
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-2xl ts-accent-btn text-base font-bold transition-colors shadow-sm min-h-[48px] whitespace-nowrap shrink-0"
                >
                  <span>Open Unit 1: All About Me</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onOpenUnit(3)}
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-2xl ts-card hover:opacity-95 border text-slate-900 dark:text-slate-100 text-base font-bold transition-colors min-h-[48px] whitespace-nowrap shrink-0"
                >
                  <span>Open Unit 3: My Room</span>
                  <ArrowRight className="w-4 h-4 text-orange-500" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Clean Quick-Launch Feature Spotlight */}
            <div className="lg:col-span-5 ts-card border rounded-3xl p-6 flex flex-col justify-between">
              <div>
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-2">
                  Ready to teach right now · Full 6-stage flow
                </p>
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-50 mb-4">
                  Featured Interactive Lessons
                </h2>
                <div className="space-y-2.5">
                  {[1, 2, 3].map((featuredId) => {
                    const unit = CURRICULUM_UNITS.find((u) => u.id === featuredId)!;
                    return (
                      <button
                        key={unit.id}
                        type="button"
                        onClick={() => onOpenUnit(unit.id)}
                        className="w-full text-left flex items-center gap-4 p-3.5 rounded-2xl ts-soft border hover:border-indigo-400 dark:hover:border-indigo-400 transition-all group"
                      >
                        <span
                          className="w-12 h-12 rounded-xl ts-card border flex items-center justify-center text-2xl shrink-0"
                          aria-hidden="true"
                        >
                          {unit.emoji}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>Unit {unit.id} · Full Lesson</span>
                          </div>
                          <p className="font-display text-base font-bold text-slate-900 dark:text-slate-100 truncate">
                            {unit.title}
                          </p>
                          {showVietnamese && (
                            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 truncate">
                              {unit.vietnameseTitle}
                            </p>
                          )}
                        </div>
                        <ArrowRight
                          className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-all shrink-0"
                          aria-hidden="true"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-200/70 dark:border-slate-700/70 flex items-center justify-between text-xs font-bold text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 ts-accent-text" aria-hidden="true" />
                  45-min paced stages
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-orange-500" aria-hidden="true" />
                  All 24 units unlocked
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Interactive Track Filter Bar */}
        <section aria-label="Filter curriculum by track" className="mb-8">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200/80 dark:border-slate-700/80">
            <div
              role="tablist"
              aria-label="Track filters"
              className="flex flex-wrap items-center gap-1.5 p-1.5 ts-soft border rounded-2xl"
            >
              <button
                type="button"
                role="tab"
                aria-selected={selectedTrack === 'all'}
                onClick={() => setSelectedTrack('all')}
                className={`px-4 py-2 rounded-xl text-sm font-bold transition-colors whitespace-nowrap shrink-0 min-h-[40px] ${
                  selectedTrack === 'all'
                    ? 'ts-card shadow-xs text-slate-900 dark:text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                All 24 Units
              </button>
              {TRACKS.map((track) => (
                <button
                  key={track.id}
                  type="button"
                  role="tab"
                  aria-selected={selectedTrack === track.id}
                  onClick={() => setSelectedTrack(track.id)}
                  className={`px-4 py-2 rounded-xl text-sm font-bold transition-colors whitespace-nowrap shrink-0 min-h-[40px] ${
                    selectedTrack === track.id
                      ? 'ts-card shadow-xs text-slate-900 dark:text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Track {track.id}: {track.title}
                </button>
              ))}
            </div>
            <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
              Showing {filterUnitsByTrack(CURRICULUM_UNITS, selectedTrack).length} of 24 units
            </p>
          </div>
        </section>

        {/* 4 Tracks & 24 Unit Cards */}
        <div className="space-y-12">
          {visibleTracks.map((track) => {
            const units = filterUnitsByTrack(CURRICULUM_UNITS, track.id);
            return (
              <section key={track.id} aria-labelledby={`track-heading-${track.id}`}>
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-5">
                  <div>
                    <h2
                      id={`track-heading-${track.id}`}
                      className="font-display text-2xl font-bold text-slate-900 dark:text-slate-50 flex items-center gap-2.5"
                    >
                      <span aria-hidden="true">{track.emoji}</span>
                      <span>
                        Track {track.id}: {track.title}
                      </span>
                    </h2>
                    <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 mt-1">
                      {track.subtitle}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {units.map((unit) => (
                    <UnitCard
                      key={unit.id}
                      unit={unit}
                      accentBg={track.accentBg}
                      accentText={track.accentText}
                      showVietnamese={showVietnamese}
                      onOpen={() => onOpenUnit(unit.id)}
                    />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      </main>
    </div>
  );
}

interface UnitCardProps {
  unit: UnitData;
  accentBg: string;
  accentText: string;
  showVietnamese: boolean;
  onOpen: () => void;
}

function UnitCard({
  unit,
  accentBg,
  accentText,
  showVietnamese,
  onOpen,
}: UnitCardProps) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className={`text-left group ts-card rounded-3xl p-6 border transition-all duration-150 flex flex-col justify-between min-h-[196px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900 ${
        unit.isPopulated
          ? 'ring-1 ring-inset ring-indigo-300/60 dark:ring-indigo-400/40 hover:-translate-y-0.5 shadow-sm'
          : 'hover:-translate-y-0.5'
      }`}
    >
      <div>
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-500 dark:text-slate-400 tabular-nums">
            <span className={`${accentText} dark:text-indigo-300`}>Unit {unit.id}</span>
            <span aria-hidden="true">·</span>
            <span>{unit.cefrLevel}</span>
            <span aria-hidden="true">·</span>
            <span className={unit.isPopulated ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-400 dark:text-slate-500'}>
              {unit.isPopulated ? 'Full Interactive' : 'Outline Ready'}
            </span>
          </div>
          <span
            className={`w-11 h-11 rounded-2xl ${accentBg} dark:bg-slate-800 flex items-center justify-center text-2xl shrink-0`}
            aria-hidden="true"
          >
            {unit.emoji}
          </span>
        </div>

        <h3 className="font-display text-xl font-bold text-slate-900 dark:text-slate-50 group-hover:opacity-85 transition-colors leading-snug mb-1.5">
          {unit.title}
        </h3>

        {showVietnamese && (
          <p className="text-sm font-bold text-emerald-700 dark:text-emerald-400 mb-2">
            {unit.vietnameseTitle}
          </p>
        )}

        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          {unit.summary}
        </p>
      </div>

      <div className="mt-5 pt-3.5 border-t border-slate-200/70 dark:border-slate-700/70 flex items-center justify-between text-sm font-bold">
        <span className={unit.isPopulated ? 'ts-accent-text' : 'text-slate-600 dark:text-slate-300'}>
          {unit.isPopulated ? 'Start 45-Min Lesson' : 'Preview Unit Plan'}
        </span>
        <ArrowRight
          className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-all"
          aria-hidden="true"
        />
      </div>
    </button>
  );
}
