const mongoose = require('mongoose');

const QuestionResultSchema = new mongoose.Schema({
  question: String,
  userTranscript: String,
  refinedAnswer: String,
  confidenceScore: Number,
  fillerCount: Number,
  fillersFound: [String],
  wpm: Number,
  durationSeconds: Number,
  englishLevel: String,
  tip: String,
  breakdown: {
    fluency: Number,
    pacing: Number,
    clarity: Number,
    grammar: Number,
  },
});

const PracticeSessionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: {
      type: String,
      enum: [
        'interview',
        'presentation',
        'gd',
        'workplace',
        'everyday',
        'writing',
        'hr_interview',
        'speaking',
        'leader_drill',
      ],
      required: true,
    },
    trackKey: { type: String, default: '' },
    chapterNumber: { type: Number, default: 1 },
    chapterTitle: { type: String, default: '' },
    level: { type: String, default: 'L1' },
    dateKey: { type: String, required: true, index: true }, // YYYY-MM-DD in IST (Asia/Kolkata)
    overallScore: { type: Number, default: 0 },
    totalFillers: { type: Number, default: 0 },
    avgWpm: { type: Number, default: 0 },
    englishLevel: { type: String, default: 'B1' }, // A2, B1, B2, C1
    durationSeconds: { type: Number, default: 0 },
    passed: { type: Boolean, default: false },
    questions: [QuestionResultSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('PracticeSession', PracticeSessionSchema);
