const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

function getAuthHeaders(includeJson = true) {
  const token = localStorage.getItem('bejhijhak_token');
  return {
    ...(includeJson ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function parseResponse(res, fallbackMsg = 'Request failed') {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || fallbackMsg);
  }
  return data;
}

export async function registerUser(payload) {
  const res = await fetch(`${API_BASE}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseResponse(res, 'Registration failed');
}

export async function loginUser(payload) {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return parseResponse(res, 'Login failed');
}

export async function fetchMe() {
  const res = await fetch(`${API_BASE}/auth/me`, { headers: getAuthHeaders() });
  return parseResponse(res, 'Unauthorized');
}

export async function updateProfile(payload) {
  const res = await fetch(`${API_BASE}/auth/profile`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });
  return parseResponse(res, 'Failed to update profile');
}

export async function fetchUsage() {
  const res = await fetch(`${API_BASE}/usage`, { headers: getAuthHeaders() });
  return parseResponse(res, 'Failed to load usage');
}

export async function fetchCatalog() {
  const res = await fetch(`${API_BASE}/content/catalog`, { headers: getAuthHeaders() });
  return parseResponse(res, 'Failed to load content catalog');
}

export async function generateRoadmap(payload) {
  const res = await fetch(`${API_BASE}/roadmap/generate`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });
  return parseResponse(res, 'Failed to generate roadmap');
}

export async function advanceNextLevel() {
  const res = await fetch(`${API_BASE}/roadmap/next-level`, {
    method: 'POST',
    headers: getAuthHeaders(),
  });
  return parseResponse(res, 'Failed to advance level');
}

export async function fetchDashboard() {
  const res = await fetch(`${API_BASE}/dashboard`, { headers: getAuthHeaders() });
  return parseResponse(res, 'Failed to load dashboard');
}

export async function submitWritingDraft(payload) {
  const res = await fetch(`${API_BASE}/practice/writing`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });
  return parseResponse(res, 'Failed to analyze writing draft');
}

export async function submitSpeakingAttempt(payload) {
  const res = await fetch(`${API_BASE}/practice/speaking`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });
  return parseResponse(res, 'Failed to analyze speaking attempt');
}

export async function generateQuestionTTS(text, speaker = 'simran_en_customer', pace = 1.0) {
  const res = await fetch(`${API_BASE}/interview/tts`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ text, speaker, pace }),
  });
  return parseResponse(res, 'TTS failed');
}

export async function transcribeAnswer(audioBlob) {
  const form = new FormData();
  form.append('audio', audioBlob, 'answer.webm');
  const res = await fetch(`${API_BASE}/interview/transcribe`, {
    method: 'POST',
    headers: getAuthHeaders(false),
    body: form,
  });
  return parseResponse(res, 'Transcription failed');
}

export async function requestFollowUp(question, answer) {
  const res = await fetch(`${API_BASE}/interview/followup`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ question, answer }),
  });
  return parseResponse(res, 'Failed to generate follow-up');
}

export async function finishHRInterview(payload) {
  const body = Array.isArray(payload) ? { answers: payload } : payload;
  const res = await fetch(`${API_BASE}/interview/finish`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(body),
  });
  return parseResponse(res, 'Evaluation failed');
}

export async function submitGDTurn(payload) {
  const res = await fetch(`${API_BASE}/gd/respond`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });
  return parseResponse(res, 'Failed to get peer response');
}

export async function fetchGDSlots() {
  const res = await fetch(`${API_BASE}/gd/slots`, { headers: getAuthHeaders() });
  return parseResponse(res, 'Failed to fetch GD slots');
}

export async function toggleGDSlot(slotId) {
  const res = await fetch(`${API_BASE}/gd/slots/${slotId}/toggle`, {
    method: 'POST',
    headers: getAuthHeaders(),
  });
  return parseResponse(res, 'Failed to update slot RSVP');
}
