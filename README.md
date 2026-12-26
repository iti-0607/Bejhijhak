Bejhijhak — Speak English Bejhijhak

An AI-powered English speaking and unaided-writing confidence coach built for the Sarvam AI Year-End Hackathon (Learn a New Skill track).

Dimag mein idea solid hai, bas English mein bolte waqt jhijhak aa jaati hai?

Bejhijhak helps Indian students, job seekers, and young professionals speak and write English with confidence in their own voice—focusing on interviews, presentations, group discussions, and workplace chats instead of generic grammar drills or blind AI rewrites.

Key Features

JWT Authentication & Protected Routes — Register, sign in, and persistent session recovery (/api/auth/register, /api/auth/login, /api/auth/me) backed by MongoDB, bcryptjs, and jsonwebtoken.

Dynamic Roadmap Engine — 3-step onboarding calculates a personalized weekly priority mix across your selected goals based on deadline urgency and speaking comfort.

Interview Speaking Mode — Browser MediaRecorder capture, local filler-word and WPM tracking, editable transcript, and a retry loop comparing your confidence score across attempts.

Unaided Writing Mode — Write your own draft first; Bejhijhak detects hedging phrases locally and coaches your tone while keeping your voice intact.

Say It Like a Leader (Quick-Win Drill) — 3-round interactive drill to upgrade apologetic office/college phrasing into crisp, confident English.

Live Sarvam AI Coaching + Credit Guard — Wired to sarvam-105b via Sarvam's OpenAI-compatible chat completions endpoint with a server-side CreditLedger hard-capped at HARD_CREDIT_LIMIT (default: 500 Indus credits).

AI Credit Guard Modal — Clickable live usage pill in the navbar showing consumed credits, remaining budget, and per-service breakdown.

Mock Mode Safety Switch — Runs completely free locally when USE_MOCK_AI=true.

Tech Stack

Frontend: React (Vite), Tailwind CSS, Lucide Icons, Fredoka & Nunito typography

Backend: Node.js, Express.js, MongoDB (Mongoose)

Auth: JWT (jsonwebtoken) + bcryptjs

AI: Sarvam AI (sarvam-105b live coaching; ready to extend with Saaras STT and Bulbul TTS)

Project Structure

Bejhijhak/
├── client/                  # React + Vite frontend
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── AuthModal.jsx
│   │   │   ├── LandingPage.jsx
│   │   │   ├── LeaderDrill.jsx
│   │   │   ├── Onboarding.jsx
│   │   │   ├── SpeakingPractice.jsx
│   │   │   ├── UsageModal.jsx
│   │   │   └── WritingPractice.jsx
│   │   ├── services/api.js
│   │   ├── App.jsx
│   │   └── index.css
└── server/                  # Express + MongoDB backend
    ├── middleware/auth.js
    ├── models/
    │   ├── CreditLedger.js
    │   └── User.js
    ├── services/
    │   ├── aiService.js
    │   └── roadmapEngine.js
    └── index.js


API Endpoints

Public

GET /api/health — Server status, mockMode, and hardCreditLimit

POST /api/auth/register — Create a new user account and return a JWT

POST /api/auth/login — Authenticate user and return a JWT

Protected (Authorization: Bearer <token>)

GET /api/auth/me — Verify current session and fetch saved profile/roadmap

GET /api/usage — Live AI credit usage, remaining budget, and per-service breakdown

POST /api/roadmap/generate — Compute and save personalized goal priority percentages

POST /api/practice/writing — Analyze an unaided writing draft with hedging detection & coaching

POST /api/practice/speaking — Analyze a speaking transcript with WPM, filler tracking & coaching

Local Setup

1. Clone the repository

git clone https://github.com/iti-0607/bejhijhak.git
cd bejhijhak


2. Backend Setup (server/)

cd server
npm install


Create server/.env:

PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
SARVAM_API_KEY=your_sarvam_api_key
USE_MOCK_AI=false
HARD_CREDIT_LIMIT=500
EST_COST_LLM=1


(Set USE_MOCK_AI=true to test locally with 0 Indus credit spend.)

Start the backend:

npm run dev


3. Frontend Setup (client/)

Open a new terminal:

cd client
npm install
npm run dev


Open http://localhost:5173 in your browser.

Next Planned Enhancements

Saaras (STT) live audio transcription directly from MediaRecorder blobs

Bulbul (TTS) audio playback for the upgraded confident version

Cloud deployment (Vercel + Render/Railway)