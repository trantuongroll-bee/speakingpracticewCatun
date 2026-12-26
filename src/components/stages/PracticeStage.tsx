import { Fragment, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  MessageSquare,
  RotateCcw,
  Volume2,
} from 'lucide-react';
import type { PracticeData } from '../../types/lesson';
import { evaluateDialogue } from '../../utils/lessonLogic';
import {
  playCelebrationFanfare,
  playSoftFlip,
  playSuccessChime,
  speakEnglish,
} from '../../utils/speechAndSound';
import { LessonImage } from '../LessonImage';

interface PracticeStageProps {
  unitId: number;
  data: PracticeData;
  showVietnamese: boolean;
  revealAnswers: boolean;
}

export function PracticeStage({
  unitId,
  data,
  showVietnamese,
  revealAnswers,
}: PracticeStageProps) {
  const [filledBlanks, setFilledBlanks] = useState<Record<string, string>>({});
  const [activeBlankId, setActiveBlankId] = useState<string>(
    data.dialogue.blanks[0]?.id ?? '',
  );
  const [checked, setChecked] = useState(false);
  const [localRevealCardIds, setLocalRevealCardIds] = useState<Record<string, boolean>>({});

  const evaluation = evaluateDialogue(data.dialogue.blanks, filledBlanks);
  const usedWords = new Set(Object.values(filledBlanks).filter(Boolean));

  function handleWordBankTap(word: string) {
    playSoftFlip(false);
    // Pick active blank if valid, otherwise first empty blank
    const targetBlankId =
      activeBlankId && data.dialogue.blanks.some((b) => b.id === activeBlankId)
        ? activeBlankId
        : data.dialogue.blanks.find((b) => !filledBlanks[b.id])?.id ??
          data.dialogue.blanks[0]?.id;

    if (!targetBlankId) return;

    const nextFilled = { ...filledBlanks, [targetBlankId]: word };
    setFilledBlanks(nextFilled);
    setChecked(false);

    // Move focus to next empty blank automatically
    const nextEmpty = data.dialogue.blanks.find(
      (b) => b.id !== targetBlankId && !nextFilled[b.id],
    );
    if (nextEmpty) {
      setActiveBlankId(nextEmpty.id);
    }
  }

  function handleBlankClick(blankId: string) {
    if (filledBlanks[blankId]) {
      // Clear filled blank on tap so student/teacher can replace easily
      const next = { ...filledBlanks };
      delete next[blankId];
      setFilledBlanks(next);
      setActiveBlankId(blankId);
      setChecked(false);
      playSoftFlip(false);
    } else {
      setActiveBlankId(blankId);
    }
  }

  function handleCheckDialogue() {
    setChecked(true);
    if (evaluation.isAllCorrect) {
      playCelebrationFanfare(false);
    } else if (evaluation.correctCount > 0) {
      playSuccessChime(false);
    }
  }

  function handleResetDialogue() {
    setFilledBlanks({});
    setActiveBlankId(data.dialogue.blanks[0]?.id ?? '');
    setChecked(false);
  }

  function getLineFullText(parts: (string | { blankId: string })[]): string {
    return parts
      .map((part) => {
        if (typeof part === 'string') return part;
        const blank = data.dialogue.blanks.find((b) => b.id === part.blankId);
        return filledBlanks[part.blankId] || blank?.answer || '';
      })
      .join('');
  }

  return (
    <section aria-labelledby="practice-heading" className="space-y-10 animate-pop-in">
      {/* ACTIVITY 1: TAP-TO-FILL DIALOGUE */}
      <div className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold ts-accent-text mb-1">
              {unitId === 1 ? 'Stage 3 · 12 mins' : 'Stage 4 · 12 mins'} · Guided Speaking Practice
            </p>
            <h2 id="practice-heading" className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-50">
              Activity 1: Tap-to-Fill Dialogue
            </h2>
            <p className="text-base text-slate-600 dark:text-slate-300 mt-1">
              {data.dialogue.scenario}
            </p>
            {showVietnamese && (
              <p className="text-sm font-bold text-emerald-700 dark:text-emerald-400 mt-1">
                {data.dialogue.vietnameseScenario}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={handleResetDialogue}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl ts-card border hover:opacity-90 text-slate-700 dark:text-slate-200 text-sm font-bold min-h-[40px] whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Clear Blanks</span>
          </button>
        </div>

        <div className="ts-card border rounded-3xl p-6 sm:p-8 space-y-6">
          {/* Clickable Word Bank */}
          <div className="p-5 rounded-2xl ts-accent-soft border">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Word Bank — tap a word to place it in the highlighted blank
              </p>
              <span className="text-xs font-bold ts-accent-text tabular-nums">
                Filled: {evaluation.filledCount} / {evaluation.totalBlanks}
              </span>
            </div>
            <div className="flex flex-wrap gap-3">
              {data.dialogue.wordBank.map((word) => {
                const isUsed = usedWords.has(word);
                return (
                  <button
                    key={word}
                    type="button"
                    onClick={() => handleWordBankTap(word)}
                    className={`px-5 py-2.5 rounded-2xl font-display text-lg font-bold border-2 transition-all min-h-[46px] ${
                      isUsed
                        ? 'ts-soft text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-200'
                        : 'ts-card ts-accent-text border-indigo-300 dark:border-indigo-500/70 hover:opacity-90 shadow-xs'
                    }`}
                  >
                    {word}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Chat Bubbles */}
          <div className="space-y-4">
            {data.dialogue.lines.map((line) => (
              <div
                key={line.id}
                className={`flex items-start gap-3.5 ${
                  line.isStudent ? 'flex-row-reverse' : 'flex-row'
                }`}
              >
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0 border ${
                    line.isStudent
                      ? 'ts-accent-soft'
                      : 'bg-orange-50 dark:bg-orange-950/60 border-orange-200 dark:border-orange-800/70'
                  }`}
                  aria-hidden="true"
                >
                  {line.avatarEmoji}
                </div>

                <div
                  className={`flex-1 max-w-2xl rounded-3xl p-5 border ${
                    line.isStudent
                      ? 'ts-accent-soft'
                      : 'ts-soft'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                      {line.speaker}
                    </span>
                    <button
                      type="button"
                      onClick={() => speakEnglish(getLineFullText(line.parts), 0.75)}
                      aria-label={`Listen to ${line.speaker}'s line`}
                      className="inline-flex items-center gap-1 text-xs font-bold ts-accent-text hover:underline px-2 py-1 rounded-lg transition-colors"
                    >
                      <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Listen</span>
                    </button>
                  </div>

                  <p className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-50 leading-relaxed">
                    {line.parts.map((part, pIdx) => {
                      if (typeof part === 'string') {
                        return <Fragment key={pIdx}>{part}</Fragment>;
                      }

                      const blank = data.dialogue.blanks.find(
                        (b) => b.id === part.blankId,
                      );
                      const filledValue = filledBlanks[part.blankId];
                      const isActive = activeBlankId === part.blankId;
                      const status = evaluation.blankStatus[part.blankId];
                      const displayValue = revealAnswers
                        ? blank?.answer
                        : filledValue;

                      return (
                        <button
                          key={part.blankId}
                          type="button"
                          onClick={() => handleBlankClick(part.blankId)}
                          aria-label={
                            displayValue
                              ? `Blank filled with ${displayValue}. Click to clear.`
                              : `Select blank ${part.blankId}`
                          }
                          className={`inline-flex items-center justify-center min-w-[118px] mx-1 px-3.5 py-1 rounded-xl border-2 font-display text-xl font-bold align-baseline transition-all ${
                            revealAnswers
                              ? 'bg-emerald-100 dark:bg-emerald-950 border-emerald-500 text-emerald-900 dark:text-emerald-100'
                              : checked && status === 'correct'
                                ? 'bg-emerald-100 dark:bg-emerald-950 border-emerald-500 text-emerald-900 dark:text-emerald-100'
                                : checked && status === 'incorrect'
                                  ? 'bg-rose-100 dark:bg-rose-950 border-rose-400 text-rose-800 dark:text-rose-200'
                                  : isActive
                                    ? 'ts-card border-indigo-500 text-slate-900 dark:text-white ring-2 ring-indigo-300/60'
                                    : filledValue
                                      ? 'ts-card border-indigo-300 dark:border-indigo-500 text-slate-900 dark:text-white'
                                      : 'ts-card border-dashed border-slate-400 text-slate-400'
                          }`}
                        >
                          {displayValue || '_____'}
                        </button>
                      );
                    })}
                  </p>

                  {showVietnamese && (
                    <p className="text-sm font-bold text-emerald-700 dark:text-emerald-400 mt-2">
                      {line.vietnameseCue}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Check Action + Score Feedback */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-200/70 dark:border-slate-700/70">
            <button
              type="button"
              onClick={handleCheckDialogue}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl ts-accent-btn text-base font-bold min-h-[48px] transition-colors"
            >
              <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
              <span>Check Answers</span>
            </button>

            {(checked || revealAnswers) && (
              <div
                role="status"
                className={`px-4 py-2.5 rounded-2xl text-sm font-bold ${
                  revealAnswers || evaluation.isAllCorrect
                    ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800'
                    : 'bg-orange-50 dark:bg-orange-950/60 text-orange-800 dark:text-orange-200 border border-orange-200 dark:border-orange-800'
                }`}
              >
                {revealAnswers
                  ? 'All correct answers are shown! Read the full chat aloud together.'
                  : evaluation.isAllCorrect
                    ? '🎉 Perfect! 4/4 correct — now roleplay reading the dialogue aloud!'
                    : `${evaluation.correctCount} / ${evaluation.totalBlanks} correct — tap any red blank to try another word!`}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ACTIVITY 2: LOOK & SAY */}
      <div className="space-y-5">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-50 flex items-center gap-2.5">
            <MessageSquare className="w-7 h-7 text-orange-500" aria-hidden="true" />
            <span>Activity 2: Look & Say</span>
          </h2>
          <p className="text-base text-slate-600 dark:text-slate-300 mt-1">
            Look at each scene and speak 1–2 sentences aloud before checking the sample answer!
          </p>
          {showVietnamese && (
            <p className="text-sm font-bold text-emerald-700 dark:text-emerald-400 mt-1">
              Nhìn tranh, dùng các từ gợi ý để nói thành câu rồi mở câu mẫu kiểm tra nhé!
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {data.lookAndSay.map((card) => {
            const isAnswerVisible = revealAnswers || Boolean(localRevealCardIds[card.id]);
            return (
              <article
                key={card.id}
                className="ts-card border rounded-3xl overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <LessonImage
                    src={card.imageUrl}
                    alt={card.imageAlt ?? card.title}
                    fallbackEmoji={card.emoji}
                    className="w-full h-60 object-cover border-b border-slate-200 dark:border-slate-700"
                  />

                  <div className="p-6 space-y-3">
                    <p className="text-xs font-bold text-orange-600 dark:text-orange-400">
                      {card.title}
                    </p>
                    <h3 className="font-display text-xl font-bold text-slate-900 dark:text-slate-50 leading-snug">
                      {card.prompt}
                    </h3>
                    {showVietnamese && (
                      <p className="text-sm font-bold text-emerald-700 dark:text-emerald-400">
                        {card.vietnamesePrompt}
                      </p>
                    )}

                    <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 pt-1">
                      <span className="font-bold text-slate-700 dark:text-slate-200">Word clues: </span>
                      {card.keywords.join(' · ')}
                    </p>
                  </div>
                </div>

                <div className="px-6 pb-6 space-y-3">
                  {isAnswerVisible && (
                    <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 animate-pop-in space-y-2">
                      <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                        Sample Answer
                      </p>
                      <p className="font-display text-lg font-bold text-emerald-950 dark:text-emerald-100">
                        “{card.sampleAnswer}”
                      </p>
                      <button
                        type="button"
                        onClick={() => speakEnglish(card.sampleAnswer, 0.75)}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 dark:text-emerald-300 hover:underline"
                      >
                        <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Listen (0.75x Slow)</span>
                      </button>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      setLocalRevealCardIds((prev) => ({
                        ...prev,
                        [card.id]: !prev[card.id],
                      }))
                    }
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl ts-soft border hover:opacity-90 text-slate-800 dark:text-slate-100 text-sm font-bold transition-colors min-h-[44px]"
                  >
                    {isAnswerVisible ? (
                      <>
                        <EyeOff className="w-4 h-4" aria-hidden="true" />
                        <span>Hide Sample Sentence</span>
                      </>
                    ) : (
                      <>
                        <Eye className="w-4 h-4" aria-hidden="true" />
                        <span>Reveal Sample Sentence</span>
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
