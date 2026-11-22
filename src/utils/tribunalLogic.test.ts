import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEMO_PRESETS,
  MAX_APPEAL_LENGTH,
  validateDebateInput,
  validateAppealArgument,
  normalizeVerdictSplit,
  buildSimulatedVerdict,
  buildSimulatedAppeal,
} from './tribunalLogic';

test('DEMO_PRESETS includes 3 complete pre-filled debates with 3 judges and penalties', () => {
  assert.equal(DEMO_PRESETS.length, 3);
  for (const preset of DEMO_PRESETS) {
    assert.ok(preset.input.topic.length > 5);
    assert.ok(preset.input.player1Plea.length > 10);
    assert.ok(preset.input.player2Plea.length > 10);
    assert.equal(preset.verdict.judges.length, 3);
    assert.equal(preset.verdict.scorePlayer1 + preset.verdict.scorePlayer2, 100);
    assert.notEqual(preset.verdict.scorePlayer1, 50);
    assert.ok(preset.verdict.officialPenalty.length > 15);
  }
});

test('validateDebateInput enforces required fields and minimum length', () => {
  const emptyTopic = validateDebateInput({
    topic: 'abc',
    player1Name: 'A',
    player1Plea: 'Un plaidoyer suffisamment long',
    player2Name: 'B',
    player2Plea: 'Un second plaidoyer suffisamment long',
    evidence: '',
    evidenceOwner: 'neutral',
  });
  assert.equal(emptyTopic.valid, false);

  const valid = validateDebateInput(DEMO_PRESETS[0].input);
  assert.equal(valid.valid, true);
});

test('validateAppealArgument enforces 4 to 100 character limit', () => {
  assert.equal(validateAppealArgument('non').valid, false);
  assert.equal(validateAppealArgument('Il avait promis devant témoin !').valid, true);
  assert.equal(validateAppealArgument('a'.repeat(MAX_APPEAL_LENGTH + 1)).valid, false);
});

test('normalizeVerdictSplit never produces a 50-50 tie and sums to 100', () => {
  const tieSplit = normalizeVerdictSplit(50);
  assert.notEqual(tieSplit.scorePlayer1, 50);
  assert.equal(tieSplit.scorePlayer1 + tieSplit.scorePlayer2, 100);
  assert.equal(tieSplit.winner, 'player1');

  const highSplit = normalizeVerdictSplit(99);
  assert.equal(highSplit.scorePlayer1, 88);
  assert.equal(highSplit.scorePlayer2, 12);
});

test('buildSimulatedVerdict and buildSimulatedAppeal return coherent verdicts', () => {
  const customVerdict = buildSimulatedVerdict({
    topic: 'Peut-on mettre de l’ananas sur une pizza ?',
    player1Name: 'Marco',
    player1Plea: 'Jamais de la vie, c’est une insulte directe à la gastronomie napolitaine traditionnelle !',
    player2Name: 'Théo',
    player2Plea: 'Le sucré-salé avec du jambon rôti est validé scientifiquement par mes papilles.',
    evidence: 'Photo du four à pizza de Naples',
    evidenceOwner: 'player1',
  });

  assert.equal(customVerdict.judges.length, 3);
  assert.equal(customVerdict.scorePlayer1 + customVerdict.scorePlayer2, 100);
  assert.ok(customVerdict.officialPenalty.includes(customVerdict.loserName));

  const appeal = buildSimulatedAppeal(
    customVerdict,
    'Preuve formelle : Marco a mangé deux parts d’ananas en cachette hier soir !'
  );
  assert.ok(['upheld', 'overturned', 'aggravated'].includes(appeal.outcome));
  assert.equal(appeal.newScorePlayer1 + appeal.newScorePlayer2, 100);
});
