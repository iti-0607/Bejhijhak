const FILLER_REGEX = /\b(um+|uh+|er+|ah+|like|actually|basically|literally|you know|i mean|kind of|sort of)\b/gi;

function analyzeSpeechMetrics(transcript = '', durationSeconds = 1) {
  const clean = transcript.trim();
  const words = clean ? clean.split(/\s+/) : [];
  const wordCount = words.length;
  const durationMins = Math.max(durationSeconds, 1) / 60;
  const wpm = Math.round(wordCount / durationMins);

  const matches = clean.match(FILLER_REGEX) || [];
  const fillersFound = [...new Set(matches.map((m) => m.toLowerCase()))];
  const fillerCount = matches.length;
  const fillersPer100 = wordCount > 0 ? (fillerCount / wordCount) * 100 : 0;

  // 1. Fluency & Fillers (max 25)
  let fluencyScore = 25;
  if (wordCount === 0) fluencyScore = 0;
  else if (fillersPer100 <= 0.5) fluencyScore = 25;
  else if (fillersPer100 <= 2) fluencyScore = 22;
  else if (fillersPer100 <= 4) fluencyScore = 18;
  else if (fillersPer100 <= 7) fluencyScore = 13;
  else fluencyScore = 8;

  // 2. Pacing WPM (max 15)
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
    fluencyScore,
    pacingScore,
  };
}

/**
 * Combines deterministic metrics (40 pts) + Sarvam 105B rubric (60 pts)
 */
function computeConfidenceScore({ metrics, clarityScore = 22, grammarScore = 22 }) {
  const clampedClarity = Math.min(30, Math.max(0, Math.round(clarityScore)));
  const clampedGrammar = Math.min(30, Math.max(0, Math.round(grammarScore)));

  const total = Math.min(
    100,
    Math.max(0, metrics.fluencyScore + metrics.pacingScore + clampedClarity + clampedGrammar)
  );

  let englishLevel = 'A2';
  if (total >= 85) englishLevel = 'C1';
  else if (total >= 70) englishLevel = 'B2';
  else if (total >= 55) englishLevel = 'B1';

  return {
    confidenceScore: total,
    englishLevel,
    breakdown: {
      fluency: metrics.fluencyScore,   // out of 25
      pacing: metrics.pacingScore,     // out of 15
      clarity: clampedClarity,         // out of 30
      grammar: clampedGrammar,         // out of 30
    },
  };
}

module.exports = { analyzeSpeechMetrics, computeConfidenceScore };