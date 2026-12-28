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

const { analyzeSpeechMetrics, computeConfidenceScore } = require('./services/scoringService');

const app = express();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB max
});


function getTodayKey() {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
}

const { buildRoadmap, generateTrackChapters } = require('./services/roadmapService');

async function updateUserStreakAndStats(userId, earnedScore = 0) {
  const user = await User.findById(userId);
  if (!user) return null;

  const todayKey = getTodayKey();
  const stats = user.stats || {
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

app.use(cors());
app.use(express.json());

// Health check (public)
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', mockMode: USE_MOCK, hardCreditLimit: HARD_LIMIT });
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

    res.status(201).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        bio: user.bio,
        role: user.role,
        avatarUrl: user.avatarUrl,
        profile: user.profile,
        roadmap: user.roadmap,
        trackProgress: user.trackProgress || {},
        stats: user.stats || {
          currentStreak: 0,
          maxStreak: 0,
          totalActiveDays: 0,
          lastActiveDate: '',
          totalPoints: 0,
        },
      },
    });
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

    res.json({
      token,
      
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        bio: user.bio,
        role: user.role,
        avatarUrl: user.avatarUrl,
        profile: user.profile,
        roadmap: user.roadmap,
        trackProgress: user.trackProgress || {},
        stats: user.stats || {
          currentStreak: 0,
          maxStreak: 0,
          totalActiveDays: 0,
          lastActiveDate: '',
          totalPoints: 0,
        },
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


app.get('/api/auth/me', requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('-passwordHash');
    if (!user) return res.status(404).json({ error: 'User not found.' });
    res.json({
      
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        bio: user.bio,
        role: user.role,
        avatarUrl: user.avatarUrl,
        profile: user.profile,
        roadmap: user.roadmap,
        trackProgress: user.trackProgress || {},
        stats: user.stats || {
          currentStreak: 0,
          maxStreak: 0,
          totalActiveDays: 0,
          lastActiveDate: '',
          totalPoints: 0,
        },
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update user profile (preserves roadmap & PracticeSession progress)
app.put('/api/auth/profile', requireAuth, async (req, res) => {
  try {
    const { name, bio = '', role = 'College Student', avatarUrl = '' } = req.body;
    const updates = {
      bio: bio.trim().slice(0, 200),
      role: role.trim(),
      avatarUrl: avatarUrl.trim(),
    };
    if (name && name.trim()) updates.name = name.trim();

    const user = await User.findByIdAndUpdate(
      req.user.userId,
      updates,
      { new: true }
    ).select('-passwordHash');

    if (!user) return res.status(404).json({ error: 'User not found.' });

    res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        bio: user.bio,
        role: user.role,
        avatarUrl: user.avatarUrl,
        profile: user.profile,
        roadmap: user.roadmap,
        trackProgress: user.trackProgress || {},
        stats: user.stats || {
          currentStreak: 0,
          maxStreak: 0,
          totalActiveDays: 0,
          lastActiveDate: '',
          totalPoints: 0,
        },
      },
      
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ========================
// PROTECTED APP ROUTES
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
    } = req.body;

    const existingUser = await User.findById(req.user.userId);
    const roadmapData = buildRoadmap({ level, goals, deadlines, dailyMins });
    const generatedTracks = generateTrackChapters(
      roadmapData.activeGoals,
      roadmapData.level,
      existingUser?.trackProgress || {}
    );

    await User.findByIdAndUpdate(req.user.userId, {
      profile: { level, goals: roadmapData.activeGoals, deadlines, dailyMins },
      roadmap: roadmapData.distribution,
      trackProgress: generatedTracks,
    });

    res.json({
      ...roadmapData,
      tracks: generatedTracks,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// Local, zero-credit hedging detector
const HEDGING_WORDS = [
  'sorry to bother',
  'just wanted to',
  'maybe',
  'actually',
  'basically',
  'if possible',
  'kindly',
  'i think maybe',
  'just checking',
];

function detectHedging(text) {
  const lower = text.toLowerCase();
  return HEDGING_WORDS.filter((phrase) => lower.includes(phrase));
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

// Unaided Writing Coaching endpoint
app.post('/api/practice/writing', requireAuth, async (req, res) => {
  try {
    const { draft = '', scenario = 'Manager Update' } = req.body;
    if (!draft.trim()) {
      return res.status(400).json({ error: 'Please write your draft first.' });
    }

    const hedgingFound = detectHedging(draft);
    const wordCount = draft.trim().split(/\s+/).length;

    const result = await runWithCreditGuard({
      service: 'llm',
      feature: 'unaided_writing_coach',
      estimatedCredits: Number(process.env.EST_COST_LLM || 1),
      mockFn: async () => ({
        confidenceScore: Math.max(45, 92 - hedgingFound.length * 10),
        hedgingTriggers: hedgingFound,
        upgradedVersion: draft
          .replace(/sorry to bother( you)?,?\s*/gi, '')
          .replace(/just wanted to\s*/gi, 'I want to ')
          .replace(/maybe we can\s*/gi, 'I recommend we ')
          .replace(/just checking\s*/gi, 'Following up ')
          .trim(),
        oneActionTip:
          hedgingFound.length > 0
            ? `Remove "${hedgingFound[0]}" — state your request directly without apologizing for taking space.`
            : 'Clear and direct! Try adding a specific timeline or next step at the end to sound even more decisive.',
        scenario,
        wordCount,
      }),
      liveFn: async () => {
        const systemPrompt = `You are Bejhijhak, an encouraging English confidence coach for Indian students and young professionals.
Coach the user's OWN draft without replacing their voice.
Return ONLY valid JSON with these exact keys:
{
  "confidenceScore": number (0 to 100),
  "hedgingTriggers": array of weak/apologetic phrases found in the draft,
  "upgradedVersion": "a sharper, confident rewrite keeping the user's meaning",
  "oneActionTip": "one concise, practical tip for their next retry"
}`;
        const userPrompt = `Scenario: ${scenario}\nUser's draft:\n"${draft}"`;
        const parsed = await callSarvamLLM(systemPrompt, userPrompt);

        return {
          confidenceScore: Number(parsed.confidenceScore) || 75,
          hedgingTriggers: Array.isArray(parsed.hedgingTriggers) ? parsed.hedgingTriggers : hedgingFound,
          upgradedVersion: parsed.upgradedVersion || draft,
          oneActionTip: parsed.oneActionTip || 'Lead directly with your main point.',
          scenario,
          wordCount,
        };
      },
    });

    // Log session for heatmap & streaks (non-blocking if DB write fails)
    await PracticeSession.create({
      userId: req.user.userId,
      type: 'writing',
      dateKey: getTodayKey(),
      overallScore: result.confidenceScore || 75,
      totalFillers: hedgingFound.length,
      englishLevel: result.confidenceScore >= 85 ? 'C1' : result.confidenceScore >= 70 ? 'B2' : 'B1',
    }).catch(() => {});

    const updatedStats = await updateUserStreakAndStats(req.user.userId, result.confidenceScore || 75).catch(() => null);
res.json({ ...result, stats: updatedStats });

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Speaking Practice Coaching endpoint
app.post('/api/practice/speaking', requireAuth, async (req, res) => {
  try {
    const {
      transcript = '',
      durationSeconds = 0,
      fillerCount = 0,
      scenario = 'Interview Intro Challenge',
    } = req.body;

    if (!transcript.trim()) {
      return res.status(400).json({ error: 'No speech transcript received.' });
    }

    const words = transcript.trim().split(/\s+/).length;
    const wpm = durationSeconds > 0 ? Math.round((words / durationSeconds) * 60) : 0;

    const result = await runWithCreditGuard({
      service: 'llm',
      feature: 'interview_speaking_coach',
      estimatedCredits: Number(process.env.EST_COST_LLM || 1),
      mockFn: async () => {
        const penalty = fillerCount * 6 + (wpm > 170 ? 8 : 0) + (wpm < 95 && wpm > 0 ? 6 : 0);
        const confidenceScore = Math.max(48, Math.min(96, 92 - penalty));

        return {
          confidenceScore,
          metrics: { words, durationSeconds, wpm, fillerCount },
          upgradedVersion: transcript
            .replace(/\b(um|uh|basically|like|actually|you know)\b,?\s*/gi, '')
            .replace(/\s{2,}/g, ' ')
            .trim(),
          oneActionTip:
            fillerCount > 1
              ? `Try pausing silently for 1 second instead of saying fillers (${fillerCount} detected). Silence sounds confident.`
              : wpm > 170
              ? 'You are speaking a bit fast. Slow down slightly on key numbers and outcomes.'
              : 'Strong pacing! End your answer with one clear result or impact statement.',
          scenario,
        };
      },
      liveFn: async () => {
        const systemPrompt = `You are Bejhijhak, an encouraging interview speaking coach for Indian students and young professionals.
Return ONLY valid JSON with these exact keys:
{
  "confidenceScore": number (0 to 100),
  "upgradedVersion": "a crisp, filler-free version keeping the user's own voice",
  "oneActionTip": "one concise tip focused on pacing, fillers, or impact"
}`;
        const userPrompt = `Scenario: ${scenario}\nTranscript: "${transcript}"\nMetrics: ${words} words, ${durationSeconds}s, ${wpm} WPM, ${fillerCount} filler words detected.`;
        const parsed = await callSarvamLLM(systemPrompt, userPrompt);

        return {
          confidenceScore: Number(parsed.confidenceScore) || 75,
          metrics: { words, durationSeconds, wpm, fillerCount },
          upgradedVersion: parsed.upgradedVersion || transcript,
          oneActionTip: parsed.oneActionTip || 'Pause silently instead of using filler words.',
          scenario,
        };
      },
    });

    await PracticeSession.create({
      userId: req.user.userId,
      type: 'speaking',
      dateKey: getTodayKey(),
      overallScore: result.confidenceScore || 75,
      totalFillers: fillerCount,
      avgWpm: wpm,
      durationSeconds,
      englishLevel: result.confidenceScore >= 85 ? 'C1' : result.confidenceScore >= 70 ? 'B2' : 'B1',
    }).catch(() => {});

    const updatedStats = await updateUserStreakAndStats(req.user.userId, result.confidenceScore || 75).catch(() => null);
    res.json({ ...result, stats: updatedStats });

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ========================
// PROFILE & STREAK DASHBOARD
// ========================
app.get('/api/dashboard', requireAuth, async (req, res) => {
  try {
    const userId = req.user.userId;
    const sessions = await PracticeSession.find({ userId })
      .sort({ createdAt: -1 })
      .lean();

    const countsByDate = {};
    let totalFillers = 0;
    let scoreSum = 0;
    let scoreCount = 0;

    for (const s of sessions) {
      countsByDate[s.dateKey] = (countsByDate[s.dateKey] || 0) + 1;
      totalFillers += s.totalFillers || 0;
      if (s.overallScore > 0) {
        scoreSum += s.overallScore;
        scoreCount += 1;
      }
    }

    const activeDates = Object.keys(countsByDate).sort();
    const totalActiveDays = activeDates.length;

    let maxStreak = 0;
    let running = 0;
    let prevTime = null;
    for (const dk of activeDates) {
      const t = new Date(dk + 'T00:00:00Z').getTime();
      if (prevTime !== null && t - prevTime === 86400000) {
        running += 1;
      } else {
        running = 1;
      }
      if (running > maxStreak) maxStreak = running;
      prevTime = t;
    }

    let currentStreak = 0;
    const today = new Date();
    // today.setUTCHours(0, 0, 0, 0);
    getTodayKey();
    for (let i = 0; i < 365; i++) {
      const d = new Date(today.getTime() - i * 86400000).toISOString().slice(0, 10);
      if (countsByDate[d]) {
        currentStreak += 1;
      } else if (i === 0) {
        continue;
      } else {
        break;
      }
    }

    const avgConfidence = scoreCount > 0 ? Math.round(scoreSum / scoreCount) : 0;
    const latestLevel = sessions[0]?.englishLevel || 'B1';

    res.json({
      totalSessions: sessions.length,
      totalActiveDays,
      currentStreak,
      maxStreak,
      avgConfidence,
      totalFillers,
      latestLevel,
      heatmap: countsByDate,
      recentSessions: sessions.slice(0, 6),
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
    const { text = '' } = req.body;
    if (!text.trim()) return res.status(400).json({ error: 'Text is required.' });

    const result = await runWithCreditGuard({
      service: 'tts',
      feature: 'hr_interview_tts',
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
            speaker: 'simran_en_customer',
            pace: 1.0,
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
      feature: 'hr_interview_stt',
      estimatedCredits: 1,
      mockFn: async () => ({
        transcript: 'Um, tell me about myself, actually I am a computer science student and basically I love building web apps.',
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
// COMPLETE HR INTERVIEW & EVALUATE ALL ANSWERS (1 LLM CALL TOTAL)
// ========================


app.post('/api/interview/finish', requireAuth, async (req, res) => {
  try {
    const { answers = [] } = req.body;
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
        summaryTip: 'Great structure! Trim filler words by pausing silently for 1 second between thoughts.',
        evaluations: enriched.map((e) => ({
          clarityScore: e.metrics.wordCount >= 15 ? 24 : 18,
          grammarScore: Math.max(16, 26 - e.metrics.fillerCount * 2),
          refinedAnswer: e.userTranscript
            .replace(/\b(um+|uh+|er+|ah+|like|basically|actually|you know|sort of|kind of|i mean|literally)\b/gi, '')
            .replace(/\s{2,}/g, ' ')
            .trim(),
          tip:
            e.metrics.fillerCount > 0
              ? 'Replace fillers with a calm 1-second pause.'
              : 'Crisp and confident delivery!',
        })),
      }),
      liveFn: async () => {
        const systemPrompt = `You are Bejhijhak, a senior HR interview coach for Indian students and young professionals.
Evaluate all answers from this HR round. Keep the user's OWN meaning and voice.
Score clarityScore (0-30: structure & directness) and grammarScore (0-30: sentence flow, word choice, minimal hedging).
Return ONLY valid JSON with this exact shape:
{
  "summaryTip": "one concise overall tip",
  "evaluations": [
    {
      "clarityScore": number (0-30),
      "grammarScore": number (0-30),
      "refinedAnswer": "crisp, filler-free confident answer keeping their voice",
      "tip": "one concise actionable tip"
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
        tip: llmEval.tip ?? 'Pause silently instead of using fillers.',
      };
    });

    const overallScore = Math.round(
      finalQuestions.reduce((sum, q) => sum + q.confidenceScore, 0) / finalQuestions.length
    );
    let englishLevel = 'A2';
    if (overallScore >= 85) englishLevel = 'C1';
    else if (overallScore >= 70) englishLevel = 'B2';
    else if (overallScore >= 55) englishLevel = 'B1';

    const totalFillers = finalQuestions.reduce((sum, q) => sum + q.fillerCount, 0);
    const totalDuration = finalQuestions.reduce((sum, q) => sum + q.durationSeconds, 0);
    const avgWpm = Math.round(
      finalQuestions.reduce((sum, q) => sum + q.wpm, 0) / finalQuestions.length
    );

    const saved = await PracticeSession.create({
      userId: req.user.userId,
      type: 'hr_interview',
      dateKey: getTodayKey(),
      overallScore,
      totalFillers,
      avgWpm,
      englishLevel,
      durationSeconds: totalDuration,
      questions: finalQuestions,
    });
    const updatedStats = await updateUserStreakAndStats(req.user.userId, overallScore).catch(() => null);

    res.json({
      sessionId: saved._id,
      overallScore,
      englishLevel,
      totalFillers,
      avgWpm,
      summaryTip: evalResult.summaryTip || 'Solid HR round! Review your refined answers below.',
      questions: finalQuestions,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

   
    

// ========================
// START SERVER (ALWAYS LAST)
// ========================
const PORT = process.env.PORT || 5000;
mongoose
  .connect(process.env.MONGO_URI)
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