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

const TRACK_CHAPTER_TEMPLATES = {
  interview: [
    'Tell Me About Yourself',
    'Strengths & Areas to Improve',
    'Handling a Tough Situation',
    'Why Should We Hire You?',
    'Project or Achievement Deep Dive',
    'Career Goals (Next 2 Years)',
    'Working Under Pressure',
    'Disagreeing With a Teammate',
    'Salary & Role Expectations',
    'Full Mock HR Round',
  ],
  presentation: [
    'Strong 15-Second Opening Hook',
    'Structuring 3 Clear Points',
    'Smooth Transitions Between Slides',
    'Handling Tough Questions Calmly',
    'Speaking Without Reading Notes',
    'Closing With a Clear Call to Action',
  ],
  gd: [
    'Entering a Group Discussion Smoothly',
    'Agreeing & Adding a New Angle',
    'Disagreeing Politely',
    'Bringing Quiet Members In',
    'Summarizing the Group View',
    'Full Mock GD Round',
  ],
  workplace: [
    'Crisp Daily Standup Update',
    'Asking for Clarification Confidently',
    'Saying No Without Sounding Rude',
    'Sharing Bad News Early',
    'Running a 5-Minute Sync',
    'Escalating a Blocker Professionally',
  ],
  everyday: [
    'Introducing Yourself Casually',
    'Keeping Small Talk Going',
    'Expressing an Opinion Clearly',
    'Asking Follow-Up Questions',
    'Storytelling in 60 Seconds',
    'Ending Conversations Warmly',
  ],
  writing: [
    'Removing Apologetic Hedging',
    'Writing a Clear Subject Line',
    'Direct Status Update Email',
    'Polite Follow-Up Message',
    'Requesting Help or Approval',
    'Crisp Slack / Teams Update',
  ],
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

/**
 * Generates chapter ladders strictly for activeGoals only.
 * Preserves existing progress for tracks that remain selected.
 */
function generateTrackChapters(activeGoals = [], level = 'L1', existingProgress = {}) {
  const passScore = LEVEL_CONFIG[level]?.passScore || 55;
  const tracks = {};

  activeGoals.forEach((trackKey) => {
    const titles = TRACK_CHAPTER_TEMPLATES[trackKey];
    if (!titles) return;

    const prev = existingProgress[trackKey] || {
      currentChapter: 1,
      completedChapters: [],
      bestScore: 0,
      attempts: 0,
    };

    const currentChapter = prev.currentChapter || 1;
    const completedChapters = Array.isArray(prev.completedChapters) ? prev.completedChapters : [];

    tracks[trackKey] = {
      passScore,
      currentChapter,
      completedChapters,
      bestScore: prev.bestScore || 0,
      attempts: prev.attempts || 0,
      chapters: titles.map((title, idx) => {
        const chapterNum = idx + 1;
        return {
          number: chapterNum,
          title,
          unlocked: chapterNum <= currentChapter,
          completed: completedChapters.includes(chapterNum),
        };
      }),
    };
  });

  return tracks;
}

module.exports = {
  buildRoadmap,
  generateTrackChapters,
  LEVEL_CONFIG,
  TRACK_ORDER,
};