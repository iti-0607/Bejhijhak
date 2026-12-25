const API_BASE = 'http://localhost:5000/api';

export async function fetchHealth() {
  const res = await fetch(`${API_BASE}/health`);
  return res.json();
}

export async function fetchUsage() {
  const res = await fetch(`${API_BASE}/usage`);
  return res.json();
}

export async function generateRoadmap(payload) {
  const res = await fetch(`${API_BASE}/roadmap/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return res.json();
}

export async function submitWritingDraft(payload) {
    const res = await fetch(`${API_BASE}/practice/writing`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return res.json();
  }

export async function submitSpeakingAttempt(payload) {
    const res = await fetch(`${API_BASE}/practice/speaking`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return res.json();
  }