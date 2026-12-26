import type {
  DialogueBlank,
  FrameSegment,
  FrameSlot,
  ReviewMemoryPair,
  StageMeta,
  TrackId,
  UnitData,
} from '../types/lesson';

export const ALL_STAGES: StageMeta[] = [
  {
    key: 'review',
    label: 'Review Game',
    shortLabel: 'Review',
    minutes: 5,
    vnLabel: 'Ôn tập',
  },
  {
    key: 'warmup',
    label: 'Warm-up',
    shortLabel: 'Warm-up',
    minutes: 5,
    vnLabel: 'Khởi động',
  },
  {
    key: 'presentation',
    label: 'Presentation',
    shortLabel: 'Learn',
    minutes: 10,
    vnLabel: 'Từ vựng & Mẫu câu',
  },
  {
    key: 'practice',
    label: 'Practice',
    shortLabel: 'Practice',
    minutes: 12,
    vnLabel: 'Luyện tập',
  },
  {
    key: 'production',
    label: 'Challenge',
    shortLabel: 'Challenge',
    minutes: 8,
    vnLabel: 'Thực hành nói',
  },
  {
    key: 'exit',
    label: 'Exit Ticket',
    shortLabel: 'Exit Ticket',
    minutes: 5,
    vnLabel: 'Tổng kết & Thu âm',
  },
];

/**
 * Unit 1 hides the Review Game stage since there is no previous unit.
 * Its 5 minutes roll cleanly into Warm-up & Presentation for a 45-minute total.
 */
export function getStagesForUnit(unitId: number): StageMeta[] {
  if (unitId === 1) {
    return ALL_STAGES.filter((stage) => stage.key !== 'review').map((stage) => {
      if (stage.key === 'warmup') {
        return { ...stage, minutes: 7 };
      }
      if (stage.key === 'presentation') {
        return { ...stage, minutes: 13 };
      }
      return stage;
    });
  }
  return ALL_STAGES;
}

export function getTotalLessonMinutes(unitId: number): number {
  return getStagesForUnit(unitId).reduce((sum, stage) => sum + stage.minutes, 0);
}

/**
 * Format seconds as MM:SS with safe clamping at 00:00.
 */
export function formatCountdown(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Cycle a clickable sentence frame slot cleanly to the next option.
 */
export function cycleSlotIndex(currentIndex: number, optionsLength: number): number {
  if (optionsLength <= 0) {
    return 0;
  }
  return (currentIndex + 1) % optionsLength;
}

/**
 * Build a complete readable/speakable sentence from segments and selected slot indices.
 */
export function buildFrameSentence(
  segments: FrameSegment[],
  slots: FrameSlot[],
  selectedIndices: Record<string, number>,
): string {
  const slotMap = new Map(slots.map((slot) => [slot.id, slot]));
  return segments
    .map((segment) => {
      if (segment.type === 'text') {
        return segment.text;
      }
      const slot = slotMap.get(segment.slotId);
      if (!slot || slot.options.length === 0) {
        return '';
      }
      const idx = selectedIndices[segment.slotId] ?? 0;
      const safeIdx = ((idx % slot.options.length) + slot.options.length) % slot.options.length;
      return slot.options[safeIdx].text;
    })
    .join('')
    .replace(/\s+([.,!?])/g, '$1')
    .trim();
}

export interface MemoryCard {
  uid: string;
  pairId: string;
  side: 'english' | 'visual';
  primaryText: string;
  secondaryText?: string;
}

/**
 * Build deterministic pair cards for the Flip-Card Memory Match game.
 */
export function buildMemoryDeck(pairs: ReviewMemoryPair[]): MemoryCard[] {
  const cards: MemoryCard[] = [];
  pairs.forEach((pair) => {
    cards.push({
      uid: `${pair.id}-en`,
      pairId: pair.id,
      side: 'english',
      primaryText: pair.english,
    });
    cards.push({
      uid: `${pair.id}-vis`,
      pairId: pair.id,
      side: 'visual',
      primaryText: pair.visual,
      secondaryText: pair.vietnamese,
    });
  });

  // Deterministic interleave shuffle so matching cards are never adjacent
  const interleaved: MemoryCard[] = [];
  const evens = cards.filter((_, idx) => idx % 2 === 0);
  const odds = cards.filter((_, idx) => idx % 2 === 1).reverse();
  const maxLen = Math.max(evens.length, odds.length);
  for (let i = 0; i < maxLen; i += 1) {
    if (i < evens.length) interleaved.push(evens[i]);
    if (i < odds.length) interleaved.push(odds[i]);
  }
  return interleaved;
}

export function isMemoryMatch(cardA: MemoryCard, cardB: MemoryCard): boolean {
  return cardA.uid !== cardB.uid && cardA.pairId === cardB.pairId;
}

export interface DialogueEvaluation {
  totalBlanks: number;
  filledCount: number;
  correctCount: number;
  isComplete: boolean;
  isAllCorrect: boolean;
  blankStatus: Record<string, 'empty' | 'correct' | 'incorrect'>;
}

export function evaluateDialogue(
  blanks: DialogueBlank[],
  filled: Record<string, string>,
): DialogueEvaluation {
  const blankStatus: Record<string, 'empty' | 'correct' | 'incorrect'> = {};
  let filledCount = 0;
  let correctCount = 0;

  for (const blank of blanks) {
    const value = (filled[blank.id] ?? '').trim();
    if (!value) {
      blankStatus[blank.id] = 'empty';
    } else {
      filledCount += 1;
      if (value.toLowerCase() === blank.answer.toLowerCase()) {
        blankStatus[blank.id] = 'correct';
        correctCount += 1;
      } else {
        blankStatus[blank.id] = 'incorrect';
      }
    }
  }

  return {
    totalBlanks: blanks.length,
    filledCount,
    correctCount,
    isComplete: filledCount === blanks.length && blanks.length > 0,
    isAllCorrect: correctCount === blanks.length && blanks.length > 0,
    blankStatus,
  };
}

export function filterUnitsByTrack(
  units: UnitData[],
  trackFilter: TrackId | 'all',
): UnitData[] {
  if (trackFilter === 'all') {
    return units;
  }
  return units.filter((unit) => unit.trackId === trackFilter);
}

/**
 * Convert a YouTube share/watch URL into an embeddable URL safely, or return null.
 */
export function parseSafeVideoEmbedUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  try {
    const url = new URL(trimmed);
    const host = url.hostname.replace(/^www\./, '');
    if (host === 'youtube.com' || host === 'm.youtube.com') {
      if (url.pathname.startsWith('/embed/')) {
        const videoId = url.pathname.replace('/embed/', '').split('/')[0];
        return /^[a-zA-Z0-9_-]{6,20}$/.test(videoId)
          ? `https://www.youtube.com/embed/${videoId}`
          : null;
      }
      if (url.pathname === '/watch') {
        const videoId = url.searchParams.get('v') ?? '';
        return /^[a-zA-Z0-9_-]{6,20}$/.test(videoId)
          ? `https://www.youtube.com/embed/${videoId}`
          : null;
      }
      if (url.pathname.startsWith('/shorts/')) {
        const videoId = url.pathname.replace('/shorts/', '').split('/')[0];
        return /^[a-zA-Z0-9_-]{6,20}$/.test(videoId)
          ? `https://www.youtube.com/embed/${videoId}`
          : null;
      }
    }
    if (host === 'youtu.be') {
      const videoId = url.pathname.slice(1).split('/')[0];
      return /^[a-zA-Z0-9_-]{6,20}$/.test(videoId)
        ? `https://www.youtube.com/embed/${videoId}`
        : null;
    }
    return null;
  } catch {
    return null;
  }
}
