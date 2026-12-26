import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildFrameSentence,
  buildMemoryDeck,
  cycleSlotIndex,
  evaluateDialogue,
  filterUnitsByTrack,
  formatCountdown,
  getStagesForUnit,
  getTotalLessonMinutes,
  isMemoryMatch,
  parseSafeVideoEmbedUrl,
} from './lessonLogic';
import type { UnitData } from '../types/lesson';
import { CURRICULUM_UNITS } from '../data/curriculum';
import { isValidThemeId, resolveTheme, THEMES } from './theme';

test('Unit 1 hides Review Game and keeps a 45-minute total pacing', () => {
  const unit1Stages = getStagesForUnit(1);
  assert.equal(unit1Stages.length, 5);
  assert.equal(
    unit1Stages.some((s) => s.key === 'review'),
    false,
  );
  assert.equal(getTotalLessonMinutes(1), 45);
});

test('Unit 3 includes all 6 stages totaling 45 minutes', () => {
  const unit3Stages = getStagesForUnit(3);
  assert.equal(unit3Stages.length, 6);
  assert.equal(unit3Stages[0].key, 'review');
  assert.equal(getTotalLessonMinutes(3), 45);
});

test('formatCountdown formats MM:SS and clamps negative seconds to 00:00', () => {
  assert.equal(formatCountdown(2700), '45:00');
  assert.equal(formatCountdown(65), '01:05');
  assert.equal(formatCountdown(15), '00:15');
  assert.equal(formatCountdown(0), '00:00');
  assert.equal(formatCountdown(-12), '00:00');
});

test('cycleSlotIndex wraps around cleanly', () => {
  assert.equal(cycleSlotIndex(0, 3), 1);
  assert.equal(cycleSlotIndex(2, 3), 0);
  assert.equal(cycleSlotIndex(0, 0), 0);
});

test('buildFrameSentence assembles spoken sentence from active slot indices', () => {
  const sentence = buildFrameSentence(
    [
      { type: 'text', text: 'This is my ' },
      { type: 'slot', slotId: 'object' },
      { type: 'text', text: '. It is ' },
      { type: 'slot', slotId: 'color' },
      { type: 'text', text: '.' },
    ],
    [
      {
        id: 'object',
        label: 'object',
        colorScheme: 'indigo',
        options: [
          { text: 'lamp', emoji: '💡', vietnamese: 'đèn bàn' },
          { text: 'backpack', emoji: '🎒', vietnamese: 'ba lô' },
        ],
      },
      {
        id: 'color',
        label: 'color',
        colorScheme: 'coral',
        options: [
          { text: 'orange', emoji: '🟠', vietnamese: 'màu cam' },
          { text: 'blue', emoji: '🔵', vietnamese: 'màu xanh dương' },
        ],
      },
    ],
    { object: 1, color: 0 },
  );

  assert.equal(sentence, 'This is my backpack. It is orange.');
});

test('buildMemoryDeck creates matching pairs and isMemoryMatch validates pairs', () => {
  const deck = buildMemoryDeck([
    { id: 'p1', english: 'music', visual: '🎵', vietnamese: 'âm nhạc' },
    { id: 'p2', english: 'hobby', visual: '🎨', vietnamese: 'sở thích' },
  ]);

  assert.equal(deck.length, 4);
  const enCard = deck.find((c) => c.uid === 'p1-en')!;
  const visCard = deck.find((c) => c.uid === 'p1-vis')!;
  const otherCard = deck.find((c) => c.uid === 'p2-vis')!;

  assert.equal(isMemoryMatch(enCard, visCard), true);
  assert.equal(isMemoryMatch(enCard, enCard), false);
  assert.equal(isMemoryMatch(enCard, otherCard), false);
});

test('evaluateDialogue checks partial, wrong, and complete answers', () => {
  const blanks = [
    { id: 'b1', answer: 'backpack' },
    { id: 'b2', answer: 'orange' },
  ];

  const partial = evaluateDialogue(blanks, { b1: 'backpack' });
  assert.equal(partial.filledCount, 1);
  assert.equal(partial.correctCount, 1);
  assert.equal(partial.isComplete, false);
  assert.equal(partial.blankStatus.b1, 'correct');
  assert.equal(partial.blankStatus.b2, 'empty');

  const wrong = evaluateDialogue(blanks, { b1: 'lamp', b2: 'orange' });
  assert.equal(wrong.isComplete, true);
  assert.equal(wrong.isAllCorrect, false);
  assert.equal(wrong.blankStatus.b1, 'incorrect');
  assert.equal(wrong.blankStatus.b2, 'correct');

  const perfect = evaluateDialogue(blanks, { b1: 'Backpack', b2: 'orange' });
  assert.equal(perfect.isAllCorrect, true);
});

test('filterUnitsByTrack returns all or track-specific units', () => {
  const mockUnits = [
    { id: 1, trackId: 1 },
    { id: 7, trackId: 2 },
    { id: 13, trackId: 3 },
  ] as UnitData[];

  assert.equal(filterUnitsByTrack(mockUnits, 'all').length, 3);
  assert.equal(filterUnitsByTrack(mockUnits, 2).length, 1);
  assert.equal(filterUnitsByTrack(mockUnits, 2)[0].id, 7);
});

test('parseSafeVideoEmbedUrl accepts YouTube watch/short/youtu.be links and rejects unsafe URLs', () => {
  assert.equal(
    parseSafeVideoEmbedUrl('https://www.youtube.com/watch?v=dQw4w9WgXcQ'),
    'https://www.youtube.com/embed/dQw4w9WgXcQ',
  );
  assert.equal(
    parseSafeVideoEmbedUrl('https://youtu.be/dQw4w9WgXcQ'),
    'https://www.youtube.com/embed/dQw4w9WgXcQ',
  );
  assert.equal(parseSafeVideoEmbedUrl('javascript:alert(1)'), null);
  assert.equal(parseSafeVideoEmbedUrl('https://evil.example.com/embed'), null);
});

test('theme helpers validate all 4 themes and fall back safely to Pastel Cream', () => {
  assert.equal(THEMES.length, 4);
  assert.equal(isValidThemeId('matcha'), true);
  assert.equal(isValidThemeId('dark'), true);
  assert.equal(isValidThemeId('neon-unknown'), false);
  assert.equal(resolveTheme('dark').isDark, true);
  assert.equal(resolveTheme('peach').id, 'peach');
  assert.equal(resolveTheme('invalid').id, 'cream');
});

test('Unit 2 is fully populated with a Review Game based on Unit 1', () => {
  const unit2 = CURRICULUM_UNITS.find((u) => u.id === 2);
  assert.ok(unit2);
  assert.equal(unit2.isPopulated, true);
  assert.equal(getStagesForUnit(2).length, 6);
  assert.equal(getTotalLessonMinutes(2), 45);
  assert.ok(unit2.lesson?.reviewGame);
  assert.equal(unit2.lesson.reviewGame.sourceUnitId, 1);
  assert.equal(unit2.lesson.reviewGame.memoryPairs.length, 5);
  assert.equal(unit2.lesson.reviewGame.quizItems.length, 7);
  assert.equal(
    unit2.lesson.reviewGame.quizItems.filter((q) => q.kind === 'vocab').length,
    5,
  );
  assert.equal(
    unit2.lesson.reviewGame.quizItems.filter((q) => q.kind === 'frame').length,
    2,
  );
});
