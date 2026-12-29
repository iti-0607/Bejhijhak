const FILLER_REGEX = /\b(um+|uh+|er+|ah+|like|actually|basically|literally|you know|i mean|kind of|sort of)\b/gi;

const HEDGING_PHRASES = [
  'sorry to bother',
  'just wanted to',
  'just checking',
  'i think maybe',
  'if possible',
  'if it is not too much trouble',
  'maybe we can',
  'maybe we should',
  'sorry again',
  'sorry for the delay',
  'i might be wrong',
  'kindly',
  'actually',
  'basically',
  'just a quick',
  'no worries if not',
];

function detectHedging(text = '') {
  const lower = text.toLowerCase();
  return HEDGING_PHRASES.filter((phrase) => lower.includes(phrase));
}

function analyzeSpeechMetrics(transcript = '', durationSeconds = 1) {
  const clean = (transcript || '').trim();
  const words = clean ? clean.split(/\s+/).filter(Boolean) : [];
  const wordCount = words.length;
  const durationMins = Math.max(Number(durationSeconds) || 1, 1) / 60;
  const wpm = Math.round(wordCount / durationMins);

  const matches = clean.match(FILLER_REGEX) || [];
  const fillersFound = [...new Set(matches.map((m) => m.toLowerCase()))];
  const fillerCount = matches.length;
  const fillersPer100 = wordCount > 0 ? Number(((fillerCount / wordCount) * 100).toFixed(1)) : 0;

  // 1. Fluency & Fillers (max 25 pts, deterministic)
  let fluencyScore = 25;
  if (wordCount === 0) fluencyScore = 0;
  else if (fillersPer100 <= 0.5) fluencyScore = 25;
  else if (fillersPer100 <= 2) fluencyScore = 22;
  else if (fillersPer100 <= 4) fluencyScore = 18;
  else if (fillersPer100 <= 7) fluencyScore = 13;
  else fluencyScore = 8;

  // 2. Pacing / WPM (max 15 pts, deterministic)
  let pacingScore = 15;
  if (wordCount === 0) pacingScore = 0;
  else if (wpm >= 110 && wpm <= 155) pacingScore = 15;
  else if ((wpm >= 90 && wpm < 110) || (wpm > 155 && wpm <= 175)) pacingScore = 12;
  else pacingScore = 8;

  return {
    wordCount,
    wpm,
    fillerCount,
    fillersFound,
    fillersPer100,
    fluencyScore,
    pacingScore,
    hedgingTriggers: detectHedging(clean),
  };
}

function scoreToLevel(score) {
  if (score >= 85) return 'C1';
  if (score >= 70) return 'B2';
  if (score >= 55) return 'B1';
  return 'A2';
}

/**
 * Hybrid Confidence Score (0-100):
 * 40 deterministic points (code, 0 credits) + 60 Sarvam 105B points
 */
function computeConfidenceScore({ metrics, clarityScore = 22, grammarScore = 22 }) {
  const clampedClarity = Math.min(30, Math.max(0, Math.round(Number(clarityScore) || 0)));
  const clampedGrammar = Math.min(30, Math.max(0, Math.round(Number(grammarScore) || 0)));

  const total = Math.min(
    100,
    Math.max(0, metrics.fluencyScore + metrics.pacingScore + clampedClarity + clampedGrammar)
  );

  return {
    confidenceScore: total,
    englishLevel: scoreToLevel(total),
    breakdown: {
      fluency: metrics.fluencyScore, // out of 25
      pacing: metrics.pacingScore, // out of 15
      clarity: clampedClarity, // out of 30
      grammar: clampedGrammar, // out of 30
    },
  };
}

/**
 * For writing drafts (no WPM): Fluency/Directness from hedging (25) + Conciseness/Structure rhythm (15) + Clarity (30) + Grammar (30)
 */
function computeWritingScore({ text = '', hedgingTriggers = [], clarityScore = 22, grammarScore = 22 }) {
  const wordCount = text.trim() ? text.trim().split(/\s+/).filter(Boolean).length : 0;
  let directnessScore = 25;
  if (wordCount === 0) directnessScore = 0;
  else if (hedgingTriggers.length === 0) directnessScore = 25;
  else if (hedgingTriggers.length === 1) directnessScore = 20;
  else if (hedgingTriggers.length === 2) directnessScore = 15;
  else if (hedgingTriggers.length === 3) directnessScore = 11;
  else directnessScore = 8;

  let structureScore = 15;
  if (wordCount === 0) structureScore = 0;
  else if (wordCount >= 18 && wordCount <= 180) structureScore = 15;
  else if (wordCount >= 10) structureScore = 12;
  else structureScore = 8;

  const clampedClarity = Math.min(30, Math.max(0, Math.round(Number(clarityScore) || 0)));
  const clampedGrammar = Math.min(30, Math.max(0, Math.round(Number(grammarScore) || 0)));
  const total = Math.min(100, Math.max(0, directnessScore + structureScore + clampedClarity + clampedGrammar));

  return {
    confidenceScore: total,
    englishLevel: scoreToLevel(total),
    breakdown: {
      fluency: directnessScore,
      pacing: structureScore,
      clarity: clampedClarity,
      grammar: clampedGrammar,
    },
  };
}

function getISTDateKey(date = new Date()) {
  return date.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
}

function getISTDayOfWeek(date = new Date()) {
  const dayStr = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Kolkata',
    weekday: 'short',
  }).format(date);
  const map = { Mon: 0, Tue: 1, Wed: 2, Thu: 3, Fri: 4, Sat: 5, Sun: 6 };
  return map[dayStr] ?? 0;
}

module.exports = {
  HEDGING_PHRASES,
  detectHedging,
  analyzeSpeechMetrics,
  computeConfidenceScore,
  computeWritingScore,
  scoreToLevel,
  getISTDateKey,
  getISTDayOfWeek,
};
