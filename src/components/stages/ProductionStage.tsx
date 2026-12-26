import { useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Lightbulb,
  PartyPopper,
  Volume2,
} from 'lucide-react';
import type { ProductionData } from '../../types/lesson';
import { LessonImage } from '../LessonImage';
import {
  playCelebrationFanfare,
  playSuccessChime,
  speakEnglish,
} from '../../utils/speechAndSound';

interface ProductionStageProps {
  unitId: number;
  data: ProductionData;
  showVietnamese: boolean;
}

export function ProductionStage({
  unitId,
  data,
  showVietnamese,
}: ProductionStageProps) {
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});
  const [showHints, setShowHints] = useState(false);

  const completedCount = data.checklist.filter((c) => checkedSteps[c.id]).length;
  const allDone = completedCount === data.checklist.length;

  function toggleStep(id: string) {
    setCheckedSteps((prev) => {
      const nextVal = !prev[id];
      const nextState = { ...prev, [id]: nextVal };
      if (nextVal) {
        const nextCount = data.checklist.filter((c) => nextState[c.id]).length;
        if (nextCount === data.checklist.length) {
          playCelebrationFanfare(false);
        } else {
          playSuccessChime(false);
        }
      }
      return nextState;
    });
  }

  return (
    <section aria-labelledby="production-heading" className="space-y-6 animate-pop-in">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-bold ts-accent-text mb-1">
            {unitId === 1 ? 'Stage 4 · 8 mins' : 'Stage 5 · 8 mins'} · Free Speaking
          </p>
          <h2 id="production-heading" className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-50">
            {data.title}
          </h2>
          {showVietnamese && (
            <p className="text-base font-bold text-emerald-700 dark:text-emerald-400 mt-1">
              Thử thách nói tự nhiên theo 3 bước — không cần hoàn hảo, cứ tự tin nói nhé!
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={() => setShowHints((prev) => !prev)}
          aria-expanded={showHints}
          className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl text-sm font-bold transition-colors min-h-[44px] whitespace-nowrap shrink-0 ${
            showHints
              ? 'bg-amber-500 text-white hover:bg-amber-600'
              : 'bg-amber-50 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 border border-amber-300 dark:border-amber-700 hover:bg-amber-100 dark:hover:bg-amber-900/70'
          }`}
        >
          <Lightbulb className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{showHints ? 'Hide Sentence Frame Hints' : 'Show Hint / Sentence Frame'}</span>
        </button>
      </div>

      {/* Main Challenge Card */}
      <div className="ts-card border rounded-3xl p-6 sm:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-5">
            <LessonImage
              src={data.imageUrl}
              alt={data.imageAlt}
              fallbackEmoji={data.emoji}
              className="w-full h-64 lg:h-full object-cover rounded-2xl border border-slate-200 dark:border-slate-700"
            />
          </div>

          <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-slate-500 dark:text-slate-400 mb-2">
                <span>Real-Life Teen Scenario</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums ts-accent-text">
                  {completedCount} / {data.checklist.length} Steps Checked
                </span>
              </div>
              <p className="font-display text-2xl font-bold text-slate-900 dark:text-slate-50 leading-snug mb-2">
                {data.scenario}
              </p>
              {showVietnamese && (
                <p className="text-base font-bold text-emerald-700 dark:text-emerald-400">
                  {data.vietnameseScenario}
                </p>
              )}
            </div>

            {/* Interactive 3-Step Checklist */}
            <div className="space-y-3">
              <p className="text-sm font-bold text-slate-500 dark:text-slate-400">
                3-Step Speaking Checklist (Click each step as the student speaks)
              </p>
              {data.checklist.map((item, idx) => {
                const done = Boolean(checkedSteps[item.id]);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleStep(item.id)}
                    aria-pressed={done}
                    className={`w-full text-left flex items-start gap-4 p-4 rounded-2xl border-2 transition-all ${
                      done
                        ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-400 dark:border-emerald-700 text-emerald-950 dark:text-emerald-100'
                        : 'ts-soft hover:border-indigo-400 text-slate-900 dark:text-slate-100'
                    }`}
                  >
                    <span className="mt-0.5 shrink-0" aria-hidden="true">
                      {done ? (
                        <CheckCircle2 className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <Circle className="w-6 h-6 text-slate-400" />
                      )}
                    </span>
                    <div className="flex-1">
                      <p className="text-lg font-bold leading-snug">
                        <span className="ts-accent-text mr-1.5 tabular-nums">
                          Step {idx + 1}:
                        </span>
                        <span className={done ? 'line-through opacity-80' : ''}>
                          {item.step}
                        </span>
                      </p>
                      {showVietnamese && (
                        <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-400 mt-1">
                          {item.vietnamese}
                        </p>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {allDone && (
              <div
                role="status"
                className="flex items-center gap-3 px-5 py-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-100 font-bold animate-pop-in"
              >
                <PartyPopper className="w-6 h-6 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
                <span>
                  Challenge crushed! Ready for the Exit Ticket voice recording & Zalo certificate!
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Toggleable Hint / Sentence Frame Drawer */}
      {showHints && (
        <div
          data-testid="production-hint-drawer"
          className="bg-amber-50/70 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-800/70 rounded-3xl p-6 sm:p-7 space-y-4 animate-pop-in"
        >
          <div className="flex items-center gap-2 text-amber-900 dark:text-amber-200 font-display text-lg font-bold">
            <Lightbulb className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" aria-hidden="true" />
            <span>Need a boost? Use these Sentence Frames!</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {data.hintFrames.map((hint, idx) => (
              <div
                key={idx}
                className="ts-card border border-amber-200 dark:border-amber-800/70 rounded-2xl p-5 flex flex-col justify-between space-y-3"
              >
                <div>
                  <p className="font-display text-lg font-bold text-slate-900 dark:text-slate-50 leading-snug">
                    {hint.pattern}
                  </p>
                  {showVietnamese && (
                    <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400 mt-1">
                      {hint.vietnamese}
                    </p>
                  )}
                  <p className="text-sm font-semibold text-slate-600 dark:text-slate-300 mt-2">
                    Example: “{hint.example}”
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => speakEnglish(hint.example, 0.75)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold ts-accent-text hover:underline self-start"
                >
                  <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Listen (0.75x)</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
