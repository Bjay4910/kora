// ============================================================================
// ALL SLIDE COPY LIVES HERE. Edit text freely; layouts read these fields.
//   target  = seconds you plan to spend on the slide (timer, key T)
//   notes   = speaker notes (key N); each string is a paragraph
//   source  = small footer citation shown on the slide
//   scene   = which 3D vignette the camera flies to (src/three/scenes)
// Rules: 6x6 on main slides. Use [TBD] for anything not yet known.
// ============================================================================

export const slides = [
  {
    id: 'hook', label: '1', layout: 'hook', scene: 'campus', target: 15,
    navTitle: 'Hook',
    title: 'Tommy AI',
    tagline: 'Your campus, one chat away.',
    line: 'Homework. Dinner. Laundry. Emergencies.',
    notes: [
      'What if one chat could help with homework, dinner and emergencies?',
      "We're Barnabas and Bismark, and this is Tommy AI.",
    ],
  },
  {
    id: 'problem', label: '2', layout: 'problem', scene: 'problem', target: 35,
    navTitle: 'Problem',
    kicker: 'The problem',
    title: 'TC Tommy asks. Students want help.',
    lines: ['15 students interviewed', 'Too text-based. Too limited.'],
    quotes: [
      { text: 'TC Tommy feels like a generic mass text, not a real helper.', who: 'Thomas College student (anonymous)' },
      { text: 'I prefer to explain my struggles in my own words not numbers.', who: 'Thomas College student (anonymous)' },
    ],
    source: 'Source: team interviews with 15 Thomas College students. Full quotes on backup B4.',
    notes: [
      'Today the college reaches students through TC Tommy, a text check-in bot. It asks good questions, but students can only answer with ONE NUMBER ONLY.',
      'We interviewed 15 students. The same two things came up: it is too text-based and too limited.',
      'One student said: "TC Tommy feels like a generic mass text, not a real helper." Another said: "I prefer to explain my struggles in my own words, not numbers."',
      '[TBD] of 15 told us they wanted more back-and-forth interaction.',
    ],
  },
  {
    id: 'meet', label: '3', layout: 'bullets', scene: 'meet', target: 25,
    navTitle: 'Meet Tommy AI',
    kicker: 'Meet Tommy AI',
    title: 'TC Tommy asks. Tommy AI acts.',
    items: [
      { icon: 'mic', text: 'Talk in your own words, text or voice' },
      { icon: 'memory', text: 'Remembers you; you control memory' },
      { icon: 'data', text: 'Uses live campus data' },
      { icon: 'hand', text: 'Acts, with your approval' },
    ],
    notes: [
      'Tommy AI keeps the friendly Tommy name but turns it into a real assistant.',
      'You talk in your own words, by text or voice. It remembers past chats, and you can see and delete that memory. It uses live campus data, so answers are current. And it can take action, like drafting an email, but only after you approve.',
    ],
  },
  {
    id: 'everything', label: '4', layout: 'islands', scene: 'islands', target: 25,
    navTitle: 'Everything on campus',
    kicker: 'One chat, whole campus',
    title: 'Everything on campus',
    islands: [
      { icon: 'graduate', name: 'Academics', detail: 'Canvas help with guiding questions, exam prep, deadlines' },
      { icon: 'food', name: 'Daily life', detail: 'Dining, laundry, alarms, map' },
      { icon: 'desk', name: 'Student services', detail: 'Advising, billing, health, IT, registrar' },
      { icon: 'home', name: 'Housing', detail: 'Room search, repairs' },
      { icon: 'ticket', name: 'Community', detail: 'Events, tickets, clubs, athletics, jobs' },
      { icon: 'people', name: 'People', detail: 'Professors, staff, international and new students' },
    ],
    extraTag: 'Opt-in',
    extra: 'Wellbeing reminders: study, water and rest nudges',
    notes: [
      'Tommy AI covers six areas of campus life in one place.',
      'Academics: Canvas help that asks guiding questions instead of handing out answers, exam prep and deadlines. Daily life: dining, laundry, alarms and the map. Student services: advising, billing, health, IT and the registrar. Housing: room search and repair requests. Community: events, tickets, clubs, athletics and jobs. And people: finding professors and staff, with extra help for international and new students.',
      'Wellbeing reminders are opt-in: study, water and rest nudges.',
    ],
  },
  {
    id: 'emergency', label: '5', layout: 'emergency', scene: 'snow', target: 20,
    navTitle: 'Emergency',
    kicker: 'Safety first',
    title: 'One tap for help',
    lines: ['Press E or tap the red button'],
    actions: [
      { icon: 'phone', text: 'Call Campus Safety 207-859-1399' },
      { icon: 'phone', text: 'Call 911' },
      { icon: 'mail', text: 'Email' },
    ],
    alerts: 'Official alerts: snow, closures, fire (via Terrier Safe)',
    source: 'Safety & Security on duty 24/7; 17 blue light call systems (thomas.edu)',
    notes: [
      'In an emergency, nobody should have to type. One tap, or the E key, opens the emergency sheet: call Campus Safety, call 911, or send an email.',
      'Tommy AI also passes along official alerts like snow days, closures and fire alerts from Terrier Safe.',
      'Note: in this prototype every call is simulated. Nothing dials.',
    ],
  },
  {
    id: 'demo', label: '6', layout: 'demo', scene: 'demo', target: 60,
    navTitle: 'Live demo',
    kicker: 'Live demo',
    title: 'Meet Alex',
    lines: ['A sample student, one busy day'],
    label2: 'Prototype demo - sample data - simulated actions',
    notes: [
      'Press D or click the phone to launch. Run the chips in order (about 45 seconds):',
      '1) "Hi Tommy". 2) "I\'m behind on econ homework and stressed": it remembers last week and asks a guiding question instead of giving the answer. 3) "What\'s for dinner?": menu card and closing time. 4) "Email my professor I\'ll miss class": draft card, press Approve, it shows Sent (simulated). 5) "3 hours of studying": wellbeing nudge with snooze or turn off. 6) Press E: the emergency sheet; tap a button, it says Simulated - no call placed.',
      'Press Esc to come back to the slides. If the demo fails, use the video button (only shown when assets/demo-video.mp4 exists).',
    ],
  },
  {
    id: 'built', label: '7', layout: 'built', scene: 'network', target: 30,
    navTitle: "How it's built",
    kicker: "How it's built",
    title: 'Campus data in, helpful actions out',
    flow: [
      { icon: 'people', name: 'Student' },
      { icon: 'chat', name: 'Tommy AI' },
      { icon: 'cpu', name: 'AI engine' },
    ],
    connectors: ['Canvas', 'Email', 'Calendar', 'Dining', 'Events', 'Tickets', 'Safety', 'Housing', 'Laundry', 'Registrar'],
    options: [
      {
        tag: 'Option A', name: 'Claude API',
        lines: ['About $228/month, $2,741/year', '700 students · 90% Haiku / 10% Sonnet'],
      },
      {
        tag: 'Option B', name: 'Campus-owned open model (Hermes)',
        lines: ['One $6,950 computer ≈ 30 months of Option A', 'Professors and student interns train it'],
      },
    ],
    footLines: [
      { icon: 'data', text: 'Live school data keeps answers current' },
      { icon: 'lock', text: 'Canvas needs school admin approval' },
    ],
    source: 'Cost math on backup B2 (Anthropic API list prices). Hardware price: see Sources (B3).',
    notes: [
      'A student talks to Tommy AI. Tommy sends the request to an AI engine, which uses connectors to campus systems: Canvas, email, calendar, dining, events, tickets, safety, housing, laundry and the registrar.',
      'Option A uses the Claude API: about $228 a month, or $2,741 a year for 700 students, with 90% of requests on the small Haiku model and 10% on Sonnet.',
      'Option B is a campus-owned open model called Hermes on one $6,950 computer. That is about 30 months of Option A usage, and professors and student interns can train it.',
      'Either way, live school data keeps answers current. Canvas access needs approval from school admins.',
    ],
  },
  {
    id: 'business', label: '8', layout: 'business', scene: 'growth', target: 30,
    navTitle: 'Business',
    kicker: 'Business model',
    title: '$5 a semester',
    rows: [
      { icon: 'check', text: '15 of 15 students said they would pay' },
      { icon: 'ticket', text: 'General AI subscriptions: about $20/month (about $80/semester)' },
      { icon: 'people', text: '700+ students = $7,000/year' },
      { icon: 'cpu', text: 'AI usage about $2,741; $4,259 left for training team, hosting, support' },
      { icon: 'graduate', text: 'About 75% of US colleges have under 5,000 students' },
    ],
    source: 'Sources: team interviews (15 students); consumer AI plan list prices; NCES, fall 2021: 2,804 of 3,762 degree-granting institutions under 5,000 students. Details on B3.',
    notes: [
      'We charge $5 a semester. All 15 students we interviewed said they would pay that. A general AI subscription costs about $20 a month, about $80 a semester, and it knows nothing about our campus.',
      '700-plus students at $5 for two semesters is $7,000 a year. AI usage is about $2,741, which leaves $4,259 for the training team, hosting and support.',
      'And this is not just for Thomas: about 75% of US colleges have fewer than 5,000 students, so they have the same problem and no big IT team.',
    ],
  },
  {
    id: 'trust', label: '9', layout: 'columns', scene: 'shield', target: 15,
    navTitle: 'Trust and offline',
    kicker: 'Trust and offline',
    title: 'Safe by design',
    groups: [
      {
        heading: 'Trust',
        items: [
          { icon: 'hand', text: 'You approve every email and purchase' },
          { icon: 'heart', text: 'Real people for crises' },
          { icon: 'shieldCheck', text: 'Built for student-privacy rules (FERPA)' },
        ],
      },
      {
        heading: 'Connection',
        tone: 'net',
        items: [
          { icon: 'offline', text: 'Offline: schedule, reminders, contacts, map, drafts' },
          { icon: 'wifi', text: 'Needs internet: sending, tickets, live updates' },
        ],
      },
    ],
    notes: [
      'Tommy AI never acts on its own: you approve every email and purchase. For a crisis it connects you to real people. It is built for student-privacy rules like FERPA.',
      'Offline, you still get your schedule, reminders, contacts, the map and drafts. Sending, tickets and live updates need internet.',
    ],
  },
  {
    id: 'ask', label: '10', layout: 'roadmap', scene: 'road', target: 20,
    navTitle: 'Team, roadmap, ask',
    kicker: 'Roadmap and ask',
    title: 'Help us pilot Tommy AI',
    steps: [
      { name: 'Approval' },
      { name: 'Build' },
      { name: '100-student pilot', detail: 'One semester · about $131 AI usage', highlight: true },
      { name: 'Campus launch' },
      { name: 'Other colleges' },
    ],
    askTitle: 'Our ask',
    ask: ['Pilot approval', 'Canvas access', 'A faculty advisor'],
    close: 'Make campus life easy. Ask Tommy.',
    notes: [
      'Our roadmap: approval, build, then a one-semester pilot with 100 students, which costs about $131 in AI usage. Then a full campus launch, then other colleges.',
      'Our ask today: approval for the pilot, Canvas access, and a faculty advisor.',
      'Make campus life easy. Ask Tommy. Thank you!',
    ],
  },
];

export const backups = [
  {
    id: 'qa', label: 'B1', layout: 'table', scene: 'backup',
    navTitle: 'Judge Q&A',
    kicker: 'Backup',
    title: 'Judge Q&A',
    head: ['Question', 'Our answer'],
    rows: [
      ['Will students cheat?', 'Guiding questions, not answers; professors set limits'],
      ['What if it is wrong?', 'Shows its sources; refers to a real person'],
      ['Privacy?', 'Built for FERPA; students see and delete memory'],
      ['Will it act without me?', 'Never. You approve every email and purchase'],
      ['Mental-health emergencies?', 'Connects to real people right away'],
      ['Why not ChatGPT?', 'Campus data and campus actions'],
      ['Who maintains it?', 'School IT plus a professor-led student team'],
      ['Why would the school pay?', 'Support and retention, measured in a pilot'],
    ],
    notes: ['Use this table to answer judge questions quickly. Press B to cycle backup slides.'],
  },
  {
    id: 'costs', label: 'B2', layout: 'costs', scene: 'backup',
    navTitle: 'Cost math',
    kicker: 'Backup',
    title: 'AI cost math (700 students)',
    assumptions: [
      '150 requests per student per month',
      '5,000 input + 500 output tokens each',
      'Haiku 5.5: $0.10 in / $0.50 out per million tokens (prompts up to 100K)',
      'Sonnet 5.5: $2 in / $10 out per million tokens',
    ],
    head: ['Model mix', 'Per month', 'Per year'],
    rows: [
      ['All Haiku', '$79', '$945'],
      ['90% Haiku / 10% Sonnet', '$228', '$2,741'],
      ['All Sonnet', '$1,575', '$18,900'],
    ],
    highlightRow: 1,
    lines: [
      'Excludes voice, hosting and staff.',
      'Pilot: 100 students × one semester ≈ $131 of AI usage.',
    ],
    source: 'Source: Anthropic API list prices for Claude Haiku 5.5 and Claude Sonnet 5.5. Usage assumptions are team estimates.',
    notes: [
      '700 students × 150 requests = 105,000 requests a month: 525 million input tokens and 52.5 million output tokens.',
      'Haiku: 525 × $0.10 + 52.5 × $0.50 = $78.75 a month. Sonnet: 525 × $2 + 52.5 × $10 = $1,575 a month. The 90/10 mix is $228.38 a month, $2,740.50 a year.',
      'Pilot: 100 students is 1/7 of that, about $32.63 a month; a four-month semester is about $131.',
    ],
  },
  {
    id: 'sources', label: 'B3', layout: 'list', scene: 'backup',
    navTitle: 'Sources',
    kicker: 'Backup',
    title: 'Sources',
    groups: [
      {
        heading: '',
        items: [
          'Student interviews: 15 Thomas College students, conducted by the team (quotes anonymous).',
          'Campus safety: thomas.edu (Safety & Security on duty 24/7; 17 blue light call systems; Campus Safety 207-859-1399; Terrier Safe alerts).',
          'AI prices: Anthropic API list prices, Claude Haiku 5.5 and Claude Sonnet 5.5.',
          'College sizes: NCES (IPEDS), fall 2021: 2,804 of 3,762 degree-granting institutions had under 5,000 students.',
          'Consumer AI plans: published list prices of about $20/month (e.g., ChatGPT Plus, Claude Pro).',
          'Hermes computer ($6,950): team hardware quote. Vendor and date: [TBD].',
        ],
      },
    ],
    notes: ['All figures on the main slides trace back to this list.'],
  },
  {
    id: 'quotes', label: 'B4', layout: 'quotes', scene: 'backup',
    navTitle: 'Full student quotes',
    kicker: 'Backup',
    title: 'What students told us',
    quotes: [
      {
        text: "TC Tommy feels like a generic mass text, not a real helper. Like, I don't think it has any memory of our chats and it just makes awkward mistakes.",
        who: 'Thomas College student (anonymous)',
      },
      {
        text: "TC Tommy forces students into multiple-choice boxes. Making students reply with 'ONE NUMBER ONLY' shuts down real conversation. I prefer to explain my struggles in my own words not numbers.",
        who: 'Thomas College student (anonymous)',
      },
    ],
    source: 'Source: team interviews with 15 Thomas College students.',
    notes: ['Full quotes, exact words, shared with permission and kept anonymous.'],
  },
  {
    id: 'safeguards', label: 'B5', layout: 'list', scene: 'backup',
    navTitle: 'Safeguards, offline, wellbeing',
    kicker: 'Backup',
    title: 'Safeguards, offline, wellbeing',
    groups: [
      {
        heading: 'Safeguards',
        items: [
          'Every email, purchase or ticket needs your approval',
          'Shows sources; hands off to a real person when unsure',
          'Crisis words connect students to real people fast',
          'Memory is visible; students can delete it anytime',
          'Professors set academic-help limits per course',
        ],
      },
      {
        heading: 'Offline and wellbeing',
        items: [
          'Offline: schedule, reminders, contacts, map, drafts',
          'Online only: sending, tickets, live updates',
          'Wellbeing nudges are opt-in, with snooze and off',
          'iPhone screen-time access needs Apple approval and the student\'s consent',
          'We do not claim to see everything on the phone',
        ],
      },
    ],
    notes: ['Use when asked about safety, privacy or phone access.'],
  },
  {
    id: 'tests', label: 'B6', layout: 'list', scene: 'backup',
    navTitle: 'User-test results',
    kicker: 'Backup',
    title: 'User-test results',
    groups: [
      {
        heading: 'Prototype tests',
        items: [
          'Students tested: [TBD]',
          'Finished the demo tasks: [TBD]',
          'Would use weekly: [TBD]',
          'Wanted more interaction than TC Tommy: [TBD] of 15',
          'Top feedback: [TBD]',
        ],
      },
    ],
    notes: ['Fill in after pilot testing. Do not present numbers until they are measured.'],
  },
];
