const API_BASE = 'http://localhost:5000/api';

function getAuthHeaders(includeJson = true) {
  const token = localStorage.getItem('bejhijhak_token');
  return {
    ...(includeJson ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export async function registerUser(payload) {
  const res = await fetch(`${API_BASE}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Registration failed');
  return data;
}

export async function loginUser(payload) {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Login failed');
  return data;
}

export async function fetchMe() {
  const res = await fetch(`${API_BASE}/auth/me`, { headers: getAuthHeaders() });
  if (!res.ok) throw new Error('Unauthorized');
  return res.json();
}

export async function fetchUsage() {
  const res = await fetch(`${API_BASE}/usage`, { headers: getAuthHeaders() });
  return res.json();
}

export async function generateRoadmap(payload) {
  const res = await fetch(`${API_BASE}/roadmap/generate`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });
  return res.json();
}

export async function submitWritingDraft(payload) {
  const res = await fetch(`${API_BASE}/practice/writing`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });
  return res.json();
}

export async function submitSpeakingAttempt(payload) {
  const res = await fetch(`${API_BASE}/practice/speaking`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });
  return res.json();
}

export async function fetchDashboard() {
  const res = await fetch(`${API_BASE}/dashboard`, { headers: getAuthHeaders() });
  if (!res.ok) throw new Error((await res.json()).error || 'Failed to load dashboard');
  return res.json();
}

export async function generateQuestionTTS(text) {
  const res = await fetch(`${API_BASE}/interview/tts`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ text }),
  });
  if (!res.ok) throw new Error((await res.json()).error || 'TTS failed');
  return res.json();
}

export async function transcribeAnswer(audioBlob) {
  const form = new FormData();
  form.append('audio', audioBlob, 'answer.webm');
  const res = await fetch(`${API_BASE}/interview/transcribe`, {
    method: 'POST',
    headers: getAuthHeaders(false),
    body: form,
  });
  if (!res.ok) throw new Error((await res.json()).error || 'Transcription failed');
  return res.json();
}

export async function finishHRInterview(answers) {
  const res = await fetch(`${API_BASE}/interview/finish`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ answers }),
  });
  if (!res.ok) throw new Error((await res.json()).error || 'Evaluation failed');
  return res.json();
}

export async function updateProfile(payload) {
  const res = await fetch(`${API_BASE}/auth/profile`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to update profile');
  return data;
}