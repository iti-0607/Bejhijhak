require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const { getTotalConsumed, HARD_LIMIT, USE_MOCK } = require('./services/aiService');
const { generateRoadmapPriorities } = require('./services/roadmapEngine');
const CreditLedger = require('./models/CreditLedger');

const app = express();
app.use(cors());
app.use(express.json());

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', mockMode: USE_MOCK, hardCreditLimit: HARD_LIMIT });
});

// AI Usage Dashboard endpoint
app.get('/api/usage', async (req, res) => {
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
app.post('/api/roadmap/generate', (req, res) => {
  const { goals = ['interview', 'everyday'], deadlinesMonths = {}, weaknessMap = {} } = req.body;
  const distribution = generateRoadmapPriorities(goals, deadlinesMonths, weaknessMap);
  res.json({ goals, distribution });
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