import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  PartyPopper,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { ReviewGameData } from '../../types/lesson';
import {
  buildMemoryDeck,
  isMemoryMatch,
  type MemoryCard,
} from '../../utils/lessonLogic';
import {
  playCelebrationFanfare,
  playGentleNudge,
  playSoftFlip,
  playSuccessChime,
  speakEnglish,
} from '../../utils/speechAndSound';

interface ReviewGameStageProps {
  data: ReviewGameData;
  showVietnamese: boolean;
  revealAnswers: boolean;
}

export function ReviewGameStage({
  data,
  showVietnamese,
  revealAnswers,
}: ReviewGameStageProps) {
  const [gameMode, setGameMode] = useState<'memory' | 'quiz'>('memory');
  const [soundMuted, setSoundMuted] = useState(false);

  // Memory Match state
  const deck = useMemo(() => buildMemoryDeck(data.memoryPairs), [data.memoryPairs]);
  const [flippedUids, setFlippedUids] = useState<string[]>([]);
  const [matchedPairIds, setMatchedPairIds] = useState<string[]>([]);
  const [memoryMoves, setMemoryMoves] = useState(0);
  const [memoryLocked, setMemoryLocked] = useState(false);
  const [matchBanner, setMatchBanner] = useState<string | null>(null);

  // Quick Quiz state
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [answeredIds, setAnsweredIds] = useState<Record<string, boolean>>({});

  const allMemoryMatched = matchedPairIds.length === data.memoryPairs.length;
  const currentQuiz = data.quizItems[quizIndex];
  const quizCompleted = Object.keys(answeredIds).length === data.quizItems.length;

  function handleFlipCard(card: MemoryCard) {
    if (memoryLocked) return;
    if (matchedPairIds.includes(card.pairId)) return;
    if (flippedUids.includes(card.uid)) return;

    playSoftFlip(soundMuted);
    if (card.side === 'english') {
      speakEnglish(card.primaryText, 1.0);
    }

    const nextFlipped = [...flippedUids, card.uid];
    setFlippedUids(nextFlipped);

    if (nextFlipped.length === 2) {
      setMemoryMoves((m) => m + 1);
      const firstCard = deck.find((c) => c.uid === nextFlipped[0]);
      if (firstCard && isMemoryMatch(firstCard, card)) {
        const nextMatched = [...matchedPairIds, card.pairId];
        setMatchedPairIds(nextMatched);
        setFlippedUids([]);
        const pair = data.memoryPairs.find((p) => p.id === card.pairId);
        setMatchBanner(pair ? `Matched! ${pair.visual} ${pair.english}` : 'Nice match!');
        if (nextMatched.length === data.memoryPairs.length) {
          playCelebrationFanfare(soundMuted);
        } else {
          playSuccessChime(soundMuted);
        }
      } else {
        setMemoryLocked(true);
        playGentleNudge(soundMuted);
        window.setTimeout(() => {
          setFlippedUids([]);
          setMemoryLocked(false);
        }, 780);
      }
    }
  }

  function resetMemory() {
    setFlippedUids([]);
    setMatchedPairIds([]);
    setMemoryMoves(0);
    setMemoryLocked(false);
    setMatchBanner(null);
  }

  function handleSelectQuizOption(option: string) {
    if (!currentQuiz) return;
    setSelectedOption(option);
    const isCorrect = option === currentQuiz.correctAnswer;

    if (isCorrect) {
      speakEnglish(option, 1.0);
      if (!answeredIds[currentQuiz.id]) {
        setQuizScore((s) => s + 1);
        setAnsweredIds((prev) => ({ ...prev, [currentQuiz.id]: true }));
      }
      if (Object.keys(answeredIds).length + (answeredIds[currentQuiz.id] ? 0 : 1) === data.quizItems.length) {
        playCelebrationFanfare(soundMuted);
      } else {
        playSuccessChime(soundMuted);
      }
    } else {
      playGentleNudge(soundMuted);
    }
  }

  function goToQuizItem(index: number) {
    setQuizIndex(index);
    setSelectedOption(null);
  }

  function resetQuiz() {
    setQuizIndex(0);
    setSelectedOption(null);
    setQuizScore(0);
    setAnsweredIds({});
  }

  return (
    <section aria-labelledby="review-heading" className="space-y-6 animate-pop-in">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-bold ts-accent-text mb-1">
            Stage 1 · 5 mins · Reviewing {data.sourceUnitTitle}
          </p>
          <h2 id="review-heading" className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-50">
            Quick Review Game
          </h2>
          {showVietnamese && (
            <p className="text-base font-semibold text-emerald-700 dark:text-emerald-400 mt-1">
              Trò chơi ôn nhanh 5 từ vựng và 2 mẫu câu từ bài trước!
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Mode Switcher */}
          <div
            role="tablist"
            aria-label="Review Game Modes"
            className="flex flex-wrap items-center gap-1 p-1 ts-soft border rounded-2xl max-w-full"
          >
            <button
              type="button"
              role="tab"
              aria-selected={gameMode === 'memory'}
              onClick={() => setGameMode('memory')}
              className={`px-3 sm:px-4 py-2 rounded-xl text-sm font-bold transition-colors whitespace-nowrap shrink-0 min-h-[40px] ${
                gameMode === 'memory'
                  ? 'ts-card text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Flip-Card Match (5 Words)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={gameMode === 'quiz'}
              onClick={() => setGameMode('quiz')}
              className={`px-3 sm:px-4 py-2 rounded-xl text-sm font-bold transition-colors whitespace-nowrap shrink-0 min-h-[40px] ${
                gameMode === 'quiz'
                  ? 'ts-card text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Picture & Frame Quiz (7 Qs)
            </button>
          </div>

          <button
            type="button"
            onClick={() => setSoundMuted((m) => !m)}
            aria-label={soundMuted ? 'Unmute game sound effects' : 'Mute game sound effects'}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl ts-card border hover:opacity-90 text-slate-700 dark:text-slate-200 text-sm font-bold min-h-[40px] whitespace-nowrap shrink-0"
          >
            {soundMuted ? (
              <VolumeX className="w-4 h-4 text-slate-400" aria-hidden="true" />
            ) : (
              <Volume2 className="w-4 h-4 ts-accent-text" aria-hidden="true" />
            )}
            <span>{soundMuted ? 'Sound Off' : 'Sound On'}</span>
          </button>
        </div>
      </div>

      {/* MEMORY MATCH GAME */}
      {gameMode === 'memory' && (
        <div className="ts-card border rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-4 text-sm font-bold text-slate-600 dark:text-slate-300 tabular-nums">
              <span>
                Matches: <strong className="ts-accent-text">{matchedPairIds.length} / {data.memoryPairs.length}</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>Moves: {memoryMoves}</span>
            </div>

            <button
              type="button"
              onClick={resetMemory}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl ts-soft border hover:opacity-90 text-slate-700 dark:text-slate-200 text-sm font-bold transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Restart Cards</span>
            </button>
          </div>

          {matchBanner && !allMemoryMatched && (
            <div
              role="status"
              className="flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200 font-bold text-base animate-pop-in"
            >
              <Sparkles className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
              <span>{matchBanner}</span>
            </div>
          )}

          {allMemoryMatched && (
            <div
              role="status"
              className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-700 text-emerald-900 dark:text-emerald-100 animate-pop-in"
            >
              <div className="flex items-center gap-3">
                <PartyPopper className="w-7 h-7 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
                <div>
                  <p className="font-display text-lg font-bold">
                    Awesome memory! All 5 words matched in {memoryMoves} moves!
                  </p>
                  <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-300">
                    Try the Picture & Frame Quiz next to review 2 sentence frames too!
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setGameMode('quiz')}
                className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold whitespace-nowrap shrink-0"
              >
                Open Quiz
              </button>
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
            {deck.map((card, idx) => {
              const isMatched = matchedPairIds.includes(card.pairId);
              const isFlipped = isMatched || flippedUids.includes(card.uid) || revealAnswers;

              return (
                <button
                  key={card.uid}
                  type="button"
                  onClick={() => handleFlipCard(card)}
                  aria-label={
                    isFlipped
                      ? `Card ${idx + 1}: ${card.primaryText}${card.secondaryText ? ` (${card.secondaryText})` : ''}`
                      : `Flip hidden card ${idx + 1}`
                  }
                  className={`min-h-[138px] rounded-2xl p-4 border-2 transition-all duration-150 flex flex-col items-center justify-center text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                    isMatched
                      ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-700 text-emerald-900 dark:text-emerald-100'
                      : isFlipped
                        ? 'ts-accent-soft text-slate-900 dark:text-white'
                        : 'ts-soft hover:-translate-y-0.5 text-slate-500 dark:text-slate-300'
                  }`}
                >
                  {isFlipped ? (
                    <>
                      <span
                        className={
                          card.side === 'visual'
                            ? 'text-5xl leading-none mb-2'
                            : 'font-display text-xl font-bold text-slate-900 dark:text-white'
                        }
                      >
                        {card.primaryText}
                      </span>
                      {card.side === 'visual' && showVietnamese && card.secondaryText && (
                        <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400 mt-1">
                          {card.secondaryText}
                        </span>
                      )}
                      {isMatched && (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 dark:text-emerald-400 mt-2">
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          Matched
                        </span>
                      )}
                    </>
                  ) : (
                    <>
                      <span className="font-display text-2xl font-bold ts-accent-text opacity-55 mb-1 tabular-nums">
                        {idx + 1}
                      </span>
                      <span className="text-xs font-bold text-slate-400 dark:text-slate-500">
                        Tap to flip
                      </span>
                    </>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* PICTURE & SENTENCE FRAME QUIZ */}
      {gameMode === 'quiz' && currentQuiz && (
        <div className="ts-card border rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-600 dark:text-slate-300 tabular-nums">
              <span>
                Question {quizIndex + 1} of {data.quizItems.length}
              </span>
              <span aria-hidden="true">·</span>
              <span className="ts-accent-text">
                {currentQuiz.kind === 'vocab' ? 'Vocabulary Review' : 'Sentence Frame Review'}
              </span>
              <span aria-hidden="true">·</span>
              <span>Score: {quizScore} / {data.quizItems.length}</span>
            </div>

            <button
              type="button"
              onClick={resetQuiz}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl ts-soft border hover:opacity-90 text-slate-700 dark:text-slate-200 text-sm font-bold whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Reset Quiz</span>
            </button>
          </div>

          {/* Question Stepper Dots */}
          <div className="flex flex-wrap items-center gap-2">
            {data.quizItems.map((item, i) => {
              const solved = answeredIds[item.id];
              const isCurrent = i === quizIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => goToQuizItem(i)}
                  aria-label={`Go to review question ${i + 1}`}
                  className={`w-10 h-10 rounded-xl font-bold text-sm tabular-nums transition-colors ${
                    isCurrent
                      ? 'ts-accent-btn'
                      : solved
                        ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300'
                        : 'ts-soft border text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {i + 1}
                </button>
              );
            })}
          </div>

          {/* Prompt Card */}
          <div className="rounded-3xl ts-soft border p-6 sm:p-8 text-center">
            <div className="text-6xl mb-4" aria-hidden="true">
              {currentQuiz.emoji}
            </div>
            <h3 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-50 mb-2">
              {currentQuiz.prompt}
            </h3>
            {showVietnamese && (
              <p className="text-base font-bold text-emerald-700 dark:text-emerald-400">
                {currentQuiz.vietnamesePrompt}
              </p>
            )}
          </div>

          {/* Choices */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {currentQuiz.options.map((option) => {
              const isCorrectOption = option === currentQuiz.correctAnswer;
              const isPicked = selectedOption === option;
              const highlightCorrect =
                (isPicked && isCorrectOption) ||
                (revealAnswers && isCorrectOption) ||
                (answeredIds[currentQuiz.id] && isCorrectOption);
              const highlightWrong = isPicked && !isCorrectOption;

              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => handleSelectQuizOption(option)}
                  className={`min-h-[68px] px-5 py-4 rounded-2xl border-2 font-display text-xl font-bold transition-all ${
                    highlightCorrect
                      ? 'bg-emerald-50 dark:bg-emerald-950/70 border-emerald-500 text-emerald-900 dark:text-emerald-100'
                      : highlightWrong
                        ? 'bg-rose-50 dark:bg-rose-950/70 border-rose-400 text-rose-800 dark:text-rose-200'
                        : 'ts-card hover:opacity-90 text-slate-900 dark:text-slate-50'
                  }`}
                >
                  {option}
                </button>
              );
            })}
          </div>

          {/* Feedback Banner */}
          {(selectedOption || revealAnswers) && (
            <div
              role="status"
              className={`flex flex-wrap items-center justify-between gap-4 px-5 py-4 rounded-2xl border font-bold animate-pop-in ${
                selectedOption === currentQuiz.correctAnswer || revealAnswers
                  ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-700 text-emerald-900 dark:text-emerald-100'
                  : 'bg-orange-50 dark:bg-orange-950/60 border-orange-200 dark:border-orange-700 text-orange-900 dark:text-orange-100'
              }`}
            >
              <span>
                {selectedOption === currentQuiz.correctAnswer || revealAnswers
                  ? `🎉 ${currentQuiz.explanation}`
                  : 'Almost! Try another word — you got this!'}
              </span>
              {quizIndex < data.quizItems.length - 1 && (
                <button
                  type="button"
                  onClick={() => goToQuizItem(quizIndex + 1)}
                  className="px-4 py-2 rounded-xl ts-accent-btn text-sm font-bold whitespace-nowrap shrink-0"
                >
                  Next Question
                </button>
              )}
            </div>
          )}

          {quizCompleted && (
            <div
              role="status"
              className="flex items-center gap-3 px-5 py-4 rounded-2xl ts-accent-soft ts-accent-text font-bold"
            >
              <PartyPopper className="w-6 h-6 shrink-0" aria-hidden="true" />
              <span>
                Review Quiz complete! Great job recalling all 5 words and 2 sentence frames!
              </span>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
