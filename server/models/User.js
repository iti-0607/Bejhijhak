const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  bio: { type: String, default: '' },
  role: { type: String, default: 'College Student' },
  avatarUrl: { type: String, default: '' },
  profile: { type: Object, default: null }, // { level, goals, deadlines, dailyMins, language }
  roadmap: { type: Object, default: null }, // { distribution, weeklySchedule, sessionsPerWeek, minutesPerTrack, totalWeeksEstimate, ... }
  trackProgress: {
    type: Object,
    default: {}, // { [trackKey]: { passScore, currentChapter, completedChapters, bestScore, firstScore, attempts, totalSessions, completedAt, chapters: [...] } }
  },
  stats: {
    currentStreak: { type: Number, default: 0 },
    maxStreak: { type: Number, default: 0 },
    totalActiveDays: { type: Number, default: 0 },
    lastActiveDate: { type: String, default: '' }, // YYYY-MM-DD in IST
    totalPoints: { type: Number, default: 0 },
  },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('User', userSchema);
