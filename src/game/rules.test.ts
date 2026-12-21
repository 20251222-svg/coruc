import assert from 'node:assert/strict';
import test from 'node:test';
import { CHARACTERS, CHARACTER_NAMES, EPISODES, getEpisodeById } from './episodes.ts';
import {
  buildEpisodeReport,
  calculateScoreBreakdown,
  checkContradiction,
  collectEpisodeClueCatalog,
  createFreshSession,
  formatClock,
  getGradeFromScore,
  getInvestigatorRank,
  togglePinnedClue,
  upsertArchive,
  verifyNotePin,
} from './rules.ts';

test('cast satisfies exact requested age order (조우범>박우주=김주훈>박경리=엄성현=안건호=최민서)', () => {
  assert.equal(Object.keys(CHARACTERS).length, 7);
  assert.ok(CHARACTERS.wobum.age > CHARACTERS.wooju.age);
  assert.equal(CHARACTERS.wooju.age, CHARACTERS.juhun.age);
  assert.ok(CHARACTERS.wooju.age > CHARACTERS.gyeongri.age);
  assert.equal(CHARACTERS.gyeongri.age, CHARACTERS.seonghyeon.age);
  assert.equal(CHARACTERS.seonghyeon.age, CHARACTERS.geonho.age);
  assert.equal(CHARACTERS.geonho.age, CHARACTERS.choi_minseo.age);
});

test('all 3 episodes have valid culprit, 3 suspect phones, unique key clues, and pinnable contradiction references', () => {
  assert.equal(EPISODES.length, 3);

  for (const ep of EPISODES) {
    assert.equal(ep.suspectIds.length, 3, `${ep.id}: must have 3 suspect phones`);
    assert.ok(ep.suspectIds.includes(ep.culpritId), `${ep.id}: culprit must be among suspects`);
    assert.ok(ep.phones[ep.culpritId], `${ep.id}: culprit phone must exist`);
    assert.equal(ep.hints.length, 3, `${ep.id}: must provide 3 hint tiers`);
    assert.ok(ep.openingLines.length >= 3, `${ep.id}: opening lines required`);
    assert.ok(ep.endingLines.length >= 2, `${ep.id}: ending lines required`);

    for (const sid of ep.suspectIds) {
      assert.ok(ep.phones[sid], `${ep.id}: suspect phone missing for ${sid}`);
    }

    const catalog = collectEpisodeClueCatalog(ep, CHARACTER_NAMES);
    const catalogIds = new Set(catalog.map((item) => item.clueId));

    for (const keyId of ep.keyClueIds) {
      assert.ok(catalogIds.has(keyId), `${ep.id}: missing key clue ${keyId} in suspect phones`);
    }

    for (const phase of ep.interrogations) {
      assert.ok(ep.phones[phase.targetId], `${ep.id}: target ${phase.targetId} phone must exist`);
      for (const stmt of phase.statements) {
        for (const clueId of stmt.contradictionClueIds ?? []) {
          assert.ok(
            catalogIds.has(clueId),
            `${ep.id}/${phase.id}/${stmt.id}: contradiction clue ${clueId} not pinnable`,
          );
        }
      }
    }

    for (const phone of Object.values(ep.phones)) {
      if (!phone) continue;
      for (const note of phone.notes) {
        if (note.pin) {
          assert.match(note.pin, /^\d{4}$/, `${ep.id}/${note.id}: PIN must be 4 digits`);
          assert.ok(note.pinHint && note.pinHint.length > 0, `${ep.id}/${note.id}: missing pinHint`);
        }
      }
    }
  }
});

test('grade thresholds follow S>=95, A>=85, B>=70, C>=50, D<50', () => {
  assert.equal(getGradeFromScore(100), 'S');
  assert.equal(getGradeFromScore(95), 'S');
  assert.equal(getGradeFromScore(94), 'A');
  assert.equal(getGradeFromScore(85), 'A');
  assert.equal(getGradeFromScore(70), 'B');
  assert.equal(getGradeFromScore(50), 'C');
  assert.equal(getGradeFromScore(49), 'D');
  assert.equal(getGradeFromScore(0), 'D');
});

test('score breakdown gives 100 for perfect clear and penalizes hints/wrong attempts', () => {
  const perfect = calculateScoreBreakdown({
    cleared: true,
    keyCluesFound: 5,
    totalKeyClues: 5,
    trustRemaining: 5,
    maxTrust: 5,
    hintsUsed: 0,
    wrongAttempts: 0,
  });
  assert.equal(perfect.total, 100);

  const partial = calculateScoreBreakdown({
    cleared: true,
    keyCluesFound: 3,
    totalKeyClues: 5,
    trustRemaining: 2,
    maxTrust: 3,
    hintsUsed: 2,
    wrongAttempts: 1,
  });
  assert.equal(partial.total, 73);
});

test('verifyNotePin, checkContradiction, togglePinnedClue behave accurately', () => {
  assert.equal(verifyNotePin('1104', '1104'), true);
  assert.equal(verifyNotePin('1104', '0000'), false);
  assert.equal(checkContradiction(['a', 'b'], 'a'), true);
  assert.equal(checkContradiction(['a', 'b'], 'c'), false);

  const clue = {
    clueId: 'ep1_sh_trash_edit',
    ownerId: 'seonghyeon' as const,
    ownerName: '엄성현',
    app: 'gallery' as const,
    title: '합성 원본',
    snippet: '말풍선 레이어',
    timestamp: '01:41',
  };
  const added = togglePinnedClue([], clue);
  assert.equal(added.added, true);
  assert.equal(added.next.length, 1);

  const removed = togglePinnedClue(added.next, clue);
  assert.equal(removed.added, false);
  assert.equal(removed.next.length, 0);
});

test('buildEpisodeReport and upsertArchive keep best scores', () => {
  const ep = getEpisodeById('ep01_cyber_ostracism');
  const session = createFreshSession(ep, 'STORY', 1000);
  session.pinnedClues = ep.keyClueIds.map((id) => ({
    clueId: id,
    ownerId: 'seonghyeon',
    ownerName: '엄성현',
    app: 'logs',
    title: id,
    snippet: 'test',
    timestamp: '01:47',
  }));

  const report = buildEpisodeReport({
    episode: ep,
    session,
    cleared: true,
    timedOut: false,
    characterNames: CHARACTER_NAMES,
    nowMs: 61000,
  });
  assert.equal(report.breakdown.total, 100);
  assert.equal(report.grade, 'S');

  const archive1 = upsertArchive({}, report, '2025-02-14T00:00:00Z');
  assert.equal(archive1[ep.id].bestScore, 100);

  const lowerReport = { ...report, breakdown: { ...report.breakdown, total: 60 }, grade: 'C' as const };
  const archive2 = upsertArchive(archive1, lowerReport, '2025-02-15T00:00:00Z');
  assert.equal(archive2[ep.id].bestScore, 100);
  assert.equal(archive2[ep.id].clearsCount, 2);
});

test('formatClock and getInvestigatorRank return expected values', () => {
  assert.equal(formatClock(485), '08:05');
  assert.equal(formatClock(-5), '00:00');
  assert.equal(getInvestigatorRank(0).level, 1);
  assert.equal(getInvestigatorRank(500).level, 5);
});
