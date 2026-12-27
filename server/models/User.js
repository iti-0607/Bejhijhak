const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  profile: { type: Object, default: null },
  roadmap: { type: Object, default: null },
  createdAt: { type: Date, default: Date.now },
  bio: { type: String, default: '' },
role: { type: String, default: 'College Student' },
avatarUrl: { type: String, default: '' },
});

module.exports = mongoose.model('User', userSchema);