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
});

const PracticeSessionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: {
      type: String,
      enum: ['hr_interview', 'writing', 'speaking', 'leader_drill'],
      required: true,
    },
    dateKey: { type: String, required: true, index: true }, // YYYY-MM-DD in IST
    overallScore: { type: Number, default: 0 },
    totalFillers: { type: Number, default: 0 },
    avgWpm: { type: Number, default: 0 },
    englishLevel: { type: String, default: 'B1' }, // A2, B1, B2, C1
    durationSeconds: { type: Number, default: 0 },
    questions: [QuestionResultSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('PracticeSession', PracticeSessionSchema);