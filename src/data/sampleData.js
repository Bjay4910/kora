// ============================================================================
// SAMPLE DATA ONLY. Fake student, fake professor, fake menu.
// Nothing here is real student data. Edit freely for the demo.
// ============================================================================

export const student = { name: 'Alex', year: 'Sophomore' };

export const label = 'Prototype demo - sample data - simulated actions';

export const memory = [
  { id: 'm1', text: 'ECON 201: supply and demand graphs felt tricky (last Tuesday)' },
  { id: 'm2', text: 'Prefers study reminders after 7 pm' },
  { id: 'm3', text: 'Vegetarian dinner options' },
];

export const course = {
  code: 'ECON 201',
  assignment: 'Problem Set 4',
  due: 'Thursday 11:59 pm',
  professor: 'Prof. Rivera (sample)',
  professorEmail: 'rivera@example.edu',
};

export const dining = {
  place: 'Dining Hall (sample)',
  meal: 'Dinner',
  hours: '4:30 - 7:30 pm',
  closesAt: '7:30 pm',
  minutesLeft: 48,
  items: [
    { name: 'Pasta bar with marinara', tag: 'Vegetarian' },
    { name: 'Grilled chicken and rice', tag: '' },
    { name: 'Lentil soup', tag: 'Vegan' },
    { name: 'Salad bar', tag: 'Vegetarian' },
  ],
};

export const emailDraft = {
  to: `${course.professor} <${course.professorEmail}>`,
  subject: `Missing class Thursday - ${course.code}`,
  body:
    'Hi Professor Rivera,\n\nI will not be able to attend class on Thursday. I will review the slides and get notes from a classmate. Could I stop by office hours on Friday?\n\nThank you,\nAlex',
};

export const laundry = { hall: 'Sample Hall', washersFree: 2, dryersFree: 1 };

export const events = [
  { name: 'Basketball home game (sample)', time: '7:00 pm' },
  { name: 'Open mic night (sample)', time: '8:30 pm' },
];

export const safety = {
  campusSafetyPhone: '207-859-1399', // displayed only; never dialed
  alert: 'Snow: campus opens at 10 am tomorrow (sample alert via Terrier Safe)',
};

// Data panel beside the phone: which sample sources each answer used.
export const sources = [
  { id: 'memory', name: 'Memory (yours to manage)' },
  { id: 'canvas', name: 'Canvas (sample)' },
  { id: 'dining', name: 'Dining menu (sample)' },
  { id: 'email', name: 'Email (simulated)' },
  { id: 'calendar', name: 'Calendar (sample)' },
  { id: 'wellbeing', name: 'Wellbeing nudges (opt-in)' },
  { id: 'safety', name: 'Campus safety (simulated)' },
];
