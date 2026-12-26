import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Layers,
} from 'lucide-react';
import type { StageKey, Track, UnitData } from '../types/lesson';
import { getStagesForUnit } from '../utils/lessonLogic';
import { stopSpeaking } from '../utils/speechAndSound';
import { ReviewGameStage } from './stages/ReviewGameStage';
import { WarmupStage } from './stages/WarmupStage';
import { PresentationStage } from './stages/PresentationStage';
import { PracticeStage } from './stages/PracticeStage';
import { ProductionStage } from './stages/ProductionStage';
import { ExitTicketStage } from './stages/ExitTicketStage';

interface LessonWorkspaceProps {
  unit: UnitData;
  track: Track;
  showVietnamese: boolean;
  revealAnswers: boolean;
  onBackHome: () => void;
  onSelectUnit: (unitId: number) => void;
}

export function LessonWorkspace({
  unit,
  track,
  showVietnamese,
  revealAnswers,
  onBackHome,
  onSelectUnit,
}: LessonWorkspaceProps) {
  const stages = getStagesForUnit(unit.id);
  const [activeStageKey, setActiveStageKey] = useState<StageKey>(stages[0].key);
  const [visitedStages, setVisitedStages] = useState<Record<string, boolean>>({
    [stages[0].key]: true,
  });

  // Reset stage to first stage when switching units
  useEffect(() => {
    const unitStages = getStagesForUnit(unit.id);
    setActiveStageKey(unitStages[0].key);
    setVisitedStages({ [unitStages[0].key]: true });
    stopSpeaking();
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [unit.id]);

  const currentStageIdx = stages.findIndex((s) => s.key === activeStageKey);
  const safeStageIdx = currentStageIdx === -1 ? 0 : currentStageIdx;

  function goToStage(key: StageKey) {
    stopSpeaking();
    setActiveStageKey(key);
    setVisitedStages((prev) => ({ ...prev, [key]: true }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handlePrevStage() {
    if (safeStageIdx > 0) {
      goToStage(stages[safeStageIdx - 1].key);
    }
  }

  function handleNextStage() {
    if (safeStageIdx < stages.length - 1) {
      goToStage(stages[safeStageIdx + 1].key);
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Strict 3-Zone Top Bar */}
      <header className="no-print sticky top-0 z-30 ts-header backdrop-blur-md border-b">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={onBackHome}
            className="font-display text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 hover:opacity-80 transition-opacity whitespace-nowrap shrink-0"
          >
            TeenSpeak 1-on-1
          </button>

          <nav
            aria-label="Quick unit navigation"
            className="hidden md:flex items-center gap-6 text-sm font-bold text-slate-600 dark:text-slate-300"
          >
            <button
              type="button"
              onClick={onBackHome}
              className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              All 24 Units
            </button>
            <button
              type="button"
              onClick={() => onSelectUnit(1)}
              className={`transition-colors whitespace-nowrap shrink-0 ${
                unit.id === 1 ? 'ts-accent-text' : 'hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Unit 1
            </button>
            <button
              type="button"
              onClick={() => onSelectUnit(2)}
              className={`transition-colors whitespace-nowrap shrink-0 ${
                unit.id === 2 ? 'ts-accent-text' : 'hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Unit 2
            </button>
            <button
              type="button"
              onClick={() => onSelectUnit(3)}
              className={`transition-colors whitespace-nowrap shrink-0 ${
                unit.id === 3 ? 'ts-accent-text' : 'hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Unit 3
            </button>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl ts-card border hover:opacity-90 text-slate-800 dark:text-slate-100 text-sm font-bold transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>All Units</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 pt-7 pb-32 space-y-7">
        {/* Unit Title Header */}
        <div className="no-print flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <span
              className={`w-14 h-14 rounded-2xl ${track.accentBg} dark:bg-slate-800 border ${track.accentBorder} dark:border-slate-700 flex items-center justify-center text-3xl shrink-0`}
              aria-hidden="true"
            >
              {unit.emoji}
            </span>
            <div>
              <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
                <span className="ts-accent-text">
                  Track {track.id}: {track.title}
                </span>
                <span className="mx-2" aria-hidden="true">·</span>
                <span>Unit {unit.id} of 24</span>
                <span className="mx-2" aria-hidden="true">·</span>
                <span>Level {unit.cefrLevel}</span>
                <span className="mx-2" aria-hidden="true">·</span>
                <span>45 mins</span>
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-50 leading-tight">
                Unit {unit.id}: {unit.title}
              </h1>
              {showVietnamese && (
                <p className="text-sm font-bold text-emerald-700 dark:text-emerald-400">
                  {unit.vietnameseTitle}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Horizontal Lesson Step Bar */}
        <nav
          aria-label="Lesson Stages"
          className="no-print ts-card border rounded-2xl p-2 overflow-x-auto"
        >
          <ol className="flex items-center gap-1.5 min-w-max">
            {stages.map((stage, idx) => {
              const isActive = stage.key === activeStageKey;
              const isVisited = Boolean(visitedStages[stage.key]);

              return (
                <li key={stage.key} className="flex-1">
                  <button
                    type="button"
                    onClick={() => goToStage(stage.key)}
                    aria-current={isActive ? 'step' : undefined}
                    className={`w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-colors whitespace-nowrap shrink-0 min-h-[44px] ${
                      isActive
                        ? 'ts-accent-btn shadow-xs'
                        : isVisited
                          ? 'ts-accent-soft ts-accent-text hover:opacity-90'
                          : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <span
                      className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold tabular-nums shrink-0 ${
                        isActive
                          ? 'bg-white/20 text-white'
                          : isVisited
                            ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {isVisited && !isActive ? (
                        <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        idx + 1
                      )}
                    </span>
                    <span>{stage.label}</span>
                    <span
                      className={`text-xs tabular-nums ${
                        isActive ? 'text-white/80' : 'text-slate-400 dark:text-slate-500'
                      }`}
                    >
                      {stage.minutes}m
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>

        {/* Stage Content OR Unpopulated Blueprint Preview */}
        {unit.isPopulated && unit.lesson ? (
          <>
            {activeStageKey === 'review' && unit.lesson.reviewGame && (
              <ReviewGameStage
                data={unit.lesson.reviewGame}
                showVietnamese={showVietnamese}
                revealAnswers={revealAnswers}
              />
            )}

            {activeStageKey === 'warmup' && (
              <WarmupStage
                data={unit.lesson.warmup}
                unitId={unit.id}
                showVietnamese={showVietnamese}
              />
            )}

            {activeStageKey === 'presentation' && (
              <PresentationStage
                unitId={unit.id}
                vocabulary={unit.lesson.vocabulary}
                sentenceFrames={unit.lesson.sentenceFrames}
                showVietnamese={showVietnamese}
              />
            )}

            {activeStageKey === 'practice' && (
              <PracticeStage
                unitId={unit.id}
                data={unit.lesson.practice}
                showVietnamese={showVietnamese}
                revealAnswers={revealAnswers}
              />
            )}

            {activeStageKey === 'production' && (
              <ProductionStage
                unitId={unit.id}
                data={unit.lesson.production}
                showVietnamese={showVietnamese}
              />
            )}

            {activeStageKey === 'exit' && (
              <ExitTicketStage
                unit={unit}
                track={track}
                data={unit.lesson.exitTicket}
                showVietnamese={showVietnamese}
              />
            )}

            {/* Bottom Stage Prev/Next Bar (left-aligned to keep bottom-right clear for floating Teacher Control Bar) */}
            <div className="no-print pt-5 border-t border-slate-200/80 dark:border-slate-700/80 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handlePrevStage}
                disabled={safeStageIdx === 0}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl ts-card border hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed text-slate-800 dark:text-slate-100 text-sm font-bold min-h-[48px] whitespace-nowrap shrink-0"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>
                  {safeStageIdx > 0
                    ? `Back: ${stages[safeStageIdx - 1].shortLabel}`
                    : 'First Stage'}
                </span>
              </button>

              {safeStageIdx < stages.length - 1 ? (
                <button
                  type="button"
                  onClick={handleNextStage}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl ts-accent-btn text-sm font-bold min-h-[48px] whitespace-nowrap shrink-0"
                >
                  <span>Next: {stages[safeStageIdx + 1].label}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onBackHome}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold min-h-[48px] whitespace-nowrap shrink-0"
                >
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  <span>Finish Lesson & Return Home</span>
                </button>
              )}

              <p className="hidden sm:block text-sm font-bold text-slate-500 dark:text-slate-400 tabular-nums ml-2">
                Stage {safeStageIdx + 1} of {stages.length} · {stages[safeStageIdx].label}
              </p>
            </div>
          </>
        ) : (
          /* Clean Blueprint Preview for Remaining 22 Units (Unlocked & Structured) */
          <div className="ts-card border rounded-3xl p-8 space-y-6 animate-pop-in">
            <div className="max-w-2xl space-y-3">
              <p className="text-xs font-bold ts-accent-text">
                Unit {unit.id} Curriculum Blueprint · Ready to Populate
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-50">
                {unit.emoji} {unit.title}
              </h2>
              <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                {unit.summary}
              </p>
              {showVietnamese && (
                <p className="text-base font-bold text-emerald-700 dark:text-emerald-400">
                  Chủ đề: {unit.vietnameseTitle}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {stages.map((stage, idx) => (
                <div
                  key={stage.key}
                  className="p-5 rounded-2xl ts-soft border space-y-1.5"
                >
                  <div className="flex items-center justify-between text-xs font-bold text-slate-500 dark:text-slate-400">
                    <span className="ts-accent-text">Stage {idx + 1}</span>
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                      {stage.minutes} mins
                    </span>
                  </div>
                  <p className="font-display text-lg font-bold text-slate-900 dark:text-slate-100">
                    {stage.label}
                  </p>
                  {showVietnamese && (
                    <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                      {stage.vnLabel}
                    </p>
                  )}
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-slate-200/70 dark:border-slate-700/70 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-500 dark:text-slate-400">
                <Layers className="w-4 h-4 ts-accent-text shrink-0" aria-hidden="true" />
                <span>
                  Lesson content for Unit {unit.id} plugs directly into the curriculum dataset.
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onSelectUnit(1)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl ts-accent-btn text-sm font-bold min-h-[44px] whitespace-nowrap shrink-0"
                >
                  <BookOpen className="w-4 h-4" aria-hidden="true" />
                  <span>Try Full Unit 1</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSelectUnit(2)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold min-h-[44px] whitespace-nowrap shrink-0"
                >
                  <BookOpen className="w-4 h-4" aria-hidden="true" />
                  <span>Try Full Unit 2</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSelectUnit(3)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-bold min-h-[44px] whitespace-nowrap shrink-0"
                >
                  <BookOpen className="w-4 h-4" aria-hidden="true" />
                  <span>Try Full Unit 3</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
