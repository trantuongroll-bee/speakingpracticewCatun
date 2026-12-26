import { useState } from 'react';
import { MousePointerClick, RefreshCw, Turtle, Volume2 } from 'lucide-react';
import type { FrameSlot, SentenceFrame, VocabItem } from '../../types/lesson';
import { buildFrameSentence, cycleSlotIndex } from '../../utils/lessonLogic';
import { playSoftFlip, speakEnglish } from '../../utils/speechAndSound';

interface PresentationStageProps {
  unitId: number;
  vocabulary: VocabItem[];
  sentenceFrames: SentenceFrame[];
  showVietnamese: boolean;
}

const SLOT_STYLES: Record<
  FrameSlot['colorScheme'],
  { bg: string; border: string; text: string; labelText: string }
> = {
  indigo: {
    bg: 'bg-indigo-100 dark:bg-indigo-950/80 hover:bg-indigo-200/80 dark:hover:bg-indigo-900/80',
    border: 'border-indigo-300 dark:border-indigo-500/70',
    text: 'text-indigo-900 dark:text-indigo-100',
    labelText: 'text-indigo-600 dark:text-indigo-300',
  },
  coral: {
    bg: 'bg-orange-100 dark:bg-orange-950/80 hover:bg-orange-200/80 dark:hover:bg-orange-900/80',
    border: 'border-orange-300 dark:border-orange-500/70',
    text: 'text-orange-900 dark:text-orange-100',
    labelText: 'text-orange-600 dark:text-orange-300',
  },
  emerald: {
    bg: 'bg-emerald-100 dark:bg-emerald-950/80 hover:bg-emerald-200/80 dark:hover:bg-emerald-900/80',
    border: 'border-emerald-300 dark:border-emerald-500/70',
    text: 'text-emerald-900 dark:text-emerald-100',
    labelText: 'text-emerald-600 dark:text-emerald-300',
  },
  amber: {
    bg: 'bg-amber-100 dark:bg-amber-950/80 hover:bg-amber-200/80 dark:hover:bg-amber-900/80',
    border: 'border-amber-300 dark:border-amber-500/70',
    text: 'text-amber-900 dark:text-amber-100',
    labelText: 'text-amber-700 dark:text-amber-300',
  },
  sky: {
    bg: 'bg-sky-100 dark:bg-sky-950/80 hover:bg-sky-200/80 dark:hover:bg-sky-900/80',
    border: 'border-sky-300 dark:border-sky-500/70',
    text: 'text-sky-900 dark:text-sky-100',
    labelText: 'text-sky-700 dark:text-sky-300',
  },
};

export function PresentationStage({
  unitId,
  vocabulary,
  sentenceFrames,
  showVietnamese,
}: PresentationStageProps) {
  const [speakingKey, setSpeakingKey] = useState<string | null>(null);
  const [slotSelections, setSlotSelections] = useState<
    Record<string, Record<string, number>>
  >({});

  function handleSpeak(key: string, text: string, rate: 0.75 | 1.0) {
    setSpeakingKey(key);
    speakEnglish(
      text,
      rate,
      () => setSpeakingKey(key),
      () => setSpeakingKey((curr) => (curr === key ? null : curr)),
    );
  }

  function handleCycleSlot(frameId: string, slot: FrameSlot) {
    playSoftFlip(false);
    setSlotSelections((prev) => {
      const currentFrameSlots = prev[frameId] ?? {};
      const currentIdx = currentFrameSlots[slot.id] ?? 0;
      const nextIdx = cycleSlotIndex(currentIdx, slot.options.length);
      return {
        ...prev,
        [frameId]: {
          ...currentFrameSlots,
          [slot.id]: nextIdx,
        },
      };
    });
  }

  return (
    <section aria-labelledby="presentation-heading" className="space-y-10 animate-pop-in">
      {/* PART A: VOCABULARY */}
      <div className="space-y-5">
        <div>
          <p className="text-sm font-bold ts-accent-text mb-1">
            {unitId === 1 ? 'Stage 2 · 13 mins' : 'Stage 3 · 10 mins'} · New Words & Patterns
          </p>
          <h2 id="presentation-heading" className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-50">
            Part A: Key Vocabulary ({vocabulary.length} Words)
          </h2>
          {showVietnamese && (
            <p className="text-base font-semibold text-emerald-700 dark:text-emerald-400 mt-1">
              Nghe tốc độ chậm (0.75x) rồi đọc theo thầy/cô ở tốc độ bình thường (1.0x)!
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {vocabulary.map((item) => {
            const slowKey = `${item.id}-slow`;
            const normalKey = `${item.id}-normal`;
            return (
              <article
                key={item.id}
                className="ts-card border rounded-3xl p-6 flex flex-col justify-between transition-colors hover:border-indigo-400"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <span
                      className="w-16 h-16 rounded-2xl ts-soft border flex items-center justify-center text-4xl shrink-0"
                      aria-hidden="true"
                    >
                      {item.emoji}
                    </span>
                    <span className="font-mono text-sm font-semibold text-slate-500 dark:text-slate-400 pt-1">
                      {item.phonetic}
                    </span>
                  </div>

                  <h3 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-50 tracking-tight mb-1">
                    {item.word}
                  </h3>

                  {showVietnamese && (
                    <p
                      data-testid={`vocab-vn-${item.id}`}
                      className="text-base font-bold text-emerald-700 dark:text-emerald-400 mb-3"
                    >
                      {item.vietnamese}
                    </p>
                  )}

                  <p className="text-sm font-semibold text-slate-600 dark:text-slate-300 leading-relaxed mt-2">
                    “{item.example}”
                  </p>
                </div>

                {/* Web Speech API Listen Buttons (0.75x Slow & 1.0x Normal) */}
                <div className="mt-5 pt-4 border-t border-slate-200/70 dark:border-slate-700/70 flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleSpeak(slowKey, item.word, 0.75)}
                    aria-label={`Listen slowly to ${item.word} at 0.75x speed`}
                    className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-sm font-bold transition-colors min-h-[42px] whitespace-nowrap ${
                      speakingKey === slowKey
                        ? 'bg-orange-500 text-white'
                        : 'bg-orange-50 dark:bg-orange-950/60 hover:bg-orange-100 dark:hover:bg-orange-900/70 text-orange-800 dark:text-orange-200 border border-orange-200 dark:border-orange-800/70'
                    }`}
                  >
                    <Turtle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>0.75x Slow</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSpeak(normalKey, item.word, 1.0)}
                    aria-label={`Listen to ${item.word} at 1.0x normal speed`}
                    className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-sm font-bold transition-colors min-h-[42px] whitespace-nowrap ${
                      speakingKey === normalKey
                        ? 'ts-accent-btn'
                        : 'ts-accent-soft ts-accent-text border hover:opacity-90'
                    }`}
                  >
                    <Volume2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>1.0x Normal</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* PART B: INTERACTIVE SENTENCE FRAMES WITH CLICKABLE SLOTS */}
      <div className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-50">
              Part B: Clickable Sentence Frames
            </h2>
            <p className="text-base text-slate-600 dark:text-slate-300 mt-1 flex items-center gap-2">
              <MousePointerClick className="w-4 h-4 ts-accent-text shrink-0" aria-hidden="true" />
              <span>Tap any colored word box to swap examples live on screen!</span>
            </p>
            {showVietnamese && (
              <p className="text-sm font-bold text-emerald-700 dark:text-emerald-400 mt-1">
                Nhấn vào các ô màu để đổi từ mới và đọc thành câu hoàn chỉnh!
              </p>
            )}
          </div>
        </div>

        <div className="space-y-5">
          {sentenceFrames.map((frame, frameIdx) => {
            const activeIndices = slotSelections[frame.id] ?? {};
            const slotMap = new Map(frame.slots.map((s) => [s.id, s]));
            const assembledSentence = buildFrameSentence(
              frame.segments,
              frame.slots,
              activeIndices,
            );
            const slowSentenceKey = `${frame.id}-sent-slow`;
            const normalSentenceKey = `${frame.id}-sent-normal`;

            return (
              <div
                key={frame.id}
                className="ts-card border rounded-3xl p-6 sm:p-8 space-y-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
                      Pattern {frameIdx + 1} · {frame.title}
                    </p>
                    {showVietnamese && (
                      <p className="text-sm font-bold text-emerald-700 dark:text-emerald-400 mt-0.5">
                        {frame.vietnamesePattern}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleSpeak(slowSentenceKey, assembledSentence, 0.75)}
                      aria-label={`Listen slowly to pattern ${frameIdx + 1}`}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-bold min-h-[40px] whitespace-nowrap shrink-0 transition-colors ${
                        speakingKey === slowSentenceKey
                          ? 'bg-orange-500 text-white'
                          : 'bg-orange-50 dark:bg-orange-950/60 hover:bg-orange-100 text-orange-800 dark:text-orange-200 border border-orange-200 dark:border-orange-800/70'
                      }`}
                    >
                      <Turtle className="w-4 h-4" aria-hidden="true" />
                      <span>0.75x</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSpeak(normalSentenceKey, assembledSentence, 1.0)}
                      aria-label={`Listen normally to pattern ${frameIdx + 1}`}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-bold min-h-[40px] whitespace-nowrap shrink-0 transition-colors ts-accent-btn"
                    >
                      <Volume2 className="w-4 h-4" aria-hidden="true" />
                      <span>Read Aloud</span>
                    </button>
                  </div>
                </div>

                {/* Big Interactive Slot Sentence */}
                <div
                  data-testid={`frame-sentence-${frame.id}`}
                  className="flex flex-wrap items-center gap-y-3 text-2xl sm:text-4xl font-display font-bold text-slate-900 dark:text-slate-50 leading-snug py-2"
                >
                  {frame.segments.map((segment, segIdx) => {
                    if (segment.type === 'text') {
                      return (
                        <span key={segIdx} className="whitespace-pre-wrap">
                          {segment.text}
                        </span>
                      );
                    }
                    const slot = slotMap.get(segment.slotId);
                    if (!slot) return null;
                    const idx = activeIndices[slot.id] ?? 0;
                    const option = slot.options[idx % slot.options.length];
                    const style = SLOT_STYLES[slot.colorScheme];

                    return (
                      <button
                        key={`${frame.id}-${slot.id}-${segIdx}`}
                        type="button"
                        onClick={() => handleCycleSlot(frame.id, slot)}
                        aria-label={`Swap ${slot.label} slot, currently ${option.text}`}
                        className={`inline-flex items-center gap-2 mx-1 px-4 py-1.5 rounded-2xl border-2 transition-all active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${style.bg} ${style.border} ${style.text}`}
                      >
                        <span className="text-2xl sm:text-3xl" aria-hidden="true">
                          {option.emoji}
                        </span>
                        <span>{option.text}</span>
                        <RefreshCw
                          className={`w-4 h-4 opacity-60 ${style.labelText}`}
                          aria-hidden="true"
                        />
                      </button>
                    );
                  })}
                </div>

                {/* Slot Legend / Vietnamese Hint for active selections */}
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-3 border-t border-slate-200/70 dark:border-slate-700/70 text-sm font-semibold text-slate-500 dark:text-slate-400">
                  {frame.slots.map((slot) => {
                    const idx = activeIndices[slot.id] ?? 0;
                    const option = slot.options[idx % slot.options.length];
                    const style = SLOT_STYLES[slot.colorScheme];
                    return (
                      <span key={slot.id} className="inline-flex items-center gap-1.5">
                        <span className={`font-bold ${style.labelText}`}>[{slot.label}]:</span>
                        <span className="text-slate-700 dark:text-slate-200 font-bold">{option.text}</span>
                        {showVietnamese && (
                          <span className="text-emerald-700 dark:text-emerald-400">({option.vietnamese})</span>
                        )}
                        <span className="text-slate-400 dark:text-slate-500 tabular-nums">
                          {idx + 1}/{slot.options.length}
                        </span>
                      </span>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
