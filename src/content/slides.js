// Placeholder content (stage 1). Full copy arrives in stage 2.
export const slides = Array.from({ length: 10 }, (_, i) => ({
  id: `s${i + 1}`, label: String(i + 1), layout: 'bullets', scene: 'campus', target: 20,
  kicker: 'Tommy AI', title: `Slide ${i + 1}`, items: [{ icon: 'chat', text: 'Content coming in stage 2' }], notes: ['TBD'],
}));
export const backups = [];
