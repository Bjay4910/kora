// ============================================================================
// ALL SLIDE COPY LIVES HERE. Edit text freely; layouts read these fields.
//   target  = seconds you plan to spend on the slide (timer, key T)
//   notes   = speaker notes (key N); each string is a paragraph
//   source  = small footer citation shown on the slide
//   scene   = which 3D vignette the camera flies to (src/three/scenes)
// Product name and taglines: src/content/brand.js.
// College-specific facts: src/data/campus.js.
// Rules: 6x6 on main slides. Never put placeholder text on a slide; leave
// optional data out until it is known (npm run verify checks this).
// ============================================================================
import { brand } from './brand.js';
import { campus } from '../data/campus.js';

const K = brand.name;
const BOT = campus.existingBot;
const student = `${campus.name} student (anonymous)`;

export const team = ['Barnabas James Gyampoh', 'Bismark Akoto'];

export const slides = [
  {
    id: 'hook', label: '1', layout: 'hook', scene: 'campus', target: 15,
    navTitle: 'Hook',
    title: K,
    tagline: brand.tagline,
    subtitle: brand.subtitle,
    line: 'Homework. Dinner. Laundry. Emergencies.',
    notes: [
      'What if one chat could help with homework, dinner and emergencies?',
      `We're Barnabas and Bismark, and this is ${K}. Ask once. Get it done.`,
    ],
  },
  {
    id: 'problem', label: '2', layout: 'pain', scene: 'problem', target: 30,
    navTitle: 'Problem',
    kicker: 'The problem',
    title: 'Too many apps.\nOne overwhelmed campus.',
    items: [
      { icon: 'book', text: "Checking Canvas just to see what's due" },
      { icon: 'clock', text: 'A separate app for laundry timers' },
      { icon: 'food', text: `Searching ${campus.website} for dining hall, Dog Pound or mailroom hours` },
      { icon: 'phone', text: 'Hunting through contacts for the security number' },
      { icon: 'inbox', text: 'Back from Thanksgiving break to thousands of emails' },
    ],
    caption: "One student's inbox. 4,432 unread.",
    close: "Students shouldn't need five apps to run one day.",
    notes: [
      'Campus life is spread across too many apps.',
      `You check Canvas just to see what's due. Laundry timers live in a separate app. Dining hall, Dog Pound and mailroom hours mean searching the ${campus.name} website. In a scare, you hunt through your contacts for the security number instead of pressing one key to be put through to security.`,
      'And after Thanksgiving break, this is one real inbox: 4,432 unread emails.',
      "Students shouldn't need five apps to run one day.",
    ],
  },
  {
    id: 'meet', label: '3', layout: 'bullets', scene: 'meet', target: 20,
    navTitle: `Meet ${K}`,
    kicker: `Meet ${K}`,
    title: `Meet ${K}.\nAsk once, get it done.`,
    items: [
      { icon: 'mic', text: 'Talk in your own words, text or voice' },
      { icon: 'memory', text: 'Remembers you; you control memory' },
      { icon: 'data', text: 'Uses live campus data' },
      { icon: 'hand', text: 'Acts, with your approval' },
      { icon: 'inbox', text: 'Summarize my emails: catch up in seconds' },
    ],
    notes: [
      `${K} is one assistant that gets things done, for anyone with a school email.`,
      'You talk in your own words, by text or voice. It remembers past chats, and you can see and delete that memory. It uses live campus data, so answers are current. It can take action, like drafting an email, but only after you approve. And "Summarize my emails" turns a full inbox into the few things that matter, in seconds.',
    ],
  },
  {
    id: 'everything', label: '4', layout: 'islands', scene: 'islands', target: 25,
    navTitle: 'Everything on campus',
    kicker: 'One chat, whole campus',
    title: 'Everything on campus',
    islands: [
      { icon: 'graduate', name: 'Academics', detail: 'Canvas help with guiding questions, exam prep, deadlines' },
      { icon: 'food', name: 'Daily life', detail: 'Dining, laundry, rides and shuttles, alarms, map' },
      { icon: 'desk', name: 'Student services', detail: 'Advising, billing, health, IT, registrar' },
      { icon: 'home', name: 'Housing', detail: 'Room search, repairs' },
      { icon: 'ticket', name: 'Community', detail: 'Events, tickets, clubs, athletics, jobs' },
      { icon: 'people', name: 'People', detail: 'Professors, staff, international and new students' },
    ],
    extraTag: 'Opt-in',
    extra: 'Wellbeing reminders: study, water and rest nudges',
    notes: [
      `${K} covers six areas of campus life in one place.`,
      'Academics: Canvas help that asks guiding questions instead of handing out answers, exam prep and deadlines. Daily life: dining, laundry, ride and shuttle requests, alarms and the map. Student services: advising, billing, health, IT and the registrar. Housing: room search and repair requests. Community: events, tickets, clubs, athletics and jobs. And people: finding professors and staff, with extra help for international and new students.',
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
      { icon: 'phone', text: `Call Campus Safety ${campus.campusSafetyPhone}` },
      { icon: 'phone', text: 'Call 911' },
      { icon: 'mail', text: 'Email' },
    ],
    alerts: `Official alerts: snow, closures, fire (via ${campus.alertSystem})`,
    source: `${campus.safetyHours}; ${campus.blueLights} blue light call systems (${campus.website})`,
    notes: [
      'In an emergency, nobody should have to type. One tap, or the E key, opens the emergency sheet: call Campus Safety, call 911, or send an email.',
      `${K} also passes along official alerts like snow days, closures and fire alerts from ${campus.alertSystem}.`,
      'Note: in this prototype every call is simulated. Nothing dials.',
    ],
  },
  {
    id: 'demo', label: '6', layout: 'demo', scene: 'demo', target: 60,
    navTitle: 'Live demo',
    kicker: 'Live demo',
    title: 'Meet Alex',
    lines: ['A sample user, one busy day'],
    label2: brand.demoLabel,
    notes: [
      'Press D or click the phone to launch. Press Enter to run each highlighted suggestion (about 45 seconds):',
      `1) "Hi ${K}". 2) "I'm behind on econ homework and stressed": it remembers last week and asks a guiding question instead of giving the answer. 3) "What's for dinner?": menu card and closing time. 4) "Summarize my emails": three bullets from a full inbox (a deadline, a dining change, a shuttle update). 5) "Email my professor I'll miss class": a draft to Prof. Cragen, press Approve, it shows Sent (simulated). 6) "3 hours of studying": wellbeing nudge with snooze or turn off.`,
      `7) Airplane mode on: "What's due this week?" answers from the saved schedule; "Email my professor" shows Queued - will send when you're online; airplane mode off shows Sent (simulated). 8) "No data? Text ${K}": SMS thread for dining hours and the campus safety number. 9) Press E: the emergency sheet; tap a button, it says Simulated - no call placed.`,
      'Press Esc to come back to the slides. If the demo fails, use the video button (only shown when assets/demo-video.mp4 exists).',
    ],
  },
  {
    id: 'built', label: '7', layout: 'built', scene: 'network', target: 25,
    navTitle: "How it's built",
    kicker: "How it's built",
    title: 'Campus data in, helpful actions out',
    subLines: [
      { icon: 'people', text: 'Anyone with a school email: students and staff.' },
      { icon: 'bus', text: 'Request a campus ride or shuttle in one message.' },
    ],
    flow: [
      { icon: 'people', name: 'User' },
      { icon: 'chat', name: K },
      { icon: 'cpu', name: 'AI engine' },
    ],
    connectors: ['Canvas', 'Email', 'Calendar', 'Dining', 'Events', 'Tickets', 'Safety', 'Housing', 'Laundry', 'Registrar', 'Rides / shuttle requests'],
    options: [
      {
        tag: 'Option A', name: 'Claude API',
        lines: ['About $228/month, $2,741/year', `${campus.studentCountNum} students · 90% Haiku / 10% Sonnet`],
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
    source: 'Cost math on backup B2 (Claude API list prices). Hardware price: see Sources (B3).',
    notes: [
      `A user talks to ${K}: anyone with a school email, students and staff. ${K} sends the request to an AI engine, which uses connectors to campus systems: Canvas, email, calendar, dining, events, tickets, safety, housing, laundry, the registrar, and rides and shuttle requests.`,
      'Request a campus ride or shuttle in one message.',
      `Option A uses the Claude API: about $228 a month, or $2,741 a year for ${campus.studentCountNum} students, with 90% of requests on the small Haiku model and 10% on Sonnet.`,
      'Option B is a campus-owned open model called Hermes on one $6,950 computer. That is about 30 months of Option A usage, and professors and student interns can train it. It also runs without internet for students on the campus network.',
      'Either way, live school data keeps answers current. Canvas access needs approval from school admins.',
    ],
  },
  {
    id: 'business', label: '8', layout: 'business', scene: 'growth', target: 25,
    navTitle: 'Business',
    kicker: 'Business model',
    title: '$5 a semester',
    rows: [
      { icon: 'check', text: '15 of 15 students said they would pay' },
      { icon: 'ticket', text: 'General AI subscriptions: about $20/month' },
      { icon: 'people', text: `${campus.studentCount} students × $10/year = $7,000` },
      { icon: 'cpu', text: 'AI usage: about $2,741 a year' },
      { icon: 'graduate', text: 'Left for training and support: $4,259' },
    ],
    source: 'About 75% of US colleges have under 5,000 students (NCES, fall 2021: 2,804 of 3,762 degree-granting institutions). Interviews: 15 students. Details on B3.',
    notes: [
      'We charge $5 a semester. All 15 students we interviewed said they would pay that. A general AI subscription costs about $20 a month, and it knows nothing about our campus.',
      `${campus.studentCount} students at $5 for two semesters is $7,000 a year. AI usage is about $2,741, which leaves $4,259 for training and support.`,
      `And this is not just for ${campus.shortName}: about 75% of US colleges have fewer than 5,000 students, so they have the same problem and no big IT team.`,
    ],
  },
  {
    id: 'trust', label: '9', layout: 'columns', scene: 'shield', target: 15,
    navTitle: 'Always there',
    kicker: 'Trust and offline',
    title: 'Always there',
    groups: [
      {
        heading: 'Trust',
        items: [
          { icon: 'hand', text: 'You approve every email and purchase' },
          { icon: 'heart', text: 'Real people for crises' },
        ],
      },
      {
        heading: 'Offline',
        tone: 'net',
        items: [
          { icon: 'offline', text: 'Works offline: schedule, alarms, contacts' },
          { icon: 'outbox', text: 'Actions queue, then sync online' },
          { icon: 'sms', text: `No data? Text ${K}` },
          { icon: 'cpu', text: 'Campus-hosted AI works without internet' },
        ],
      },
    ],
    notes: [
      `${K} never acts on its own: you approve every email and purchase. For a crisis it connects you to real people.`,
      `Offline, your schedule, alarms and contacts still work. Emails and requests you approve wait in an outbox and send when you are back online. With no data at all, you can text ${K}. And the campus-hosted model runs without internet on the campus network. Details on backup B5.`,
    ],
  },
  {
    id: 'wish', label: '10', layout: 'bot', scene: 'problem', target: 20,
    navTitle: `What students wish ${BOT} could be`,
    kicker: 'What students told us',
    title: `What students told us they wish ${BOT} could be`,
    lines: ['15 students interviewed', '15 of 15 would pay $5 a semester'],
    quotes: [
      { text: `${BOT} feels like a generic mass text, not a real helper.`, who: student },
      { text: 'I prefer to explain my struggles in my own words not numbers.', who: student },
    ],
    source: `Source: team interviews with 15 ${campus.name} students. Full quotes on backup B4.`,
    notes: [
      `Here is the evidence. Today the college reaches students through ${BOT}, a text check-in bot. It asks good questions, but students can only answer with ONE NUMBER ONLY.`,
      `We interviewed 15 students. Most said ${BOT} is too text-based and too limited, and all 15 said they would pay $5 a semester for something better.`,
      `One student said: "${BOT} feels like a generic mass text, not a real helper." Another said: "I prefer to explain my struggles in my own words, not numbers." ${K} is what they wish ${BOT} could be.`,
    ],
  },
  {
    id: 'ask', label: '11', layout: 'roadmap', scene: 'road', target: 20,
    navTitle: 'Team, roadmap, ask',
    kicker: 'Roadmap and ask',
    title: `Help us pilot ${K}`,
    steps: [
      { name: 'Approval' },
      { name: 'Build' },
      { name: 'Pilot', highlight: true },
      { name: 'Campus launch' },
      { name: 'Other colleges' },
    ],
    pilot: 'Pilot: 100 students, one semester. AI usage cost: about $131.',
    askTitle: 'Our ask',
    ask: ['Pilot approval', 'Canvas access', 'A faculty advisor'],
    teamTitle: `Team ${K}`,
    close: brand.close,
    notes: [
      'Our roadmap: approval, build, then a one-semester pilot with 100 students. The AI usage for that pilot costs about $131. Then a full campus launch, then other colleges.',
      'Our ask today: approval for the pilot, Canvas access, and a faculty advisor.',
      `${brand.close} Thank you!`,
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
      ['What if it is wrong?', 'Designed to show its sources and refer to a real person'],
      ['Privacy?', 'Designed with FERPA in mind; school privacy review before real data; students see and delete memory'],
      ['Will it act without me?', 'Never. You approve every email and purchase'],
      ['Mental-health emergencies?', 'Connects to real people right away'],
      ['No internet?', 'Offline-first, outbox, SMS; details on B5'],
      ['Why not ChatGPT?', 'Campus data and campus actions'],
      ['Who maintains it?', 'School IT plus a professor-led student team'],
    ],
    notes: [
      'Use this table to answer judge questions quickly. Press B to cycle backup slides.',
      'Why would the school pay? Support and retention, measured in the pilot.',
      `Only for students? No: anyone with a school email can use ${K}, students and staff. The $5 fee and the cost math are per student.`,
    ],
  },
  {
    id: 'costs', label: 'B2', layout: 'costs', scene: 'backup',
    navTitle: 'Cost math',
    kicker: 'Backup',
    title: `AI cost math (${campus.studentCountNum} students)`,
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
      'Pilot: 150 requests per student per month × (5,000 input + 500 output tokens), 90% Haiku / 10% Sonnet = about $0.33 per student per month × 100 students × 4 months = about $131.',
      'These are estimates of what the AI costs to run, not a fee. Excludes voice, hosting and staff. SMS service cost not included.',
    ],
    source: 'Source: platform.claude.com pricing page (Claude Haiku 5.5, Claude Sonnet 5.5). Usage assumptions are team estimates.',
    notes: [
      `${campus.studentCountNum} students × 150 requests = 105,000 requests a month: 525 million input tokens and 52.5 million output tokens.`,
      'Haiku: 525 × $0.10 + 52.5 × $0.50 = $78.75 a month. Sonnet: 525 × $2 + 52.5 × $10 = $1,575 a month. The 90/10 mix is $228.38 a month, $2,740.50 a year.',
      'Per student per month: Haiku $0.1125, Sonnet $2.25, 90/10 mix $0.326. Pilot: $0.326 × 100 students × 4 months = $130.50, about $131.',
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
          `Student interviews: 15 ${campus.name} students, conducted by the team (quotes anonymous).`,
          '$6,950: NVIDIA Marketplace listing for the 128 GB DGX Spark, reported by ServeTheHome, Oct 3, 2026.',
          'Claude prices: platform.claude.com pricing page (Claude Haiku 5.5, Claude Sonnet 5.5).',
          `${campus.studentCount} students: ${campus.sources.students}.`,
          `Safety facts: ${campus.sources.safety} (${campus.safetyHours}; ${campus.blueLights} blue light call systems; Campus Safety ${campus.campusSafetyPhone}).`,
          '75%: NCES, fall 2021 (2,804 of 3,762 degree-granting institutions had under 5,000 students).',
          '$20/month: typical consumer AI subscription list price.',
        ],
      },
    ],
    notes: ['All figures on the main slides trace back to this list.', 'Confirm the $20/month consumer AI subscription list price before presenting.'],
  },
  {
    id: 'quotes', label: 'B4', layout: 'quotes', scene: 'backup',
    navTitle: 'Full student quotes',
    kicker: 'Backup',
    title: 'What students told us',
    quotes: [
      {
        text: `${BOT} feels like a generic mass text, not a real helper. Like, I don't think it has any memory of our chats and it just makes awkward mistakes.`,
        who: student,
      },
      {
        text: `${BOT} forces students into multiple-choice boxes. Making students reply with 'ONE NUMBER ONLY' shuts down real conversation. I prefer to explain my struggles in my own words not numbers.`,
        who: student,
      },
    ],
    source: `Source: team interviews with 15 ${campus.name} students.`,
    notes: ['Full quotes, exact words, shared with permission and kept anonymous.'],
  },
  {
    id: 'offline', label: 'B5', layout: 'list', scene: 'backup',
    navTitle: 'Offline and wellbeing',
    kicker: 'Backup',
    title: `How ${K} works without internet`,
    groups: [
      {
        heading: 'On the phone',
        items: [
          'Offline-first: schedule, alarms, contacts, map, notes and the last-synced dining menu (shown with its sync date) are stored on the device.',
          'Outbox: emails and requests queue offline and send after reconnecting, once the user has approved them.',
          `SMS fallback: text ${K} over the cellular network with no Wi-Fi or data. Needs a text-messaging service (cost not included in estimates).`,
          'Emergency calls never queue: they dial directly.',
        ],
      },
      {
        heading: 'AI options and wellbeing',
        items: [
          'Option B: a campus-hosted Hermes model runs without internet for students on the campus network. A small on-device model is a further option.',
          'Option A (Claude API) needs internet, so its offline protection is offline-first storage, the outbox and SMS.',
          'These are design commitments for the pilot.',
          "Wellbeing: iPhone screen-time access needs Apple approval and the user's consent. We do not claim to see everything on the phone.",
        ],
      },
    ],
    notes: ['Use when asked about offline use, safety, privacy or phone access.', 'Safeguards (approval, sources, crisis handoff, memory control, professor limits) are on B1.'],
  },
  {
    id: 'evidence', label: 'B6', layout: 'evidence', scene: 'backup',
    navTitle: 'Student evidence',
    kicker: 'Backup',
    title: 'Student evidence',
    stats: [
      { icon: 'people', text: '15 students interviewed' },
      { icon: 'check', text: '15 of 15 said they would pay $5 a semester' },
      { icon: 'chat', text: `Most said ${BOT} is too text-based and limited` },
    ],
    quotes: [
      { text: `${BOT} feels like a generic mass text, not a real helper.`, who: student },
      { text: 'I prefer to explain my struggles in my own words not numbers.', who: student },
    ],
    resultsTitle: 'Prototype test results',
    source: `Source: team interviews with 15 ${campus.name} students.`,
    notes: ['Only measured numbers are shown. Fill in src/content/testResults.js after prototype testing and the results panel appears here.'],
  },
];
