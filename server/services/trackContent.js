const TRACK_METADATA = {
  interview: {
    key: 'interview',
    name: 'Interview Prep',
    shortName: 'Interviews',
    description: 'HR, project walkthroughs, behavioral rounds & dynamic AI follow-ups.',
    category: 'speaking',
    minMins: 10,
    fullMins: 15,
    mode: 'interview',
  },
  presentation: {
    key: 'presentation',
    name: 'Presentation Skills',
    shortName: 'Presentations',
    description: 'Slide cards, crisp transitions, pacing checks & surprise Q&A.',
    category: 'speaking',
    minMins: 7,
    fullMins: 12,
    mode: 'presentation',
  },
  gd: {
    key: 'gd',
    name: 'Group Discussion',
    shortName: 'GD Arena',
    description: 'AI peer debates via Bulbul audio plus a live community slot lobby.',
    category: 'speaking',
    minMins: 10,
    fullMins: 15,
    mode: 'gd',
  },
  workplace: {
    key: 'workplace',
    name: 'Workplace Ready',
    shortName: 'Workplace',
    description: 'Standups, corporate vocab upgrades, clarifying tasks & polite pushback.',
    category: 'dialogue',
    minMins: 5,
    fullMins: 8,
    mode: 'workplace',
  },
  everyday: {
    key: 'everyday',
    name: 'Everyday English',
    shortName: 'Everyday',
    description: 'Safe role-play with Friend, Family, or Colleague personas.',
    category: 'dialogue',
    minMins: 5,
    fullMins: 8,
    mode: 'everyday',
  },
  writing: {
    key: 'writing',
    name: 'Professional Writing',
    shortName: 'Writing',
    description: 'Unaided emails, LinkedIn drafts, local hedging radar & tone upgrades.',
    category: 'writing',
    minMins: 5,
    fullMins: 10,
    mode: 'writing',
  },
};

const TRACK_CHAPTER_BLUEPRINTS = {
  interview: [
    { number: 1, difficulty: 1, title: 'Tell Me About Yourself', focus: '60-second crisp intro without rambling' },
    { number: 2, difficulty: 2, title: 'Strengths & Growth Area', focus: 'Back strengths with one real example' },
    { number: 3, difficulty: 3, title: 'Project Walkthrough', focus: 'Explain problem, your role & outcome' },
    { number: 4, difficulty: 4, title: 'Why Should We Hire You?', focus: 'Connect your skills to team needs' },
    { number: 5, difficulty: 5, title: 'Handling a Mistake', focus: 'Ownership, fix & lesson learned' },
    { number: 6, difficulty: 6, title: 'Working Under Pressure', focus: 'Prioritizing calmly with deadlines' },
    { number: 7, difficulty: 7, title: 'Disagreeing With a Teammate', focus: 'Respectful conflict resolution' },
    { number: 8, difficulty: 8, title: 'Career Goals (Next 2 Years)', focus: 'Ambition aligned with the role' },
    { number: 9, difficulty: 9, title: 'Salary & Role Expectations', focus: 'Confident, grounded negotiation' },
    { number: 10, difficulty: 10, title: 'Full Mock HR Round', focus: 'Back-to-back behavioral mastery' },
  ],
  presentation: [
    { number: 1, difficulty: 1, title: '15-Second Opening Hook', focus: 'Start with a bold question or story' },
    { number: 2, difficulty: 2, title: 'One Clear Big Idea', focus: 'Hook → Main Point → Close' },
    { number: 3, difficulty: 3, title: 'Pitch Your Favorite App', focus: '3 tight bullet hints, zero filler' },
    { number: 4, difficulty: 4, title: 'Explaining a College Project', focus: 'Simple language for non-tech listeners' },
    { number: 5, difficulty: 5, title: 'Smooth Slide Transitions', focus: 'Bridge ideas cleanly between cards' },
    { number: 6, difficulty: 6, title: 'Storytelling With Impact', focus: 'Turn dry facts into a relatable arc' },
    { number: 7, difficulty: 7, title: 'Presenting Data & Charts', focus: 'Highlight the insight, not every row' },
    { number: 8, difficulty: 8, title: 'Proposing a New Idea', focus: 'Problem, solution, call to action' },
    { number: 9, difficulty: 9, title: 'Handling Surprise Q&A', focus: 'Pause, acknowledge, answer directly' },
    { number: 10, difficulty: 10, title: 'Executive Mini-Keynote', focus: 'Data card + live audience question' },
  ],
  gd: [
    { number: 1, difficulty: 1, title: 'AI vs Human Creativity', focus: 'Enter the discussion smoothly' },
    { number: 2, difficulty: 2, title: 'Work From Home vs Office', focus: 'Agree & add a fresh perspective' },
    { number: 3, difficulty: 3, title: 'Should Degrees Matter Today?', focus: 'Take a clear, balanced stand' },
    { number: 4, difficulty: 4, title: 'Social Media: Boon or Trap?', focus: 'Disagree politely without interrupting' },
    { number: 5, difficulty: 5, title: '4-Day Work Week in India', focus: 'Support arguments with crisp logic' },
    { number: 6, difficulty: 6, title: 'Cashless Economy & Privacy', focus: 'Address counter-arguments calmly' },
    { number: 7, difficulty: 7, title: 'Campus Placements vs Startups', focus: 'Bring quiet ideas back on track' },
    { number: 8, difficulty: 8, title: 'Electric Vehicles by 2035', focus: 'Fact-oriented persuasive turn' },
    { number: 9, difficulty: 9, title: 'AI Replacing Entry-Level Jobs', focus: 'Hold the floor & pivot cleanly' },
    { number: 10, difficulty: 10, title: 'Full Mock GD Summary', focus: 'Synthesize both sides like a leader' },
  ],
  workplace: [
    { number: 1, difficulty: 1, title: 'Crisp Daily Standup', focus: 'Yesterday, today & blockers in 45s' },
    { number: 2, difficulty: 2, title: 'Corporate Vocab Upgrades', focus: 'Replace casual phrases with sharp verbs' },
    { number: 3, difficulty: 3, title: 'Clarifying a Vague Task', focus: 'Confirm scope & deadline politely' },
    { number: 4, difficulty: 4, title: 'Updating Your Manager', focus: 'Lead with status, then details' },
    { number: 5, difficulty: 5, title: 'Asking a Senior for Help', focus: 'Show effort before asking' },
    { number: 6, difficulty: 6, title: 'Giving Peer Feedback', focus: 'Kind, specific & action-oriented' },
    { number: 7, difficulty: 7, title: 'Sharing Bad News Early', focus: 'Own the gap with a recovery plan' },
    { number: 8, difficulty: 8, title: 'Saying No Professionally', focus: 'Protect priorities without sounding rude' },
    { number: 9, difficulty: 9, title: 'Escalating a Blocker', focus: 'Facts, impact & proposed solution' },
    { number: 10, difficulty: 10, title: 'Leading a Team Sync', focus: 'Steer decisions & assign owners' },
  ],
  everyday: [
    { number: 1, difficulty: 1, title: 'Warm Casual Intro', focus: 'Relaxed hello & sharing what you do' },
    { number: 2, difficulty: 2, title: 'Weekend Catch-Up', focus: 'Simple, natural past-tense flow' },
    { number: 3, difficulty: 3, title: 'Ordering & Asking Politely', focus: 'Short everyday requests aloud' },
    { number: 4, difficulty: 4, title: 'Keeping Small Talk Alive', focus: 'Answer + ask a thoughtful follow-up' },
    { number: 5, difficulty: 5, title: 'Sharing a Movie Opinion', focus: 'Give 2 clear reasons you liked it' },
    { number: 6, difficulty: 6, title: 'Explaining a Hobby Clearly', focus: 'Enthusiasm without overthinking' },
    { number: 7, difficulty: 7, title: 'Catching Up With Family', focus: 'Explain college/work life simply' },
    { number: 8, difficulty: 8, title: 'Handling Awkward Pauses', focus: 'Bridge moments with curiosity' },
    { number: 9, difficulty: 9, title: '60-Second Personal Story', focus: 'Setup, twist & warm takeaway' },
    { number: 10, difficulty: 10, title: 'Spontaneous Opinion Chat', focus: 'Think & speak fluently on the spot' },
  ],
  writing: [
    { number: 1, difficulty: 1, title: 'Simple Leave Request Email', focus: 'Zero "sorry to bother" hedging' },
    { number: 2, difficulty: 2, title: 'Crisp Status Update', focus: 'Lead with progress & next step' },
    { number: 3, difficulty: 3, title: 'Clear Subject Lines', focus: 'Make your email scannable in 2s' },
    { number: 4, difficulty: 4, title: 'Meeting Reschedule Note', focus: 'Direct ask + proposed time slot' },
    { number: 5, difficulty: 5, title: 'Polite Follow-Up Reply', focus: 'Gentle nudge without sounding needy' },
    { number: 6, difficulty: 6, title: 'Reporting a Project Delay', focus: 'Ownership, reason & revised ETA' },
    { number: 7, difficulty: 7, title: 'Requesting Approval/Budget', focus: 'Business value + clear decision ask' },
    { number: 8, difficulty: 8, title: 'Declining a Request Politely', focus: 'Firm boundary + helpful alternative' },
    { number: 9, difficulty: 9, title: 'LinkedIn Project Post', focus: 'Hook, story, lesson & humble pride' },
    { number: 10, difficulty: 10, title: 'Critical Client Email Reply', focus: 'Calm, accountable & solution-led' },
  ],
};

const INTERVIEW_QUESTION_BANK = {
  L1: [
    'Tell me about yourself and what you are currently studying or working on.',
    'What is one strength that helps you do well in a team?',
    'Describe a project or task you enjoyed working on recently.',
    'Why are you interested in this role?',
    'What is one skill you are actively improving right now?',
  ],
  L2: [
    'Tell me about yourself and your background.',
    'What is one project you are most proud of, and what was your exact role?',
    'Tell me about a time you faced a mistake or setback and how you fixed it.',
    'Why should we hire you, and where do you see yourself in two years?',
  ],
  L3: [
    'Walk me through a high-stakes project where you had to influence others without formal authority.',
    'Tell me about a time you disagreed with a manager or senior teammate. How did you handle it?',
    'Describe a decision you made with incomplete data that impacted a deadline or outcome.',
    'Share a failure that genuinely changed how you work today.',
    'Why this team, and what measurable impact do you want to create in your first 90 days?',
  ],
};

const PRESENTATION_SLIDES = {
  L1: [
    {
      title: 'Why I Built My Favorite Project',
      tag: 'L1 • 1 Card • ~2 min',
      metric: '3 parts',
      bullets: ['Hook: The everyday problem you noticed', 'Main Point: What you built or improved', 'Close: One result or lesson learned'],
    },
    {
      title: 'One Habit That Changed My Routine',
      tag: 'L1 • 1 Card • ~2 min',
      metric: '120 sec',
      bullets: ['Hook: Life before the habit', 'Main Point: What you do differently daily', 'Close: Why others should try it'],
    },
  ],
  L2: [
    {
      title: 'Slide 1: The Problem Worth Solving',
      tag: 'L2 • Mini-Deck • 1/3',
      metric: '68%',
      bullets: ['Name the audience pain point clearly', 'Share one concrete relatable moment', 'Transition: "So here is what we tried next..."'],
    },
    {
      title: 'Slide 2: Our Approach',
      tag: 'L2 • Mini-Deck • 2/3',
      metric: '3 Steps',
      bullets: ['Summarize your solution in one sentence', 'Call out the toughest trade-off you made', 'Transition: "Now let us look at the impact..."'],
    },
    {
      title: 'Slide 3: Results & Next Step',
      tag: 'L2 • Mini-Deck • 3/3',
      metric: '2.4x',
      bullets: ['Highlight one clear outcome or win', 'Mention what you would improve next', 'Close with a confident call to action'],
    },
  ],
  L3: [
    {
      title: 'Quarterly User Growth & Drop-Off',
      tag: 'L3 • Data Card • ~6 min',
      metric: '+42% Signups',
      chartData: [
        { label: 'Signups', value: 86, color: '#0B7A75' },
        { label: 'Day-1 Active', value: 64, color: '#FF5C00' },
        { label: 'Day-7 Retained', value: 38, color: '#FFB800' },
      ],
      bullets: [
        'Explain why top-of-funnel rose 42% while Day-7 retention dipped to 38%',
        'Recommend one focused product bet for the next quarter',
        'Prepare for a tough executive Q&A right after your pitch',
      ],
      surpriseQuestion:
        'That retention drop is concerning — if engineering can only ship ONE fix next month, which metric do you bet on and why?',
    },
  ],
};

const GD_TOPICS = [
  {
    id: 'ai-jobs',
    title: 'Will AI Create More Jobs Than It Replaces in India?',
    stanceHint: 'Balance automation risk with new AI-augmented careers.',
    peers: {
      agree: {
        name: 'Ananya (Supports you)',
        role: 'Agrees & builds',
        line: 'That is a solid point. Just like spreadsheets did not kill accounting, AI is removing repetitive grunt work and helping smaller teams ship faster.',
      },
      challenge: {
        name: 'Rohan (Challenges politely)',
        role: 'Counter-perspective',
        line: 'I hear you, though entry-level freshers are already feeling the squeeze. If companies automate junior coding or drafting, how will beginners gain experience?',
      },
    },
  },
  {
    id: 'wfh-office',
    title: 'Hybrid Work vs. 5-Day Office for Young Professionals',
    stanceHint: 'Weigh mentorship & culture against commute & focus.',
    peers: {
      agree: {
        name: 'Meera (Supports you)',
        role: 'Agrees & builds',
        line: 'Exactly—saving two hours of traffic every day improves energy and output. Most people genuinely finish deep work faster from home.',
      },
      challenge: {
        name: 'Kabir (Challenges politely)',
        role: 'Counter-perspective',
        line: 'Fair enough, but freshers often miss spontaneous learning by sitting alone. When you are stuck, tapping a senior on the shoulder beats waiting for a Slack reply.',
      },
    },
  },
  {
    id: 'degrees-skills',
    title: 'Are Traditional College Degrees Losing Value?',
    stanceHint: 'Compare structured fundamentals with portfolio proof.',
    peers: {
      agree: {
        name: 'Ananya (Supports you)',
        role: 'Agrees & builds',
        line: 'Definitely—recruiters today check GitHub, portfolios, and real internships way more than memorizing textbooks for exams.',
      },
      challenge: {
        name: 'Rohan (Challenges politely)',
        role: 'Counter-perspective',
        line: 'True, yet degrees still teach consistency and peer networks. Not every student has the guidance to self-learn without a campus ecosystem.',
      },
    },
  },
];

const COMMUNITY_GD_SLOTS = [
  { id: 'slot-1', title: 'Campus Placement GD Practice', host: 'Priya S.', time: 'Today • 7:00 PM IST', spots: 3, maxSpots: 6, level: 'L1-L2', topic: 'AI in Indian Classrooms' },
  { id: 'slot-2', title: 'Tech Product Debate Room', host: 'Arjun M.', time: 'Today • 8:30 PM IST', spots: 4, maxSpots: 6, level: 'L2-L3', topic: 'Startup vs MNC for Freshers' },
  { id: 'slot-3', title: 'Beginner Zero-Judgment Circle', host: 'Sneha R.', time: 'Tomorrow • 6:30 PM IST', spots: 2, maxSpots: 5, level: 'L1', topic: 'Social Media & Focus' },
  { id: 'slot-4', title: 'MBA & Consulting Case GD', host: 'Vikram K.', time: 'Tomorrow • 9:00 PM IST', spots: 5, maxSpots: 6, level: 'L3', topic: 'EV Adoption by 2035' },
];

const WORKPLACE_SCENARIOS = {
  L1: {
    title: 'Daily Standup Update',
    prompt: 'Give your 45-second standup: what you finished yesterday, what you are tackling today, and whether anything is blocking you.',
    sampleHesitant: 'Um yesterday I was basically trying to fix the bug, today I will look into it again, actually no blocker I think.',
    vocabUpgrades: [
      { casual: 'I am trying to fix it', upgrade: 'I am investigating the root cause', why: 'Signals active ownership' },
      { casual: 'I think it will be done', upgrade: 'I am on track to wrap this up by 5 PM', why: 'Gives a clear commitment' },
      { casual: 'I am stuck on something', upgrade: 'I need quick alignment on one dependency', why: 'Professional & solution-focused' },
    ],
  },
  L2: {
    title: 'Manager Task Clarification',
    prompt: 'Your manager dropped a vague Slack task: "Can you revamp the deck before Friday?" Ask clarifying questions confidently.',
    sampleHesitant: 'Sorry to bother you, I just wanted to check what exactly you want in the deck if you have time?',
    vocabUpgrades: [
      { casual: 'What do you want me to do?', upgrade: 'Which key decision should this deck drive?', why: 'Shows strategic thinking' },
      { casual: 'When do you need it?', upgrade: 'Should I share a first draft by Thursday noon?', why: 'Proposes a proactive checkpoint' },
      { casual: 'I did not understand this part', upgrade: 'Could we align quickly on slide 4 priorities?', why: 'Specific and calm' },
    ],
  },
  L3: {
    title: 'Polite Pushback & Escalating a Blocker',
    prompt: 'A stakeholder wants an extra feature added 2 days before launch. Push back respectfully while protecting quality and timeline.',
    sampleHesitant: 'Actually it might be hard to finish before launch, sorry but maybe we cannot do it right now.',
    vocabUpgrades: [
      { casual: 'We cannot do that right now', upgrade: 'To protect Friday’s launch quality, I recommend phasing this into v1.1', why: 'Firm yet collaborative' },
      { casual: 'The other team is delaying us', upgrade: 'We are currently gated on the API schema—escalating for a quick unblock', why: 'Blameless & fact-led' },
      { casual: 'Are you sure about this?', upgrade: 'Let us weigh the trade-off between scope and launch date', why: 'Executive presence' },
    ],
  },
};

const EVERYDAY_PERSONAS = [
  {
    id: 'friend',
    name: 'Friend (Aarav)',
    subtitle: 'Relaxed, supportive, zero pressure',
    accent: 'bg-mango/25 border-mango text-ink',
    prompts: {
      L1: 'Hey! Long time no talk. How was your weekend? Tell me one fun thing you did.',
      L2: 'I just watched a great movie last night—what is something you watched or read recently and why did you like it?',
      L3: 'Give me your 60-second story about a surprising moment this year that changed how you think about something.',
    },
    replies: [
      'Oh nice, that actually sounds really fun! Wait, what was your favorite part about it?',
      'Haha I totally get that! What made you decide to try it out?',
      'Love how clearly you explained that—sounds like a solid memory.',
    ],
  },
  {
    id: 'family',
    name: 'Mother / Family',
    subtitle: 'Warm, patient, everyday comfort',
    accent: 'bg-orange-100 border-orange-300 text-ink',
    prompts: {
      L1: 'Beta, how was your day today? Did you eat properly and finish your classes or work?',
      L2: 'Can you explain what project you are working on right now, in simple words so I can picture it?',
      L3: 'Tell me about a big goal you are working toward this year and why it matters so much to you.',
    },
    replies: [
      'That makes me so proud of you! How are you balancing everything without getting too tired?',
      'Oh now I understand it much better—you explained that so simply!',
      'Keep going steadily, I am always rooting for you. What comes next this week?',
    ],
  },
  {
    id: 'colleague',
    name: 'Colleague (Neha)',
    subtitle: 'Friendly chai-break office talk',
    accent: 'bg-teal-100 border-teal-300 text-ink',
    prompts: {
      L1: 'Hey! Grabbing chai before the next call—how is your week going so far?',
      L2: 'I am thinking of picking up a new skill this quarter. Anything you recommend learning and why?',
      L3: 'Do you think remote work makes teams stronger or weaker long-term? Give me your honest take in 60 seconds.',
    },
    replies: [
      'That is a really refreshing perspective! Have you already tried putting it into practice?',
      'Good point—I had not thought about it from that angle before.',
      'Always fun catching up with you! Shall we sync again after the standup?',
    ],
  },
];

const WRITING_SCENARIOS = {
  L1: [
    {
      id: 'leave-email',
      title: 'One-Day Leave Request Email',
      prompt: 'Write a short, polite email asking your manager for leave this Friday due to a family event. Keep it direct with zero unnecessary apology.',
      starter: 'Sorry to bother you, I just wanted to ask if maybe I could take leave on Friday because I have some personal work.',
    },
    {
      id: 'status-email',
      title: 'Simple Status Update Email',
      prompt: 'Tell your team lead that the login module is done and you will start testing tomorrow morning.',
      starter: 'Just checking in, actually I basically finished the login part and if possible I will start testing tomorrow.',
    },
  ],
  L2: [
    {
      id: 'delay-email',
      title: 'Project Delay & Revised ETA',
      prompt: 'Inform your manager that your report will be ready tomorrow at 3 PM instead of today, without over-apologizing.',
      starter: 'Sorry again for the delay, I was trying my best but maybe I can send the report tomorrow afternoon if that is okay.',
    },
    {
      id: 'followup-reply',
      title: 'Polite Follow-Up Reply',
      prompt: 'Follow up with a recruiter or client who has not replied for 4 days.',
      starter: 'Sorry to bother you again, just wanted to check if you saw my last email whenever you get a chance.',
    },
  ],
  L3: [
    {
      id: 'linkedin-post',
      title: 'LinkedIn Project Milestone Post',
      prompt: 'Write a confident, humble 4–6 sentence LinkedIn post sharing a project you shipped and one lesson learned.',
      starter: 'I just wanted to share maybe a small project I built, I might be wrong but I think it can help students.',
    },
    {
      id: 'critical-client',
      title: 'Critical Client Email Reply',
      prompt: 'A client is upset about a missed demo link. Respond calmly, take ownership, share the fix, and propose a new slot.',
      starter: 'Sorry for the trouble, actually there was some issue on our side, kindly let us know if maybe we can reschedule.',
    },
  ],
};

module.exports = {
  TRACK_METADATA,
  TRACK_CHAPTER_BLUEPRINTS,
  INTERVIEW_QUESTION_BANK,
  PRESENTATION_SLIDES,
  GD_TOPICS,
  COMMUNITY_GD_SLOTS,
  WORKPLACE_SCENARIOS,
  EVERYDAY_PERSONAS,
  WRITING_SCENARIOS,
};
