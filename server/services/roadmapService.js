const { TRACK_METADATA, TRACK_CHAPTER_BLUEPRINTS } = require('./trackContent');
const { getISTDayOfWeek } = require('./scoringService');

const TRACK_ORDER = ['interview', 'presentation', 'gd', 'workplace', 'everyday', 'writing'];
const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const LEVEL_CONFIG = {
  L1: {
    label: 'Hesitant Beginner',
    description: 'Understands English well, hesitates to speak or write sentences aloud.',
    interviewQuestionsPerSession: 1,
    maxAnswerSeconds: 60,
    passScore: 55,
  },
  L2: {
    label: 'Toota-Foota Speaker',
    description: 'Can speak and write basic thoughts, but loses flow and confidence.',
    interviewQuestionsPerSession: 4,
    maxAnswerSeconds: 60,
    passScore: 65,
  },
  L3: {
    label: 'Leadership Polish',
    description: 'Comfortable in English, wants executive clarity and zero fillers.',
    interviewQuestionsPerSession: 5,
    maxAnswerSeconds: 90,
    passScore: 75,
  },
};

// Normalize legacy level strings to L1 / L2 / L3
function normalizeLevel(level) {
  if (level === 'L1' || level === 'L2' || level === 'L3') return level;
  if (level === 'beginner') return 'L1';
  if (level === 'intermediate') return 'L2';
  if (level === 'confident') return 'L3';
  return 'L1';
}

/**
 * Weekly Session-Block Rotation Algorithm
 * Preserves real minimum viable session floors — never slices a 10-min interview into 2-min pieces.
 */
function buildWeeklySchedule({ activeGoals, distribution, dailyMins }) {
  const weeklyBudget = dailyMins * 7;
  const speakingTracks = activeGoals.filter((t) => TRACK_METADATA[t]?.category === 'speaking');
  const lightTracks = activeGoals.filter((t) => TRACK_METADATA[t]?.category !== 'speaking');

  // Whole sessionsPerWeek allocation proportional to urgency share
  const sessionsPerWeek = {};
  const minutesPerTrack = {};

  if (activeGoals.length === 1) {
    const only = activeGoals[0];
    const meta = TRACK_METADATA[only];
    sessionsPerWeek[only] = 7;
    minutesPerTrack[only] = Math.max(meta.minMins, Math.min(dailyMins, meta.fullMins));

    const weeklySchedule = DAY_NAMES.map((day, idx) => ({
      dayIndex: idx,
      day,
      blocks: [
        {
          trackKey: only,
          name: meta.name,
          minutes: dailyMins,
          recommendedFloor: meta.minMins,
          role: 'Deep Focus',
        },
      ],
      totalMinutes: dailyMins,
    }));

    return { weeklyBudget, sessionsPerWeek, minutesPerTrack, weeklySchedule };
  }

  // Multiple tracks selected
  const pairPossible = dailyMins >= 20 && speakingTracks.length > 0 && lightTracks.length > 0;
  const totalSlots = pairPossible ? 14 : 7;

  // Give every selected track at least 1 whole session/week, distribute rest by share
  let allocated = 0;
  const ideal = activeGoals.map((t) => ({
    track: t,
    raw: Math.max(1, (distribution[t] / 100) * totalSlots),
  }));
  const rawSum = ideal.reduce((s, x) => s + x.raw, 0);

  ideal.forEach((item) => {
    const count = Math.max(1, Math.floor((item.raw / rawSum) * totalSlots));
    sessionsPerWeek[item.track] = count;
    allocated += count;
  });

  // Distribute leftover slots to highest-share tracks
  const sortedByShare = [...activeGoals].sort((a, b) => (distribution[b] || 0) - (distribution[a] || 0));
  let safety = 0;
  while (allocated < totalSlots && safety < 50) {
    const target = sortedByShare[safety % sortedByShare.length];
    sessionsPerWeek[target] = (sessionsPerWeek[target] || 0) + 1;
    allocated += 1;
    safety += 1;
  }
  while (allocated > totalSlots && safety < 100) {
    const candidate = [...sortedByShare].reverse().find((t) => sessionsPerWeek[t] > 1);
    if (!candidate) break;
    sessionsPerWeek[candidate] -= 1;
    allocated -= 1;
    safety += 1;
  }

  // Build weighted pools preserving real session floors
  const buildExpandedPool = (keys) => {
    const pool = [];
    const remaining = {};
    keys.forEach((k) => {
      remaining[k] = sessionsPerWeek[k] || 1;
    });
    let total = Object.values(remaining).reduce((a, b) => a + b, 0);
    while (total > 0) {
      for (const k of keys) {
        if (remaining[k] > 0) {
          pool.push(k);
          remaining[k] -= 1;
          total -= 1;
        }
      }
    }
    return pool;
  };

  let weeklySchedule = [];

  if (pairPossible) {
    const spPool = buildExpandedPool(speakingTracks);
    const ltPool = buildExpandedPool(lightTracks);

    weeklySchedule = DAY_NAMES.map((day, idx) => {
      const spKey = spPool[idx % spPool.length];
      const ltKey = ltPool[idx % ltPool.length];
      const spMeta = TRACK_METADATA[spKey];
      const ltMeta = TRACK_METADATA[ltKey];

      // Preserve real floors!
      let spMins = Math.min(spMeta.fullMins, Math.max(spMeta.minMins, Math.round(dailyMins * 0.6)));
      let ltMins = Math.max(ltMeta.minMins, dailyMins - spMins);

      if (spMins + ltMins > dailyMins) {
        spMins = spMeta.minMins;
        ltMins = Math.max(ltMeta.minMins, dailyMins - spMins);
      }

      const blocks = [
        {
          trackKey: spKey,
          name: spMeta.name,
          minutes: spMins,
          recommendedFloor: spMeta.minMins,
          role: 'Speaking Block',
        },
        {
          trackKey: ltKey,
          name: ltMeta.name,
          minutes: ltMins,
          recommendedFloor: ltMeta.minMins,
          role: ltMeta.category === 'writing' ? 'Writing Block' : 'Dialogue Block',
        },
      ];

      return {
        dayIndex: idx,
        day,
        blocks,
        totalMinutes: blocks.reduce((s, b) => s + b.minutes, 0),
      };
    });

    // Recompute exact weekly session counts from the generated schedule
    activeGoals.forEach((k) => {
      sessionsPerWeek[k] = 0;
      minutesPerTrack[k] = 0;
    });
    weeklySchedule.forEach((d) => {
      d.blocks.forEach((b) => {
        sessionsPerWeek[b.trackKey] += 1;
        minutesPerTrack[b.trackKey] += b.minutes;
      });
    });
    activeGoals.forEach((k) => {
      const count = sessionsPerWeek[k] || 1;
      minutesPerTrack[k] = Math.round(minutesPerTrack[k] / count);
    });
  } else {
    // Tight daily budget (e.g., 10 min/day) OR single category -> 1 focused track per day rotating across week
    const pool = buildExpandedPool(sortedByShare);
    weeklySchedule = DAY_NAMES.map((day, idx) => {
      const tKey = pool[idx % pool.length];
      const meta = TRACK_METADATA[tKey];
      const blockMins = Math.max(dailyMins, Math.min(dailyMins, meta.fullMins));
      return {
        dayIndex: idx,
        day,
        blocks: [
          {
            trackKey: tKey,
            name: meta.name,
            minutes: blockMins,
            recommendedFloor: meta.minMins,
            role: 'Focused Daily Block',
          },
        ],
        totalMinutes: blockMins,
      };
    });

    activeGoals.forEach((k) => {
      sessionsPerWeek[k] = 0;
      minutesPerTrack[k] = dailyMins;
    });
    weeklySchedule.forEach((d) => {
      d.blocks.forEach((b) => {
        sessionsPerWeek[b.trackKey] += 1;
      });
    });
  }

  return { weeklyBudget, sessionsPerWeek, minutesPerTrack, weeklySchedule };
}

/**
 * @param {Object} input
 * @param {'L1'|'L2'|'L3'} input.level
 * @param {string[]} input.goals - ordered by user priority
 * @param {Object.<string, number>} input.deadlines - months (1..6) per goal
 * @param {number} input.dailyMins - 10 | 20 | 30 | 40 | 60
 */
function buildRoadmap({ level = 'L1', goals = ['interview'], deadlines = {}, dailyMins = 20 }) {
  const validLevel = normalizeLevel(level);
  // Preserve user priority order while filtering invalid keys
  const deduped = [...new Set(goals.filter((t) => TRACK_ORDER.includes(t)))];
  const activeGoals = deduped.length ? deduped : ['interview'];
  const validDailyMins = [10, 20, 30, 40, 60].includes(Number(dailyMins)) ? Number(dailyMins) : 20;

  // Compute urgency = 1 / deadlineMonths, normalized to sum to 100%
  const rawWeights = activeGoals.map((track, idx) => {
    const months = Math.min(6, Math.max(1, Number(deadlines[track]) || 3));
    const urgency = 1 / months;
    // Slight priority tie-breaker for earlier ordered goals
    const priorityBoost = 1 + Math.max(0, (activeGoals.length - idx - 1) * 0.04);
    return { track, months, weight: urgency * priorityBoost, urgency };
  });

  const totalWeight = rawWeights.reduce((sum, item) => sum + item.weight, 0);

  const distribution = {};
  let allocatedPct = 0;
  rawWeights.forEach((item, idx) => {
    const pct =
      idx === rawWeights.length - 1
        ? Math.max(0, 100 - allocatedPct)
        : Math.round((item.weight / totalWeight) * 100);
    allocatedPct += pct;
    distribution[item.track] = pct;
  });

  const { weeklyBudget, sessionsPerWeek, minutesPerTrack, weeklySchedule } = buildWeeklySchedule({
    activeGoals,
    distribution,
    dailyMins: validDailyMins,
  });

  const todayIdx = getISTDayOfWeek();
  const todaysTask = weeklySchedule[todayIdx] || weeklySchedule[0];

  return {
    level: validLevel,
    levelConfig: LEVEL_CONFIG[validLevel],
    dailyMins: validDailyMins,
    weeklyBudget,
    activeGoals,
    distribution,
    sessionsPerWeek,
    minutesPerTrack,
    weeklySchedule,
    todaysTask,
    totalWeeksEstimate: Math.max(...rawWeights.map((r) => r.months * 4)),
  };
}

/**
 * Generates chapter ladders (1 -> 10) STRICTLY for activeGoals only.
 * Preserves existing progress for tracks that remain selected.
 */
function generateTrackChapters(activeGoals = [], level = 'L1', existingProgress = {}) {
  const validLevel = normalizeLevel(level);
  const passScore = LEVEL_CONFIG[validLevel]?.passScore || 55;
  const tracks = {};

  activeGoals.forEach((trackKey) => {
    const blueprint = TRACK_CHAPTER_BLUEPRINTS[trackKey];
    if (!blueprint) return;

    const prev = existingProgress[trackKey] || {
      currentChapter: 1,
      completedChapters: [],
      bestScore: 0,
      firstScore: null,
      attempts: 0,
      totalSessions: 0,
      completedAt: null,
    };

    const currentChapter = Math.min(blueprint.length, prev.currentChapter || 1);
    const completedChapters = Array.isArray(prev.completedChapters) ? [...new Set(prev.completedChapters)] : [];

    tracks[trackKey] = {
      key: trackKey,
      name: TRACK_METADATA[trackKey]?.name || trackKey,
      level: validLevel,
      passScore,
      currentChapter,
      completedChapters,
      bestScore: prev.bestScore || 0,
      firstScore: prev.firstScore ?? null,
      attempts: prev.attempts || 0,
      totalSessions: prev.totalSessions || 0,
      completedAt: prev.completedAt || null,
      chapters: blueprint.map((ch) => ({
        number: ch.number,
        difficulty: ch.difficulty,
        title: ch.title,
        focus: ch.focus,
        unlocked: ch.number <= currentChapter || completedChapters.includes(ch.number),
        completed: completedChapters.includes(ch.number),
      })),
    };
  });

  return tracks;
}

/**
 * Updates a user's trackProgress after completing a practice attempt.
 * Zero-judgment rule: never deducts progress or resets streaks on retry!
 */
function applyChapterProgress({ trackProgress = {}, trackKey, chapterNumber = 1, score = 0, level = 'L1' }) {
  const validLevel = normalizeLevel(level);
  const passScore = LEVEL_CONFIG[validLevel]?.passScore || 55;
  const blueprint = TRACK_CHAPTER_BLUEPRINTS[trackKey];
  if (!blueprint) return { updated: trackProgress, passed: score >= passScore, trackCompletedNow: false };

  const current = trackProgress[trackKey] || generateTrackChapters([trackKey], validLevel, {})[trackKey];
  const completedChapters = Array.isArray(current.completedChapters)
    ? [...new Set(current.completedChapters)]
    : [];

  const previouslyAllDone = completedChapters.length >= blueprint.length;
  const passed = score >= passScore;
  const chapNum = Math.max(1, Math.min(blueprint.length, Number(chapterNumber) || 1));

  if (passed && !completedChapters.includes(chapNum)) {
    completedChapters.push(chapNum);
    completedChapters.sort((a, b) => a - b);
  }

  let nextUnlocked = current.currentChapter || 1;
  if (passed && chapNum >= nextUnlocked && nextUnlocked < blueprint.length) {
    nextUnlocked = chapNum + 1;
  }

  const allCompleted = completedChapters.length >= blueprint.length;
  const trackCompletedNow = allCompleted && !previouslyAllDone;

  const updatedTrack = {
    ...current,
    key: trackKey,
    name: TRACK_METADATA[trackKey]?.name || trackKey,
    level: validLevel,
    passScore,
    currentChapter: nextUnlocked,
    completedChapters,
    bestScore: Math.max(current.bestScore || 0, Math.round(score)),
    firstScore: current.firstScore ?? Math.round(score),
    attempts: (current.attempts || 0) + 1,
    totalSessions: (current.totalSessions || 0) + 1,
    completedAt: allCompleted ? current.completedAt || new Date().toISOString() : null,
    chapters: blueprint.map((ch) => ({
      number: ch.number,
      difficulty: ch.difficulty,
      title: ch.title,
      focus: ch.focus,
      unlocked: ch.number <= nextUnlocked || completedChapters.includes(ch.number),
      completed: completedChapters.includes(ch.number),
    })),
  };

  return {
    updated: { ...trackProgress, [trackKey]: updatedTrack },
    updatedTrack,
    passed,
    passScore,
    trackCompletedNow,
  };
}

module.exports = {
  buildRoadmap,
  generateTrackChapters,
  applyChapterProgress,
  normalizeLevel,
  LEVEL_CONFIG,
  TRACK_ORDER,
  DAY_NAMES,
};
