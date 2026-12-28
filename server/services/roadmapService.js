const TRACK_ORDER = ['interview', 'presentation', 'gd', 'workplace', 'everyday', 'writing'];

const BASE_MULTIPLIER = {
  interview: 1.2,
  presentation: 1.1,
  gd: 1.05,
  workplace: 1.0,
  everyday: 0.95,
  writing: 0.9,
};

const LEVEL_CONFIG = {
  L1: {
    label: 'Hesitant Beginner',
    description: 'Understands English well, hesitates to speak or write sentences aloud.',
    interviewQuestionsPerSession: 2,
    maxAnswerSeconds: 30,
    passScore: 55,
  },
  L2: {
    label: 'Toota-Foota Speaker',
    description: 'Can speak and write basic thoughts, but loses flow and confidence.',
    interviewQuestionsPerSession: 5,
    maxAnswerSeconds: 60,
    passScore: 65,
  },
  L3: {
    label: 'Leadership Polish',
    description: 'Comfortable in English, wants executive clarity and zero fillers.',
    interviewQuestionsPerSession: 10,
    maxAnswerSeconds: 90,
    passScore: 75,
  },
};

/**
 * @param {Object} input
 * @param {'L1'|'L2'|'L3'} input.level
 * @param {string[]} input.goals - e.g. ['interview', 'workplace', 'writing']
 * @param {Object.<string, number>} input.deadlines - months (1..6) per goal
 * @param {number} input.dailyMins - 10 | 20 | 30 | 40 | 60
 */
function buildRoadmap({ level = 'L1', goals = ['interview'], deadlines = {}, dailyMins = 20 }) {
  const validLevel = LEVEL_CONFIG[level] ? level : 'L1';
  const orderedGoals = TRACK_ORDER.filter((t) => goals.includes(t));
  const activeGoals = orderedGoals.length ? orderedGoals : ['interview'];

  const rawWeights = activeGoals.map((track) => {
    const months = Math.min(6, Math.max(1, Number(deadlines[track]) || 3));
    const urgency = 1 / months;
    const multiplier = BASE_MULTIPLIER[track] || 1;
    return { track, months, weight: urgency * multiplier };
  });

  const totalWeight = rawWeights.reduce((sum, item) => sum + item.weight, 0);

  // Build integer percentages that always sum cleanly to 100
  const distribution = {};
  const minutesPerTrack = {};
  let allocatedPct = 0;

  rawWeights.forEach((item, idx) => {
    const pct =
      idx === rawWeights.length - 1
        ? Math.max(0, 100 - allocatedPct)
        : Math.round((item.weight / totalWeight) * 100);
    allocatedPct += pct;
    distribution[item.track] = pct;
    minutesPerTrack[item.track] = Math.max(2, Math.round((dailyMins * pct) / 100));
  });

  return {
    level: validLevel,
    levelConfig: LEVEL_CONFIG[validLevel],
    dailyMins,
    activeGoals,
    distribution,
    minutesPerTrack,
    totalWeeksEstimate: Math.max(...rawWeights.map((r) => r.months * 4)),
  };
}

module.exports = { buildRoadmap, LEVEL_CONFIG, TRACK_ORDER };