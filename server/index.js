require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');

const User = require('./models/User');
const PracticeSession = require('./models/PracticeSession');
const { requireAuth, JWT_SECRET } = require('./middleware/auth');
const { runWithCreditGuard, getUsageSummary, HARD_LIMIT, USE_MOCK } = require('./services/aiService');
const {
  detectHedging,
  analyzeSpeechMetrics,
  computeConfidenceScore,
  computeWritingScore,
  scoreToLevel,
  getISTDateKey,
  getISTDayOfWeek,
} = require('./services/scoringService');
const {
  buildRoadmap,
  generateTrackChapters,
  applyChapterProgress,
  normalizeLevel,
  LEVEL_CONFIG,
} = require('./services/roadmapService');
const {
  TRACK_METADATA,
  INTERVIEW_QUESTION_BANK,
  PRESENTATION_SLIDES,
  GD_TOPICS,
  COMMUNITY_GD_SLOTS,
  WORKPLACE_SCENARIOS,
  EVERYDAY_PERSONAS,
  WRITING_SCENARIOS,
} = require('./services/trackContent');

const app = express();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
});

// In-memory community GD slot RSVPs (clean lobby state)
const joinedSlotUsers = new Map();

app.use(cors());
app.use(express.json({ limit: '2mb' }));

function serializeUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    bio: user.bio || '',
    role: user.role || 'College Student',
    avatarUrl: user.avatarUrl || '',
    profile: user.profile || null,
    roadmap: user.roadmap || null,
    trackProgress: user.trackProgress || {},
    stats: user.stats || {
      currentStreak: 0,
      maxStreak: 0,
      totalActiveDays: 0,
      lastActiveDate: '',
      totalPoints: 0,
    },
  };
}

function getTodayKey() {
  return getISTDateKey(new Date());
}

async function updateUserStreakAndStats(userId, earnedScore = 0) {
  const user = await User.findById(userId);
  if (!user) return null;

  const todayKey = getTodayKey();
  const stats = user.stats
    ? {
        currentStreak: user.stats.currentStreak || 0,
        maxStreak: user.stats.maxStreak || 0,
        totalActiveDays: user.stats.totalActiveDays || 0,
        lastActiveDate: user.stats.lastActiveDate || '',
        totalPoints: user.stats.totalPoints || 0,
      }
    : {
        currentStreak: 0,
        maxStreak: 0,
        totalActiveDays: 0,
        lastActiveDate: '',
        totalPoints: 0,
      };

  if (stats.lastActiveDate !== todayKey) {
    const todayMs = new Date(`${todayKey}T00:00:00+05:30`).getTime();
    const lastMs = stats.lastActiveDate
      ? new Date(`${stats.lastActiveDate}T00:00:00+05:30`).getTime()
      : 0;
    const diffDays = lastMs ? Math.round((todayMs - lastMs) / 86400000) : 0;

    if (diffDays === 1) {
      stats.currentStreak += 1;
    } else {
      stats.currentStreak = 1;
    }

    stats.totalActiveDays += 1;
    stats.lastActiveDate = todayKey;
    if (stats.currentStreak > stats.maxStreak) {
      stats.maxStreak = stats.currentStreak;
    }
  }

  stats.totalPoints += Math.max(10, Math.round(earnedScore));
  user.stats = stats;
  user.markModified('stats');
  await user.save();
  return stats;
}

async function saveTrackAttempt({ userId, trackKey, chapterNumber = 1, score = 0, level = 'L1' }) {
  const user = await User.findById(userId);
  if (!user) return { passed: false, trackCompletedNow: false, trackProgress: {} };

  const effectiveLevel = normalizeLevel(level || user.profile?.level || 'L1');
  const outcome = applyChapterProgress({
    trackProgress: user.trackProgress || {},
    trackKey,
    chapterNumber,
    score,
    level: effectiveLevel,
  });

  user.trackProgress = outcome.updated;
  user.markModified('trackProgress');
  await user.save();

  return {
    passed: outcome.passed,
    passScore: outcome.passScore,
    trackCompletedNow: outcome.trackCompletedNow,
    updatedTrack: outcome.updatedTrack,
    trackProgress: outcome.updated,
  };
}

// Sarvam AI LLM helper (credit-guarded by caller)
async function callSarvamLLM(systemPrompt, userPrompt) {
  const apiKey = process.env.SARVAM_API_KEY;
  if (!apiKey) {
    throw new Error('SARVAM_API_KEY is missing in server/.env');
  }

  const response = await fetch('https://api.sarvam.ai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'api-subscription-key': apiKey,
    },
    body: JSON.stringify({
      model: 'sarvam-105b',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature: 0.4,
      response_format: { type: 'json_object' },
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Sarvam API error (${response.status}): ${errText}`);
  }

  const data = await response.json();
  const content = data?.choices?.[0]?.message?.content || '{}';
  return JSON.parse(content);
}

// ========================
// PUBLIC ROUTES
// ========================
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    mockMode: USE_MOCK,
    hardCreditLimit: HARD_LIMIT,
    istDate: getTodayKey(),
  });
});

app.get('/api/content/catalog', requireAuth, async (req, res) => {
  res.json({
    tracks: TRACK_METADATA,
    levelConfig: LEVEL_CONFIG,
    interviewQuestions: INTERVIEW_QUESTION_BANK,
    presentationSlides: PRESENTATION_SLIDES,
    gdTopics: GD_TOPICS,
    workplaceScenarios: WORKPLACE_SCENARIOS,
    everydayPersonas: EVERYDAY_PERSONAS,
    writingScenarios: WRITING_SCENARIOS,
  });
});

// ========================
// AUTH ROUTES
// ========================
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name = '', email = '', password = '' } = req.body;
    if (!name.trim() || !email.trim() || password.length < 6) {
      return res.status(400).json({ error: 'Enter name, valid email, and password (6+ chars).' });
    }

    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      passwordHash,
    });

    const token = jwt.sign(
      { userId: user._id, email: user.email, name: user.name },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({ token, user: serializeUser(user) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email = '', password = '' } = req.body;
    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) return res.status(401).json({ error: 'Invalid email or password.' });

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ error: 'Invalid email or password.' });

    const token = jwt.sign(
      { userId: user._id, email: user.email, name: user.name },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({ token, user: serializeUser(user) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/auth/me', requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('-passwordHash');
    if (!user) return res.status(404).json({ error: 'User not found.' });
    res.json({ user: serializeUser(user) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/auth/profile', requireAuth, async (req, res) => {
  try {
    const { name, bio = '', role = 'College Student', avatarUrl = '' } = req.body;
    const updates = {
      bio: bio.trim().slice(0, 200),
      role: role.trim(),
      avatarUrl: avatarUrl.trim(),
    };
    if (name && name.trim()) updates.name = name.trim();

    const user = await User.findByIdAndUpdate(req.user.userId, updates, { new: true }).select(
      '-passwordHash'
    );
    if (!user) return res.status(404).json({ error: 'User not found.' });

    res.json({ user: serializeUser(user) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ========================
// USAGE & ROADMAP
// ========================
app.get('/api/usage', requireAuth, (req, res) => {
  res.json(getUsageSummary());
});

app.post('/api/roadmap/generate', requireAuth, async (req, res) => {
  try {
    const {
      level = 'L1',
      goals = ['interview'],
      deadlines = req.body.deadlinesMonths || {},
      dailyMins = 20,
      language = 'hinglish',
    } = req.body;

    const existingUser = await User.findById(req.user.userId);
    const roadmapData = buildRoadmap({ level, goals, deadlines, dailyMins });
    const generatedTracks = generateTrackChapters(
      roadmapData.activeGoals,
      roadmapData.level,
      existingUser?.trackProgress || {}
    );

    const profileObj = {
      level: roadmapData.level,
      goals: roadmapData.activeGoals,
      deadlines,
      dailyMins: roadmapData.dailyMins,
      language,
    };

    const roadmapObj = {
      distribution: roadmapData.distribution,
      sessionsPerWeek: roadmapData.sessionsPerWeek,
      minutesPerTrack: roadmapData.minutesPerTrack,
      weeklySchedule: roadmapData.weeklySchedule,
      weeklyBudget: roadmapData.weeklyBudget,
      todaysTask: roadmapData.todaysTask,
      totalWeeksEstimate: roadmapData.totalWeeksEstimate,
      levelConfig: roadmapData.levelConfig,
      activeGoals: roadmapData.activeGoals,
    };

    const updated = await User.findByIdAndUpdate(
      req.user.userId,
      {
        profile: profileObj,
        roadmap: roadmapObj,
        trackProgress: generatedTracks,
      },
      { new: true }
    ).select('-passwordHash');

    res.json({
      ...roadmapData,
      tracks: generatedTracks,
      user: updated ? serializeUser(updated) : null,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Upgrade user to next level (L1 -> L2 -> L3) while keeping history
app.post('/api/roadmap/next-level', requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) return res.status(404).json({ error: 'User not found.' });

    const currentLevel = normalizeLevel(user.profile?.level || 'L1');
    const nextLevel = currentLevel === 'L1' ? 'L2' : 'L3';
    const goals = user.profile?.goals || ['interview'];
    const deadlines = user.profile?.deadlines || {};
    const dailyMins = user.profile?.dailyMins || 20;

    const roadmapData = buildRoadmap({ level: nextLevel, goals, deadlines, dailyMins });
    const freshTracks = generateTrackChapters(roadmapData.activeGoals, nextLevel, {});

    user.profile = { ...user.profile, level: nextLevel };
    user.roadmap = {
      distribution: roadmapData.distribution,
      sessionsPerWeek: roadmapData.sessionsPerWeek,
      minutesPerTrack: roadmapData.minutesPerTrack,
      weeklySchedule: roadmapData.weeklySchedule,
      weeklyBudget: roadmapData.weeklyBudget,
      todaysTask: roadmapData.todaysTask,
      totalWeeksEstimate: roadmapData.totalWeeksEstimate,
      levelConfig: roadmapData.levelConfig,
      activeGoals: roadmapData.activeGoals,
    };
    user.trackProgress = freshTracks;
    user.markModified('profile');
    user.markModified('roadmap');
    user.markModified('trackProgress');
    await user.save();

    res.json({ user: serializeUser(user), nextLevel });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ========================
// DASHBOARD (IST-ALIGNED + STRICT SELECTED TRACKS)
// ========================
app.get('/api/dashboard', requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('-passwordHash').lean();
    if (!user) return res.status(404).json({ error: 'User not found.' });

    const sessions = await PracticeSession.find({ userId: req.user.userId })
      .sort({ createdAt: -1 })
      .lean();

    const countsByDate = {};
    let totalFillers = 0;
    let scoreSum = 0;
    let scoreCount = 0;

    for (const s of sessions) {
      const dk = s.dateKey || getTodayKey();
      countsByDate[dk] = (countsByDate[dk] || 0) + 1;
      totalFillers += s.totalFillers || 0;
      if (s.overallScore > 0) {
        scoreSum += s.overallScore;
        scoreCount += 1;
      }
    }

    const activeDates = Object.keys(countsByDate).sort();
    const totalActiveDays = activeDates.length;

    let maxStreak = user.stats?.maxStreak || 0;
    let running = 0;
    let prevTime = null;
    for (const dk of activeDates) {
      const t = new Date(`${dk}T00:00:00+05:30`).getTime();
      if (prevTime !== null && t - prevTime === 86400000) {
        running += 1;
      } else {
        running = 1;
      }
      if (running > maxStreak) maxStreak = running;
      prevTime = t;
    }

    let currentStreak = 0;
    const todayKey = getTodayKey();
    const todayMs = new Date(`${todayKey}T00:00:00+05:30`).getTime();
    for (let i = 0; i < 365; i++) {
      const dKey = getISTDateKey(new Date(todayMs - i * 86400000));
      if (countsByDate[dKey]) {
        currentStreak += 1;
      } else if (i === 0) {
        continue;
      } else {
        break;
      }
    }

    // Recompute live Today's Task from weeklySchedule using IST day of week
    const schedule = user.roadmap?.weeklySchedule || [];
    const todayIdx = getISTDayOfWeek();
    const todaysTask = schedule[todayIdx] || schedule[0] || null;

    const avgConfidence = scoreCount > 0 ? Math.round(scoreSum / scoreCount) : 0;
    const latestLevel = sessions[0]?.englishLevel || (avgConfidence > 0 ? scoreToLevel(avgConfidence) : 'B1');

    // Compute per-track starting vs latest confidence score
    const trackScoreSummary = {};
    const goals = user.profile?.goals || Object.keys(user.trackProgress || {});
    for (const tk of goals) {
      const trackSessions = sessions.filter((s) => s.trackKey === tk || (tk === 'interview' && s.type === 'hr_interview'));
      const firstSession = trackSessions[trackSessions.length - 1];
      const latestSession = trackSessions[0];
      trackScoreSummary[tk] = {
        startingScore: firstSession?.overallScore ?? user.trackProgress?.[tk]?.firstScore ?? 0,
        finalScore: latestSession?.overallScore ?? user.trackProgress?.[tk]?.bestScore ?? 0,
        sessionCount: trackSessions.length || user.trackProgress?.[tk]?.totalSessions || 0,
      };
    }

    res.json({
      todayKey,
      totalSessions: sessions.length,
      totalActiveDays: Math.max(totalActiveDays, user.stats?.totalActiveDays || 0),
      currentStreak: Math.max(currentStreak, user.stats?.currentStreak || 0),
      maxStreak: Math.max(maxStreak, user.stats?.maxStreak || 0),
      totalPoints: user.stats?.totalPoints || 0,
      avgConfidence,
      totalFillers,
      latestLevel,
      heatmap: countsByDate,
      recentSessions: sessions.slice(0, 8),
      todaysTask,
      trackProgress: user.trackProgress || {},
      trackScoreSummary,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ========================
// SARVAM TTS (BULBUL V4 FLASH)
// ========================
app.post('/api/interview/tts', requireAuth, async (req, res) => {
  try {
    const { text = '', speaker = 'simran_en_customer', pace = 1.0 } = req.body;
    if (!text.trim()) return res.status(400).json({ error: 'Text is required.' });

    const result = await runWithCreditGuard({
      service: 'tts',
      feature: 'bulbul_tts',
      estimatedCredits: 1,
      mockFn: async () => ({ audioBase64: null, mock: true }),
      liveFn: async () => {
        const apiKey = process.env.SARVAM_API_KEY;
        const response = await fetch('https://api.sarvam.ai/text-to-speech', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'api-subscription-key': apiKey,
          },
          body: JSON.stringify({
            text: text.slice(0, 500),
            language_code: 'en-IN',
            model: 'bulbul:v4-flash',
            speaker,
            pace,
          }),
        });
        if (!response.ok) {
          const errText = await response.text();
          throw new Error(`Bulbul TTS error (${response.status}): ${errText}`);
        }
        const data = await response.json();
        return { audioBase64: data.audios?.[0] || null, mock: false };
      },
    });

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ========================
// SARVAM STT (SAARAS V4 VERBATIM)
// ========================
app.post('/api/interview/transcribe', requireAuth, upload.single('audio'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No audio file uploaded.' });

    const result = await runWithCreditGuard({
      service: 'stt',
      feature: 'saaras_stt',
      estimatedCredits: 1,
      mockFn: async () => ({
        transcript:
          'Um, actually I worked on a web app project for college students, and basically I led the frontend and improved load speed by 40 percent.',
      }),
      liveFn: async () => {
        const apiKey = process.env.SARVAM_API_KEY;
        const form = new FormData();
        const blob = new Blob([req.file.buffer], { type: req.file.mimetype || 'audio/webm' });
        form.append('file', blob, 'answer.webm');
        form.append('model', 'saaras:v4');
        form.append('mode', 'verbatim');

        const response = await fetch('https://api.sarvam.ai/speech-to-text', {
          method: 'POST',
          headers: { 'api-subscription-key': apiKey },
          body: form,
        });
        if (!response.ok) {
          const errText = await response.text();
          throw new Error(`Saaras STT error (${response.status}): ${errText}`);
        }
        const data = await response.json();
        return { transcript: data.transcript || '' };
      },
    });

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ========================
// INTERVIEW L3 DYNAMIC FOLLOW-UP
// ========================
app.post('/api/interview/followup', requireAuth, async (req, res) => {
  try {
    const { question = '', answer = '' } = req.body;
    const result = await runWithCreditGuard({
      service: 'llm',
      feature: 'interview_l3_followup',
      estimatedCredits: 1,
      mockFn: async () => ({
        followUp:
          'That sounds interesting—what was the single hardest trade-off you had to make there, and how did you measure whether it actually worked?',
      }),
      liveFn: async () => {
        const parsed = await callSarvamLLM(
          'You are a sharp, encouraging senior interviewer. Ask ONE concise follow-up question probing impact, metrics, or trade-offs based on the candidate answer. Return JSON: { "followUp": "question" }',
          `Original Question: ${question}\nCandidate Answer: "${answer}"`
        );
        return {
          followUp:
            parsed.followUp ||
            'How did you measure the real outcome of that decision after shipping?',
        };
      },
    });
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ========================
// COMPLETE INTERVIEW (L1 single Q, L2 HR round, L3 + dynamic follow-up)
// ========================
app.post('/api/interview/finish', requireAuth, async (req, res) => {
  try {
    const { answers = [], chapterNumber = 1, chapterTitle = 'HR Interview Round', level = 'L2' } = req.body;
    if (!Array.isArray(answers) || answers.length === 0) {
      return res.status(400).json({ error: 'No interview answers submitted.' });
    }

    const enriched = answers.map((a) => {
      const text = (a.transcript || '').trim();
      const dur = Math.max(1, Number(a.durationSeconds || 1));
      const metrics = analyzeSpeechMetrics(text, dur);
      return {
        question: a.question,
        userTranscript: text,
        durationSeconds: dur,
        metrics,
        wpm: metrics.wpm,
        fillerCount: metrics.fillerCount,
        fillersFound: metrics.fillersFound,
      };
    });

    const evalResult = await runWithCreditGuard({
      service: 'llm',
      feature: 'hr_interview_final_eval',
      estimatedCredits: Number(process.env.EST_COST_LLM || 1),
      mockFn: async () => ({
        summaryTip:
          'Great momentum! Try pausing silently for 1 second instead of reaching for fillers—silence sounds executive.',
        evaluations: enriched.map((e) => ({
          clarityScore: e.metrics.wordCount >= 18 ? 25 : e.metrics.wordCount >= 10 ? 21 : 16,
          grammarScore: Math.max(17, 27 - e.metrics.fillerCount * 2),
          refinedAnswer:
            e.userTranscript
              .replace(
                /\b(um+|uh+|er+|ah+|like|basically|actually|you know|sort of|kind of|i mean|literally)\b,?\s*/gi,
                ''
              )
              .replace(/\s{2,}/g, ' ')
              .trim() || e.userTranscript,
          oneActionTip:
            e.metrics.fillerCount > 0
              ? `Trim fillers (${e.metrics.fillersFound.slice(0, 2).join(', ')}) by pausing quietly between points.`
              : 'Strong clarity! End with one concrete metric or outcome.',
        })),
      }),
      liveFn: async () => {
        const systemPrompt = `You are Bejhijhak, a senior HR interview coach for Indian students and young professionals.
Evaluate all answers from this interview. Keep the user's OWN meaning and voice.
Score clarityScore (0-30: structure & directness) and grammarScore (0-30: sentence flow, word choice, minimal hedging).
Return ONLY valid JSON:
{
  "summaryTip": "one concise overall tip",
  "evaluations": [
    {
      "clarityScore": number (0-30),
      "grammarScore": number (0-30),
      "refinedAnswer": "crisp, filler-free confident answer keeping their voice",
      "oneActionTip": "one concise actionable tip"
    }
  ]
}`;
        const userPrompt = enriched
          .map(
            (e, i) =>
              `Q${i + 1}: ${e.question}\nUser Answer: "${e.userTranscript}"\nMetrics: ${e.wpm} WPM, ${e.fillerCount} fillers (${e.fillersFound.join(', ') || 'none'})`
          )
          .join('\n\n');
        return await callSarvamLLM(systemPrompt, userPrompt);
      },
    });

    const finalQuestions = enriched.map((e, i) => {
      const llmEval = evalResult.evaluations?.[i] || {};
      const scored = computeConfidenceScore({
        metrics: e.metrics,
        clarityScore: llmEval.clarityScore ?? 22,
        grammarScore: llmEval.grammarScore ?? 22,
      });

      return {
        question: e.question,
        userTranscript: e.userTranscript,
        durationSeconds: e.durationSeconds,
        wpm: e.wpm,
        fillerCount: e.fillerCount,
        fillersFound: e.fillersFound,
        confidenceScore: scored.confidenceScore,
        englishLevel: scored.englishLevel,
        breakdown: scored.breakdown,
        refinedAnswer: llmEval.refinedAnswer ?? e.userTranscript,
        tip: llmEval.oneActionTip || llmEval.tip || 'Pause silently instead of using fillers.',
      };
    });

    const overallScore = Math.round(
      finalQuestions.reduce((sum, q) => sum + q.confidenceScore, 0) / finalQuestions.length
    );
    const englishLevel = scoreToLevel(overallScore);
    const totalFillers = finalQuestions.reduce((sum, q) => sum + q.fillerCount, 0);
    const totalDuration = finalQuestions.reduce((sum, q) => sum + q.durationSeconds, 0);
    const avgWpm = Math.round(
      finalQuestions.reduce((sum, q) => sum + q.wpm, 0) / finalQuestions.length
    );

    const progressOutcome = await saveTrackAttempt({
      userId: req.user.userId,
      trackKey: 'interview',
      chapterNumber,
      score: overallScore,
      level,
    }).catch(() => ({ passed: overallScore >= 55, trackCompletedNow: false, trackProgress: {} }));

    await PracticeSession.create({
      userId: req.user.userId,
      type: 'interview',
      trackKey: 'interview',
      chapterNumber,
      chapterTitle,
      level: normalizeLevel(level),
      dateKey: getTodayKey(),
      overallScore,
      totalFillers,
      avgWpm,
      englishLevel,
      durationSeconds: totalDuration,
      passed: progressOutcome.passed,
      questions: finalQuestions,
    }).catch(() => {});

    const updatedStats = await updateUserStreakAndStats(req.user.userId, overallScore).catch(() => null);

    res.json({
      overallScore,
      englishLevel,
      totalFillers,
      avgWpm,
      summaryTip: evalResult.summaryTip || 'Solid round! Review your refined answers below.',
      questions: finalQuestions,
      stats: updatedStats,
      ...progressOutcome,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ========================
// UNIFIED SPEAKING PRACTICE (Presentation, Workplace, Everyday, General Speaking)
// ========================
app.post('/api/practice/speaking', requireAuth, async (req, res) => {
  try {
    const {
      transcript = '',
      durationSeconds = 0,
      scenario = 'Speaking Practice',
      trackKey = 'presentation',
      chapterNumber = 1,
      chapterTitle = '',
      level = 'L1',
      persona = '',
    } = req.body;

    if (!transcript.trim()) {
      return res.status(400).json({ error: 'No speech transcript received.' });
    }

    const metrics = analyzeSpeechMetrics(transcript, Math.max(1, durationSeconds || 15));

    const llmEval = await runWithCreditGuard({
      service: 'llm',
      feature: `${trackKey}_speaking_coach`,
      estimatedCredits: Number(process.env.EST_COST_LLM || 1),
      mockFn: async () => {
        const personaReply =
          trackKey === 'everyday'
            ? (EVERYDAY_PERSONAS.find((p) => p.id === persona)?.replies?.[
                Math.floor(Math.random() * 3)
              ] || 'That sounded really natural! Tell me a little more about it.')
            : null;
        return {
          clarityScore: metrics.wordCount >= 20 ? 25 : metrics.wordCount >= 12 ? 21 : 17,
          grammarScore: Math.max(16, 26 - metrics.fillerCount * 2 - metrics.hedgingTriggers.length),
          refinedAnswer: transcript
            .replace(
              /\b(um+|uh+|er+|ah+|like|basically|actually|you know|sort of|kind of|i mean|literally)\b,?\s*/gi,
              ''
            )
            .replace(/sorry to bother( you)?,?\s*/gi, '')
            .replace(/just wanted to\s*/gi, 'I want to ')
            .replace(/\s{2,}/g, ' ')
            .trim(),
          oneActionTip:
            metrics.fillerCount > 1
              ? `Try pausing silently for 1 second instead of saying fillers (${metrics.fillerCount} spotted).`
              : metrics.wpm > 165
              ? 'You are speaking a bit fast—slow down slightly on your key takeaway.'
              : metrics.wpm < 95 && metrics.wpm > 0
              ? 'Nice calmness! Pick up the energy slightly on your opening line.'
              : 'Clear and structured! Close with one strong takeaway sentence.',
          personaReply,
        };
      },
      liveFn: async () => {
        const extraRole =
          trackKey === 'everyday'
            ? `Also include "personaReply": a warm, natural reply as the ${persona || 'friend'} persona continuing the conversation.`
            : '';
        const systemPrompt = `You are Bejhijhak, an encouraging English confidence coach for Indian students and young professionals.
Evaluate the spoken transcript keeping the user's own voice.
${extraRole}
Return ONLY valid JSON:
{
  "clarityScore": number (0-30),
  "grammarScore": number (0-30),
  "refinedAnswer": "crisp, filler-free confident rewrite keeping user voice",
  "oneActionTip": "one concise actionable tip",
  "personaReply": "optional follow-up reply"
}`;
        const userPrompt = `Track: ${trackKey} | Scenario: ${scenario}\nTranscript: "${transcript}"\nMetrics: ${metrics.wordCount} words, ${metrics.wpm} WPM, ${metrics.fillerCount} fillers (${metrics.fillersFound.join(', ') || 'none'}).`;
        return await callSarvamLLM(systemPrompt, userPrompt);
      },
    });

    const scored = computeConfidenceScore({
      metrics,
      clarityScore: llmEval.clarityScore ?? 22,
      grammarScore: llmEval.grammarScore ?? 22,
    });

    const progressOutcome = await saveTrackAttempt({
      userId: req.user.userId,
      trackKey,
      chapterNumber,
      score: scored.confidenceScore,
      level,
    }).catch(() => ({ passed: scored.confidenceScore >= 55, trackCompletedNow: false, trackProgress: {} }));

    await PracticeSession.create({
      userId: req.user.userId,
      type: TRACK_METADATA[trackKey] ? trackKey : 'speaking',
      trackKey,
      chapterNumber,
      chapterTitle: chapterTitle || scenario,
      level: normalizeLevel(level),
      dateKey: getTodayKey(),
      overallScore: scored.confidenceScore,
      totalFillers: metrics.fillerCount,
      avgWpm: metrics.wpm,
      durationSeconds: Math.max(1, durationSeconds || 15),
      englishLevel: scored.englishLevel,
      passed: progressOutcome.passed,
    }).catch(() => {});

    const updatedStats = await updateUserStreakAndStats(
      req.user.userId,
      scored.confidenceScore
    ).catch(() => null);

    res.json({
      confidenceScore: scored.confidenceScore,
      englishLevel: scored.englishLevel,
      breakdown: scored.breakdown,
      metrics: {
        words: metrics.wordCount,
        durationSeconds: Math.max(1, durationSeconds || 15),
        wpm: metrics.wpm,
        fillerCount: metrics.fillerCount,
        fillersFound: metrics.fillersFound,
        hedgingTriggers: metrics.hedgingTriggers,
      },
      upgradedVersion: llmEval.refinedAnswer || transcript,
      oneActionTip: llmEval.oneActionTip || 'Pause silently instead of using filler words.',
      personaReply: llmEval.personaReply || null,
      scenario,
      stats: updatedStats,
      ...progressOutcome,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ========================
// GROUP DISCUSSION (GD) — AI PEER DEBATE + COMMUNITY LOBBY
// ========================
app.post('/api/gd/respond', requireAuth, async (req, res) => {
  try {
    const {
      topicId = 'ai-jobs',
      userTurn = '',
      durationSeconds = 20,
      turnNumber = 1,
      chapterNumber = 1,
      chapterTitle = 'Group Discussion Round',
      level = 'L1',
      finalize = false,
    } = req.body;

    if (!userTurn.trim()) {
      return res.status(400).json({ error: 'Please share your point first.' });
    }

    const topic = GD_TOPICS.find((t) => t.id === topicId) || GD_TOPICS[0];
    const metrics = analyzeSpeechMetrics(userTurn, Math.max(1, durationSeconds || 20));

    const llmEval = await runWithCreditGuard({
      service: 'llm',
      feature: 'gd_ai_peers',
      estimatedCredits: 1,
      mockFn: async () => ({
        agreePeer: {
          name: topic.peers.agree.name,
          text:
            turnNumber === 1
              ? topic.peers.agree.line
              : 'Building on what you just said, that practical balance really helps teams make better decisions.',
        },
        challengePeer: {
          name: topic.peers.challenge.name,
          text:
            turnNumber === 1
              ? topic.peers.challenge.line
              : 'I appreciate that view, though what happens when smaller companies do not have the same resources to adapt quickly?',
        },
        clarityScore: metrics.wordCount >= 18 ? 25 : 20,
        grammarScore: Math.max(17, 26 - metrics.fillerCount * 2),
        refinedAnswer: userTurn
          .replace(/\b(um+|uh+|like|basically|actually|you know)\b,?\s*/gi, '')
          .replace(/\s{2,}/g, ' ')
          .trim(),
        oneActionTip:
          metrics.fillerCount > 0
            ? 'Start your GD entry with "I agree with the core idea, and here is another angle..."'
            : 'Great floor presence! Summarize both sides before closing.',
      }),
      liveFn: async () => {
        const systemPrompt = `You are Bejhijhak running an Indian Group Discussion (GD). Play 2 peers:
1. "agreePeer": politely agrees and adds one insight.
2. "challengePeer": respectfully challenges with a counter-point.
Also evaluate the user's English turn (clarityScore 0-30, grammarScore 0-30, refinedAnswer, oneActionTip).
Return ONLY valid JSON:
{
  "agreePeer": { "name": "Ananya", "text": "..." },
  "challengePeer": { "name": "Rohan", "text": "..." },
  "clarityScore": number,
  "grammarScore": number,
  "refinedAnswer": "...",
  "oneActionTip": "..."
}`;
        return await callSarvamLLM(
          systemPrompt,
          `GD Topic: ${topic.title}\nUser Turn #${turnNumber}: "${userTurn}"`
        );
      },
    });

    const scored = computeConfidenceScore({
      metrics,
      clarityScore: llmEval.clarityScore ?? 22,
      grammarScore: llmEval.grammarScore ?? 22,
    });

    let progressOutcome = null;
    let updatedStats = null;
    if (finalize) {
      progressOutcome = await saveTrackAttempt({
        userId: req.user.userId,
        trackKey: 'gd',
        chapterNumber,
        score: scored.confidenceScore,
        level,
      }).catch(() => ({ passed: scored.confidenceScore >= 55, trackCompletedNow: false, trackProgress: {} }));

      await PracticeSession.create({
        userId: req.user.userId,
        type: 'gd',
        trackKey: 'gd',
        chapterNumber,
        chapterTitle: chapterTitle || topic.title,
        level: normalizeLevel(level),
        dateKey: getTodayKey(),
        overallScore: scored.confidenceScore,
        totalFillers: metrics.fillerCount,
        avgWpm: metrics.wpm,
        durationSeconds: Math.max(1, durationSeconds || 20),
        englishLevel: scored.englishLevel,
        passed: progressOutcome.passed,
      }).catch(() => {});

      updatedStats = await updateUserStreakAndStats(
        req.user.userId,
        scored.confidenceScore
      ).catch(() => null);
    }

    res.json({
      agreePeer: llmEval.agreePeer || { name: topic.peers.agree.name, text: topic.peers.agree.line },
      challengePeer:
        llmEval.challengePeer || { name: topic.peers.challenge.name, text: topic.peers.challenge.line },
      confidenceScore: scored.confidenceScore,
      englishLevel: scored.englishLevel,
      breakdown: scored.breakdown,
      metrics,
      refinedAnswer: llmEval.refinedAnswer || userTurn,
      oneActionTip: llmEval.oneActionTip || 'Acknowledge a peer before adding your own angle.',
      stats: updatedStats,
      ...(progressOutcome || {}),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/gd/slots', requireAuth, (req, res) => {
  const userId = String(req.user.userId);
  const slots = COMMUNITY_GD_SLOTS.map((slot) => {
    const joinedSet = joinedSlotUsers.get(slot.id) || new Set();
    return {
      ...slot,
      joined: joinedSet.has(userId),
      spots: Math.min(slot.maxSpots, slot.spots + joinedSet.size),
    };
  });
  res.json({ slots });
});

app.post('/api/gd/slots/:id/toggle', requireAuth, (req, res) => {
  const slotId = req.params.id;
  const userId = String(req.user.userId);
  const exists = COMMUNITY_GD_SLOTS.some((s) => s.id === slotId);
  if (!exists) return res.status(404).json({ error: 'Slot not found.' });

  const joinedSet = joinedSlotUsers.get(slotId) || new Set();
  if (joinedSet.has(userId)) {
    joinedSet.delete(userId);
  } else {
    joinedSet.add(userId);
  }
  joinedSlotUsers.set(slotId, joinedSet);

  const slots = COMMUNITY_GD_SLOTS.map((slot) => {
    const set = joinedSlotUsers.get(slot.id) || new Set();
    return {
      ...slot,
      joined: set.has(userId),
      spots: Math.min(slot.maxSpots, slot.spots + set.size),
    };
  });
  res.json({ slots });
});

// ========================
// PROFESSIONAL WRITING (UNAIDED DRAFTS + HEDGING DETECTOR)
// ========================
app.post('/api/practice/writing', requireAuth, async (req, res) => {
  try {
    const {
      draft = '',
      scenario = 'Professional Email Update',
      chapterNumber = 1,
      chapterTitle = '',
      level = 'L1',
      trackKey = 'writing',
    } = req.body;

    if (!draft.trim()) {
      return res.status(400).json({ error: 'Please write your draft first.' });
    }

    const hedgingFound = detectHedging(draft);
    const wordCount = draft.trim().split(/\s+/).filter(Boolean).length;

    const llmEval = await runWithCreditGuard({
      service: 'llm',
      feature: 'unaided_writing_coach',
      estimatedCredits: Number(process.env.EST_COST_LLM || 1),
      mockFn: async () => ({
        clarityScore: wordCount >= 16 ? 25 : 20,
        grammarScore: Math.max(16, 27 - hedgingFound.length * 2),
        upgradedVersion: draft
          .replace(/sorry to bother( you)?( again)?,?\s*/gi, '')
          .replace(/sorry again for the delay,?\s*/gi, 'Quick update on the timeline: ')
          .replace(/just wanted to (ask|check|share)\s*/gi, 'I am writing to $1 ')
          .replace(/just checking( in)?,?\s*/gi, 'Following up: ')
          .replace(/if possible\s*/gi, '')
          .replace(/maybe we can\s*/gi, 'I recommend we ')
          .replace(/i might be wrong,?\s*/gi, '')
          .replace(/kindly\s*/gi, 'please ')
          .replace(/\b(actually|basically)\b,?\s*/gi, '')
          .replace(/\s{2,}/g, ' ')
          .trim(),
        oneActionTip:
          hedgingFound.length > 0
            ? `Remove "${hedgingFound[0]}" — lead directly with your point without apologizing for taking space.`
            : 'Crisp and confident! Add one clear deadline or next step at the end.',
      }),
      liveFn: async () => {
        const systemPrompt = `You are Bejhijhak, an encouraging English confidence coach for Indian students and young professionals.
Coach the user's OWN draft without replacing their voice.
Return ONLY valid JSON:
{
  "clarityScore": number (0 to 30),
  "grammarScore": number (0 to 30),
  "hedgingTriggers": array of weak/apologetic phrases found in the draft,
  "upgradedVersion": "a sharper, confident rewrite keeping the user's meaning",
  "oneActionTip": "one concise, practical tip for their next retry"
}`;
        const userPrompt = `Scenario: ${scenario}\nUser's draft:\n"${draft}"`;
        return await callSarvamLLM(systemPrompt, userPrompt);
      },
    });

    const combinedHedging = [
      ...new Set([
        ...hedgingFound,
        ...(Array.isArray(llmEval.hedgingTriggers) ? llmEval.hedgingTriggers : []),
      ]),
    ];

    const scored = computeWritingScore({
      text: draft,
      hedgingTriggers: combinedHedging,
      clarityScore: llmEval.clarityScore ?? 23,
      grammarScore: llmEval.grammarScore ?? 23,
    });

    const progressOutcome = await saveTrackAttempt({
      userId: req.user.userId,
      trackKey,
      chapterNumber,
      score: scored.confidenceScore,
      level,
    }).catch(() => ({ passed: scored.confidenceScore >= 55, trackCompletedNow: false, trackProgress: {} }));

    await PracticeSession.create({
      userId: req.user.userId,
      type: 'writing',
      trackKey,
      chapterNumber,
      chapterTitle: chapterTitle || scenario,
      level: normalizeLevel(level),
      dateKey: getTodayKey(),
      overallScore: scored.confidenceScore,
      totalFillers: combinedHedging.length,
      englishLevel: scored.englishLevel,
      passed: progressOutcome.passed,
    }).catch(() => {});

    const updatedStats = await updateUserStreakAndStats(
      req.user.userId,
      scored.confidenceScore
    ).catch(() => null);

    res.json({
      confidenceScore: scored.confidenceScore,
      englishLevel: scored.englishLevel,
      breakdown: scored.breakdown,
      hedgingTriggers: combinedHedging,
      upgradedVersion: llmEval.upgradedVersion || draft,
      oneActionTip: llmEval.oneActionTip || 'Lead directly with your main point.',
      scenario,
      wordCount,
      stats: updatedStats,
      ...progressOutcome,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ========================
// START SERVER
// ========================
const PORT = process.env.PORT || 5000;
mongoose
  .connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/bejhijhak')
  .then(() => {
    console.log('MongoDB connected');
    app.listen(PORT, () =>
      console.log(`Bejhijhak server running on http://localhost:${PORT} (mockMode=${USE_MOCK})`)
    );
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err.message);
    app.listen(PORT, () =>
      console.log(`Server running WITHOUT MongoDB on http://localhost:${PORT}`)
    );
  });
