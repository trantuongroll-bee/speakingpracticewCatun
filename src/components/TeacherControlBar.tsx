import { useEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Languages,
  Palette,
  Pause,
  Play,
  RotateCcw,
  Timer,
} from 'lucide-react';
import { formatCountdown } from '../utils/lessonLogic';
import { THEMES, type ThemeId } from '../utils/theme';

interface TeacherControlBarProps {
  secondsLeft: number;
  timerRunning: boolean;
  onToggleTimer: () => void;
  onResetTimer: () => void;
  showVietnamese: boolean;
  onToggleVietnamese: () => void;
  revealAnswers: boolean;
  onToggleRevealAnswers: () => void;
  themeId: ThemeId;
  onChangeTheme: (theme: ThemeId) => void;
}

export function TeacherControlBar({
  secondsLeft,
  timerRunning,
  onToggleTimer,
  onResetTimer,
  showVietnamese,
  onToggleVietnamese,
  revealAnswers,
  onToggleRevealAnswers,
  themeId,
  onChangeTheme,
}: TeacherControlBarProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);
  const containerRef = useRef<HTMLElement | null>(null);

  const isLowTime = secondsLeft > 0 && secondsLeft <= 300;
  const isTimeUp = secondsLeft === 0;

  useEffect(() => {
    if (!themeMenuOpen) return;
    function handleOutsideClick(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setThemeMenuOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setThemeMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [themeMenuOpen]);

  return (
    <aside
      ref={containerRef}
      aria-label="Teacher Control Bar"
      className="no-print fixed bottom-4 right-4 z-40 max-w-[calc(100vw-2rem)]"
    >
      {/* Theme Picker Popover */}
      {themeMenuOpen && !collapsed && (
        <div
          role="menu"
          aria-label="Choose visual theme"
          className="mb-2.5 ml-auto w-72 ts-card border rounded-2xl shadow-xl shadow-slate-900/15 dark:shadow-black/40 p-3 space-y-2 animate-pop-in"
        >
          <div className="px-2 pt-1 pb-1.5 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
            <p className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
              Choose Theme · Chọn giao diện
            </p>
          </div>

          <div className="space-y-1">
            {THEMES.map((theme) => {
              const isSelected = theme.id === themeId;
              return (
                <button
                  key={theme.id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={isSelected}
                  onClick={() => {
                    onChangeTheme(theme.id);
                    setThemeMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-colors ${
                    isSelected
                      ? 'ts-accent-soft border text-slate-900 dark:text-white'
                      : 'border border-transparent hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {/* 3-Color Swatch Preview */}
                  <span
                    className="flex items-center -space-x-1 shrink-0"
                    aria-hidden="true"
                  >
                    {theme.swatches.map((hex, i) => (
                      <span
                        key={i}
                        className="w-5 h-5 rounded-full border border-slate-300/80 dark:border-slate-600 shadow-xs"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </span>

                  <span className="flex-1 min-w-0">
                    <span className="block text-sm font-bold leading-tight truncate">
                      {theme.name}
                    </span>
                    <span className="block text-xs font-semibold text-slate-500 dark:text-slate-400 truncate">
                      {theme.vnName}
                    </span>
                  </span>

                  {isSelected && (
                    <Check
                      className="w-4 h-4 ts-accent-text shrink-0"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Main Floating Bar */}
      <div className="ts-card backdrop-blur-md border rounded-2xl shadow-lg shadow-slate-900/10 dark:shadow-black/35 transition-all">
        {collapsed ? (
          <div className="flex items-center gap-3 px-4 py-2.5">
            <Timer
              className={`w-4 h-4 shrink-0 ${
                isTimeUp
                  ? 'text-rose-500'
                  : isLowTime
                    ? 'text-orange-500'
                    : 'ts-accent-text'
              }`}
              aria-hidden="true"
            />
            <span
              className={`font-mono tabular-nums text-base font-bold ${
                isTimeUp
                  ? 'text-rose-500'
                  : isLowTime
                    ? 'text-orange-500'
                    : 'text-slate-900 dark:text-slate-100'
              }`}
              data-testid="teacher-timer-display"
            >
              {formatCountdown(secondsLeft)}
            </span>
            <button
              type="button"
              onClick={() => setCollapsed(false)}
              aria-label="Expand Teacher Control Bar"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition-colors whitespace-nowrap shrink-0"
            >
              <span>Controls</span>
              <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <div className="px-2.5 py-2 sm:px-3.5 sm:py-2.5 flex items-center gap-1.5 sm:gap-2 flex-nowrap">
            {/* 45-Minute Class Countdown Timer */}
            <div className="flex items-center gap-1.5 sm:gap-2 pr-1.5 sm:pr-2.5 border-r border-slate-200 dark:border-slate-700 shrink-0">
              <div className="flex items-center gap-1">
                <Timer
                  className={`w-4 h-4 shrink-0 hidden sm:block ${
                    isTimeUp
                      ? 'text-rose-500'
                      : isLowTime
                        ? 'text-orange-500'
                        : 'ts-accent-text'
                  }`}
                  aria-hidden="true"
                />
                <span
                  className={`font-mono tabular-nums text-sm sm:text-base font-bold tracking-tight ${
                    isTimeUp
                      ? 'text-rose-500'
                      : isLowTime
                        ? 'text-orange-500'
                        : 'text-slate-900 dark:text-slate-100'
                  }`}
                  data-testid="teacher-timer-display"
                >
                  {formatCountdown(secondsLeft)}
                </span>
              </div>

              <button
                type="button"
                onClick={onToggleTimer}
                aria-label={timerRunning ? 'Pause 45-minute class timer' : 'Start 45-minute class timer'}
                className={`inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-xl font-bold transition-colors shrink-0 ${
                  timerRunning
                    ? 'bg-orange-100 dark:bg-orange-950/70 text-orange-700 dark:text-orange-300 hover:bg-orange-200 dark:hover:bg-orange-900/80'
                    : 'ts-accent-btn'
                }`}
              >
                {timerRunning ? (
                  <Pause className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Play className="w-4 h-4" aria-hidden="true" />
                )}
              </button>

              <button
                type="button"
                onClick={onResetTimer}
                aria-label="Reset class timer to 45 minutes"
                className="inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors shrink-0"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {/* Vietnamese Hints Toggle */}
            <button
              type="button"
              onClick={onToggleVietnamese}
              aria-pressed={showVietnamese}
              aria-label={showVietnamese ? 'VN Hints: On' : 'VN Hints: Off'}
              className={`inline-flex items-center gap-1.5 px-2 sm:px-3 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors whitespace-nowrap shrink-0 min-h-[38px] ${
                showVietnamese
                  ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              <Languages className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="sm:hidden">VN</span>
              <span className="hidden sm:inline">
                {showVietnamese ? 'VN Hints: On' : 'VN Hints: Off'}
              </span>
            </button>

            {/* Reveal Answer Toggle */}
            <button
              type="button"
              onClick={onToggleRevealAnswers}
              aria-pressed={revealAnswers}
              aria-label={revealAnswers ? 'Answers: Shown' : 'Reveal Answer'}
              className={`inline-flex items-center gap-1.5 px-2 sm:px-3 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors whitespace-nowrap shrink-0 min-h-[38px] ${
                revealAnswers
                  ? 'ts-accent-btn'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {revealAnswers ? (
                <Eye className="w-4 h-4 shrink-0" aria-hidden="true" />
              ) : (
                <EyeOff className="w-4 h-4 shrink-0" aria-hidden="true" />
              )}
              <span className="sm:hidden">Ans</span>
              <span className="hidden sm:inline">
                {revealAnswers ? 'Answers: Shown' : 'Reveal Answer'}
              </span>
            </button>

            {/* Theme Switcher Button */}
            <button
              type="button"
              onClick={() => setThemeMenuOpen((open) => !open)}
              aria-expanded={themeMenuOpen}
              aria-haspopup="menu"
              aria-label="Choose theme"
              className={`inline-flex items-center gap-1.5 px-2 sm:px-3 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors whitespace-nowrap shrink-0 min-h-[38px] ${
                themeMenuOpen
                  ? 'ts-accent-btn'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              <Palette className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="hidden md:inline">Theme</span>
            </button>

            {/* Collapse Dock Button */}
            <button
              type="button"
              onClick={() => {
                setThemeMenuOpen(false);
                setCollapsed(true);
              }}
              aria-label="Minimize Teacher Control Bar"
              className="inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-slate-100 transition-colors shrink-0"
            >
              <ChevronDown className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
