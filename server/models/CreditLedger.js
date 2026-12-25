const mongoose = require('mongoose');

const creditLedgerSchema = new mongoose.Schema({
  service: { type: String, enum: ['saaras', 'llm', 'bulbul'], required: true },
  feature: { type: String, required: true },
  estimatedCredits: { type: Number, required: true },
  actualCredits: { type: Number, default: null },
  status: { type: String, enum: ['success', 'blocked', 'mock'], required: true },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('CreditLedger', creditLedgerSchema);