import { useEffect, useState } from 'react';
import { CURRICULUM_UNITS, TRACKS } from './data/curriculum';
import { HomeDashboard } from './components/HomeDashboard';
import { LessonWorkspace } from './components/LessonWorkspace';
import { TeacherControlBar } from './components/TeacherControlBar';
import {
  applyThemeToDocument,
  DEFAULT_THEME_ID,
  isValidThemeId,
  THEME_STORAGE_KEY,
  type ThemeId,
} from './utils/theme';

const CLASS_DURATION_SECONDS = 45 * 60;

export default function App() {
  const [activeUnitId, setActiveUnitId] = useState<number | null>(() => {
    if (typeof window === 'undefined') return null;
    const params = new URLSearchParams(window.location.search);
    const unitParam = Number(params.get('unit'));
    if (unitParam >= 1 && unitParam <= 24) {
      return unitParam;
    }
    return null;
  });

  // Theme selection (persisted in localStorage)
  const [themeId, setThemeId] = useState<ThemeId>(() => {
    if (typeof window === 'undefined') return DEFAULT_THEME_ID;
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (isValidThemeId(saved)) return saved;
    } catch {
      // Ignore storage read errors
    }
    return DEFAULT_THEME_ID;
  });

  useEffect(() => {
    applyThemeToDocument(themeId);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, themeId);
    } catch {
      // Ignore storage write errors
    }
  }, [themeId]);

  // Floating Teacher Control Bar state (shared globally across the whole session)
  const [secondsLeft, setSecondsLeft] = useState<number>(CLASS_DURATION_SECONDS);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);
  const [showVietnamese, setShowVietnamese] = useState<boolean>(true);
  const [revealAnswers, setRevealAnswers] = useState<boolean>(false);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const activeUnit =
    activeUnitId !== null
      ? CURRICULUM_UNITS.find((u) => u.id === activeUnitId) ?? null
      : null;

  const activeTrack = activeUnit
    ? TRACKS.find((t) => t.id === activeUnit.trackId) ?? TRACKS[0]
    : null;

  function handleOpenUnit(unitId: number) {
    setActiveUnitId(unitId);
    setRevealAnswers(false);
  }

  function handleBackHome() {
    setActiveUnitId(null);
    setRevealAnswers(false);
  }

  return (
    <div className="min-h-screen ts-canvas transition-colors">
      {activeUnit && activeTrack ? (
        <LessonWorkspace
          unit={activeUnit}
          track={activeTrack}
          showVietnamese={showVietnamese}
          revealAnswers={revealAnswers}
          onBackHome={handleBackHome}
          onSelectUnit={handleOpenUnit}
        />
      ) : (
        <HomeDashboard
          onOpenUnit={handleOpenUnit}
          showVietnamese={showVietnamese}
        />
      )}

      <TeacherControlBar
        secondsLeft={secondsLeft}
        timerRunning={timerRunning}
        onToggleTimer={() => setTimerRunning((r) => !r)}
        onResetTimer={() => {
          setTimerRunning(false);
          setSecondsLeft(CLASS_DURATION_SECONDS);
        }}
        showVietnamese={showVietnamese}
        onToggleVietnamese={() => setShowVietnamese((v) => !v)}
        revealAnswers={revealAnswers}
        onToggleRevealAnswers={() => setRevealAnswers((r) => !r)}
        themeId={themeId}
        onChangeTheme={setThemeId}
      />
    </div>
  );
}
