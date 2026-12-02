// ============================================================================
// EVERYTHING SPECIFIC TO ONE COLLEGE LIVES HERE.
// To pitch Kora to another college, edit this file only.
// `sample` is fake demo data (fake student, menu, professor). No real student data.
// ============================================================================

export const campus = {
  name: 'Thomas College',
  shortName: 'Thomas',
  eventName: 'Thomas College Innovation Challenge',
  studentCount: '700+', // shown on slides
  studentCountNum: 700, // used in the cost math
  existingBot: 'TC Tommy', // the college's current text check-in bot
  campusSafetyPhone: '207-859-1399', // displayed only; never dialed
  alertSystem: 'Terrier Safe',
  blueLights: 17,
  safetyHours: 'Safety & Security on duty 24/7',
  website: 'thomas.edu',
  sources: {
    students: 'thomas.edu press release, September 2026',
    safety: 'thomas.edu Resources for Families and the Terrier Safe page',
  },
};

export const sample = {
  student: { name: 'Alex', year: 'Sophomore' },

  memory: [
    { id: 'm1', text: 'ECON 201: supply and demand graphs felt tricky (last Tuesday)' },
    { id: 'm2', text: 'Prefers study reminders after 7 pm' },
    { id: 'm3', text: 'Vegetarian dinner options' },
  ],

  course: {
    code: 'ECON 201',
    assignment: 'Problem Set 4',
    due: 'Thursday 11:59 pm',
    professor: 'Prof. Rivera (sample)',
    professorEmail: 'rivera@example.edu',
  },

  // Saved on the phone, so it answers in airplane mode.
  schedule: [
    { time: 'Tue 9:30 am', what: 'ECON 201 lecture' },
    { time: 'Wed 1:00 pm', what: 'Writing Center appointment' },
    { time: 'Thu 11:59 pm', what: 'ECON 201 Problem Set 4 due' },
  ],

  dining: {
    place: 'Dining Hall (sample)',
    meal: 'Dinner',
    hours: '4:30 - 7:30 pm',
    closesAt: '7:30 pm',
    minutesLeft: 48,
    lastSynced: 'today 4:15 pm',
    items: [
      { name: 'Pasta bar with marinara', tag: 'Vegetarian' },
      { name: 'Grilled chicken and rice', tag: '' },
      { name: 'Lentil soup', tag: 'Vegan' },
      { name: 'Salad bar', tag: 'Vegetarian' },
    ],
  },

  laundry: { hall: 'Sample Hall', washersFree: 2, dryersFree: 1 },

  events: [
    { name: 'Basketball home game (sample)', time: '7:00 pm' },
    { name: 'Open mic night (sample)', time: '8:30 pm' },
  ],

  safetyAlert: 'Snow: campus opens at 10 am tomorrow (sample alert via Terrier Safe)',
};

export const emailDraft = {
  to: `${sample.course.professor} <${sample.course.professorEmail}>`,
  subject: `Missing class Thursday - ${sample.course.code}`,
  body:
    'Hi Professor Rivera,\n\nI will not be able to attend class on Thursday. I will review the slides and get notes from a classmate. Could I stop by office hours on Friday?\n\nThank you,\nAlex',
};
