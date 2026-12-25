const CreditLedger = require('../models/CreditLedger');

const HARD_LIMIT = Number(process.env.HARD_CREDIT_LIMIT || 500);
const USE_MOCK = process.env.USE_MOCK_AI !== 'false';

async function getTotalConsumed() {
  const result = await CreditLedger.aggregate([
    { $match: { status: 'success' } },
    { $group: { _id: null, total: { $sum: { $ifNull: ['$actualCredits', '$estimatedCredits'] } } } }
  ]);
  return result[0]?.total || 0;
}

async function runWithCreditGuard({ service, feature, estimatedCredits, liveFn, mockFn }) {
  if (USE_MOCK) {
    await CreditLedger.create({ service, feature, estimatedCredits: 0, status: 'mock' });
    return { source: 'mock', data: await mockFn() };
  }

  const used = await getTotalConsumed();
  if (used + estimatedCredits > HARD_LIMIT) {
    await CreditLedger.create({ service, feature, estimatedCredits: 0, status: 'blocked' });
    throw new Error(`Budget cap reached (${used}/${HARD_LIMIT} credits). Request blocked.`);
  }

  const data = await liveFn();
  await CreditLedger.create({ service, feature, estimatedCredits, status: 'success' });
  return { source: 'live', data };
}

module.exports = { runWithCreditGuard, getTotalConsumed, HARD_LIMIT, USE_MOCK };