const HARD_LIMIT = Number(process.env.HARD_CREDIT_LIMIT || 500);
const USE_MOCK = process.env.USE_MOCK_AI === 'true' || !process.env.SARVAM_API_KEY;

let consumedCredits = 0;
const usageByService = {
  llm: { credits: 0, calls: 0 },
  stt: { credits: 0, calls: 0 },
  tts: { credits: 0, calls: 0 },
};
let totalCalls = 0;

function getTotalConsumed() {
  return consumedCredits;
}

function getUsageSummary() {
  return {
    hardLimit: HARD_LIMIT,
    consumed: consumedCredits,
    remaining: Math.max(0, HARD_LIMIT - consumedCredits),
    mockMode: USE_MOCK,
    totalCalls,
    byService: Object.entries(usageByService).map(([service, stats]) => ({
      _id: service,
      credits: stats.credits,
      calls: stats.calls,
    })),
  };
}

async function runWithCreditGuard({ service = 'llm', feature = 'general', estimatedCredits = 1, mockFn, liveFn }) {
  if (USE_MOCK) {
    return await mockFn();
  }

  if (consumedCredits + estimatedCredits > HARD_LIMIT) {
    throw new Error(
      `Hard credit limit reached (${consumedCredits}/${HARD_LIMIT}). Switch USE_MOCK_AI=true to continue testing.`
    );
  }

  // Single execution only — no automatic retries
  const result = await liveFn();

  consumedCredits += estimatedCredits;
  totalCalls += 1;
  if (!usageByService[service]) {
    usageByService[service] = { credits: 0, calls: 0 };
  }
  usageByService[service].credits += estimatedCredits;
  usageByService[service].calls += 1;

  return result;
}

module.exports = {
  runWithCreditGuard,
  getTotalConsumed,
  getUsageSummary,
  HARD_LIMIT,
  USE_MOCK,
};
