require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const User = require('./models/User');
const CreditLedger = require('./models/CreditLedger');
const { requireAuth, JWT_SECRET } = require('./middleware/auth');
const { generateRoadmapPriorities } = require('./services/roadmapEngine');
const { runWithCreditGuard, getTotalConsumed, HARD_LIMIT, USE_MOCK } = require('./services/aiService');

const app = express();
app.use(cors());
app.use(express.json());

// Health check (public)
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', mockMode: USE_MOCK, hardCreditLimit: HARD_LIMIT });
});

// ========================
// AUTH ROUTES
// ========================

// Register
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
        profile: user.profile,
        roadmap: user.roadmap,
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Login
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
        profile: user.profile,
        roadmap: user.roadmap,
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Verify current session
app.get('/api/auth/me', requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('-passwordHash');
    if (!user) return res.status(404).json({ error: 'User not found.' });
    res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        profile: user.profile,
        roadmap: user.roadmap,
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ========================
// PROTECTED APP ROUTES
// ========================

// AI Usage Dashboard endpoint
app.get('/api/usage', requireAuth, async (req, res) => {
  try {
    const consumed = await getTotalConsumed();
    const byService = await CreditLedger.aggregate([
      { $match: { status: 'success' } },
      { $group: { _id: '$service', credits: { $sum: { $ifNull: ['$actualCredits', '$estimatedCredits'] } }, calls: { $sum: 1 } } }
    ]);
    const totalCalls = await CreditLedger.countDocuments();
    res.json({
      hardLimit: HARD_LIMIT,
      consumed,
      remaining: Math.max(0, HARD_LIMIT - consumed),
      mockMode: USE_MOCK,
      totalCalls,
      byService
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Quick Roadmap calculation endpoint
app.post('/api/roadmap/generate', requireAuth, async (req, res) => {
  try {
    const { goals = ['interview', 'everyday'], deadlinesMonths = {}, weaknessMap = {} } = req.body;
    const distribution = generateRoadmapPriorities(goals, deadlinesMonths, weaknessMap);

    // Save roadmap to the signed-in user's document
    await User.findByIdAndUpdate(req.user.userId, {
      profile: req.body,
      roadmap: distribution,
    });

    res.json({ goals, distribution });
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

// Unaided Writing Coaching endpoint (credit-guarded)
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
        throw new Error('Live Sarvam LLM not wired yet. Keep USE_MOCK_AI=true for now.');
      },
    });

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Speaking Practice Coaching endpoint (credit-guarded)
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
        throw new Error('Live Sarvam pipeline not enabled yet. Keep USE_MOCK_AI=true.');
      },
    });

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 5000;
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected');
    app.listen(PORT, () => console.log(`Bejhijhak server running on http://localhost:${PORT} (mockMode=${USE_MOCK})`));
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err.message);
    app.listen(PORT, () => console.log(`Server running WITHOUT MongoDB on http://localhost:${PORT}`));
  });