// Simulated Kora chat demo. No backend, no network, nothing dials, texts or sends.
import { sample as S, emailDraft, campus } from '../data/campus.js';
import { brand } from '../content/brand.js';
import { esc, logo, fitStage, isTypingTarget, prefersReducedMotion } from '../deck/util.js';
import { icon } from '../deck/icons.js';

const K = brand.name;
const EMAIL_TEXT = "Email my professor I'll miss class";
const SUMMARY_TEXT = 'Summarize my emails';

// Suggestions, in demo order. `online` chips show only online, `offline` chips only in airplane mode.
const CHIPS = [
  { id: 'hi', label: `Hi ${K}`, send: `Hi ${K}`, online: true },
  { id: 'econ', label: 'Behind on econ + stressed', send: "I'm behind on econ homework and stressed", online: true },
  { id: 'dining', label: "What's for dinner?", send: "What's for dinner tonight?", online: true },
  { id: 'summary', label: SUMMARY_TEXT, send: SUMMARY_TEXT, online: true },
  { id: 'email', label: EMAIL_TEXT, send: EMAIL_TEXT, online: true },
  { id: 'study', label: '3 hours of studying', event: 'study', online: true },
  { id: 'plane-on', label: 'Turn on airplane mode', event: 'plane', online: true },
  { id: 'due', label: "What's due this week?", send: "What's due this week?", offline: true },
  { id: 'email-q', label: EMAIL_TEXT, send: EMAIL_TEXT, offline: true },
  { id: 'plane-off', label: 'Turn off airplane mode', event: 'plane', offline: true },
  { id: 'sms', label: `No data? Text ${K}`, event: 'sms' },
  { id: 'sos', label: 'Emergency', event: 'sos', danger: true },
];
const SMS_CHIPS = [
  { id: 'dining', label: 'dining hours' },
  { id: 'safety', label: 'campus safety number' },
];
const VOICE_SCRIPT = ["I'm behind on econ homework and stressed", "What's for dinner tonight?", EMAIL_TEXT, `Hi ${K}`];

const SOURCES = [
  { id: 'memory', name: 'Memory (yours to manage)' },
  { id: 'canvas', name: 'Canvas (sample)' },
  { id: 'dining', name: 'Dining menu (sample)' },
  { id: 'email', name: 'Email (simulated)' },
  { id: 'inbox', name: 'Inbox (sample)' },
  { id: 'calendar', name: 'Calendar (sample)' },
  { id: 'wellbeing', name: 'Wellbeing nudges (opt-in)' },
  { id: 'device', name: 'Saved on this phone (offline)' },
  { id: 'outbox', name: 'Outbox (sends when online)' },
  { id: 'sms', name: 'SMS (simulated)' },
  { id: 'safety', name: 'Campus safety (simulated)' },
];

const RX = {
  reset: /^\s*reset\s*$/,
  emergency: /\b(emergency|unsafe|danger|fire|hurt|injured|911|attack|help me now)\b/,
  study: /((\d+|three|two|four)\s*(hours?|hrs?)\b.*stud)|(stud\w*.*\b(\d+|three|two|four)\s*(hours?|hrs?)\b)/,
  greeting: /^\s*(hi|hello|hey|yo|hiya|good (morning|afternoon|evening))\b/,
  econ: /\b(econ|economics|homework|behind|problem set|assignment|stress|stressed|overwhelmed)\b/,
  answer: /\b(just (give|tell)|the answer|solve it|do it for me)\b/,
  left: /\b(left|decrease|decreases|down|less|shrinks?|falls?|drops?|lower)\b/,
  up: /\b(up|rise|rises|increase|increases|higher|more expensive|goes up)\b/,
  dining: /\b(dinner|lunch|breakfast|dining|food|menu|eat|hungry|cafeteria)\b/,
  summary: /\b(summari[sz]e|summary|catch me up|inbox|unread)\b/,
  email: /\b(email|e-mail|professor|miss class|missing class|absent)\b/,
  laundry: /\b(laundry|washer|washers|dryer|dryers)\b/,
  events: /\b(events?|tonight|game|club|happening)\b/,
  schedule: /\b(due|deadline|deadlines|schedule|classes|calendar|this week)\b/,
  thanks: /\b(thanks|thank you|thx|ty)\b/,
  memory: /\b(memory|remember|forget)\b/,
  smsSafety: /\b(safety|security|police|number)\b/,
  smsDining: /\b(dining|dinner|food|hours|menu|eat)\b/,
};

export function createDemo({ onClose } = {}) {
  const reduced = prefersReducedMotion();
  const delay = reduced ? 120 : 550;
  let root = null;
  let state;
  let timers = [];
  let lastFocus = null;
  let standaloneMode = false;

  const fresh = () => ({
    used: new Set(),
    smsUsed: new Set(),
    econStep: 0,
    memory: S.memory.map((m) => ({ ...m })),
    memoryOn: true,
    nudges: true,
    voiceIdx: 0,
    busy: false,
    offline: false,
    outbox: [],
  });

  function later(fn, ms) {
    const t = setTimeout(fn, ms);
    timers.push(t);
    return t;
  }

  // ---------- DOM ----------
  function build(standalone) {
    root = document.createElement('div');
    root.className = 'demo-layer';
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-label', `${K} simulated demo`);
    root.innerHTML = `
      <div class="stage demo-stage">
        <aside class="demo-side">
          <div class="kicker">Live prototype</div>
          <h2>${esc(K)} demo</h2>
          <p class="demo-pill">${esc(brand.demoLabel)}</p>
          <ol class="demo-steps">
            <li>Say hi</li>
            <li>Econ stress: memory + guiding questions</li>
            <li>Dinner: menu and closing time</li>
            <li>Summarize my emails: 3 bullets</li>
            <li>Email professor: approve first</li>
            <li>3 hours of studying: wellbeing nudge</li>
            <li>Airplane mode: saved schedule, queued email</li>
            <li>No data? Text ${esc(K)} (SMS)</li>
            <li>Press <kbd>E</kbd>: emergency sheet</li>
          </ol>
          <p class="demo-keys"><kbd>Enter</kbd> next suggestion · <kbd>Tab</kbd> move · <kbd>E</kbd> emergency · <kbd>Esc</kbd> ${standalone ? 'slides' : 'back to slides'}</p>
          <div class="demo-side-btns">
            <button class="dbtn" data-do="reset">${icon('arrow')}<span>Reset demo</span></button>
            <button class="dbtn ghost" data-do="close">${standalone ? 'Open pitch slides' : 'Back to slides'}</button>
          </div>
        </aside>

        <div class="phone-frame">
          <div class="pf-notch"></div>
          <div class="pf-status">
            <span>7:02 PM</span>
            <span class="pf-net">
              <span class="net-label">5G</span>
              <button type="button" class="pf-plane" data-do="plane" aria-pressed="false" aria-label="Airplane mode (simulated)">${icon('plane')}<span class="sw"></span></button>
            </span>
          </div>
          <header class="pf-head">
            ${logo(40)}
            <div class="pf-title"><b>${esc(K)}</b><small>Campus assistant</small></div>
            <button class="pf-icon" data-do="memory" aria-label="Manage memory">${icon('memory')}</button>
            <button class="pf-sos" data-do="sos" aria-label="Emergency (simulated)">SOS</button>
          </header>
          <div class="pf-label" role="note">${esc(brand.demoLabel)}</div>
          <div class="pf-offline" role="status">${icon('offline')}<span>Offline: using saved data</span><button class="link" data-do="sms">No data? Text ${esc(K)}</button></div>
          <div class="pf-log" role="log" aria-live="polite" aria-label="Conversation"></div>
          <div class="pf-chips" role="group" aria-label="Suggestions"></div>
          <form class="pf-input" autocomplete="off">
            <button type="button" class="pf-mic" data-do="mic" aria-label="Voice input (simulated)">${icon('mic')}</button>
            <div class="pf-field">
              <input type="text" aria-label="Message ${esc(K)}" placeholder="Message ${esc(K)}…" />
              <div class="pf-wave" aria-hidden="true">${'<i></i>'.repeat(14)}<span>Listening… (simulated)</span></div>
            </div>
            <button type="submit" class="pf-send" aria-label="Send">${icon('arrow')}</button>
          </form>
          <div class="pf-sheet" data-sheet="sos" hidden></div>
          <div class="pf-sheet" data-sheet="memory" hidden></div>
          <div class="pf-sheet" data-sheet="sms" hidden></div>
        </div>

        <aside class="demo-data" aria-label="Sample data sources">
          <h3>Data ${esc(K)} used</h3>
          <ul>${SOURCES.map((s) => `<li data-src="${s.id}"><span class="dot"></span>${esc(s.name)}</li>`).join('')}</ul>
          <p>All data is fake sample data. Actions are simulated: nothing is sent, texted or dialed.</p>
        </aside>
      </div>`;
    document.body.appendChild(root);
    root.addEventListener('click', onClick);
    root.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = e.target.querySelector('input');
      const v = input.value.trim();
      if (!v) return;
      if (e.target.classList.contains('sms-input')) {
        input.value = '';
        return smsSays(v);
      }
      if (state.busy) return;
      input.value = '';
      userSays(v);
    });
    fitStage(root.querySelector('.demo-stage'));
  }

  const log = () => root.querySelector('.pf-log');
  function scroll(el = log()) {
    el.scrollTop = el.scrollHeight;
  }
  function add(html, cls, box = log()) {
    root.querySelector('.pf-empty')?.remove();
    const el = document.createElement('div');
    el.className = `msg ${cls}`;
    el.innerHTML = html;
    box.appendChild(el);
    scroll(box);
    return el;
  }
  const userBubble = (t) => add(esc(t), 'u');
  function divider(t) {
    add(`<span>${esc(t)}</span>`, 'divider');
  }
  function markSources(ids = []) {
    root.querySelectorAll('.demo-data li').forEach((li) => li.classList.toggle('on', ids.includes(li.dataset.src)));
  }

  // Kora replies after a short typing indicator. parts: array of html strings or functions.
  function kora(parts, { sources = [], after } = {}) {
    state.busy = true;
    root.dataset.busy = '1';
    const typing = add('<i></i><i></i><i></i>', 't typing');
    typing.setAttribute('aria-label', `${K} is typing`);
    let i = 0;
    const next = () => {
      if (i === 0) typing.remove();
      if (i < parts.length) {
        const p = parts[i++];
        const el = typeof p === 'function' ? p() : add(p, 't');
        el?.classList.add('in');
        later(next, delay * 0.5);
      } else {
        state.busy = false;
        root.dataset.busy = '0';
        markSources(sources);
        renderChips();
        after?.();
      }
    };
    later(next, delay);
  }

  // ---------- chips ----------
  const fits = (c) => !(c.online && state.offline) && !(c.offline && !state.offline);
  function renderChips() {
    const box = root.querySelector('.pf-chips');
    // hide suggestions already used (Emergency stays); show all again once everything is done
    let chips = CHIPS.filter((c) => fits(c) && (c.id === 'sos' || !state.used.has(c.id)));
    if (chips.length === 1) chips = CHIPS.filter(fits);
    if (state.econStep === 1) chips = [{ id: 'e1', label: 'Supply shifts left', send: 'Supply shifts left', ctx: true }, ...chips];
    if (state.econStep === 2) chips = [{ id: 'e2', label: 'Price goes up', send: 'The price goes up', ctx: true }, ...chips];
    box.innerHTML = chips
      .map((c) => `<button type="button" class="chip ${c.danger ? 'danger' : ''} ${state.used.has(c.id) ? 'used' : ''} ${c.ctx ? 'ctx' : ''}" data-chip="${c.id}">${state.used.has(c.id) ? icon('check') : ''}${esc(c.label)}</button>`)
      .join('');
    box._chips = chips;
  }
  function focusNextChip() {
    if (!root) return;
    if (smsOpen()) return focusNextSms();
    if (anySheetOpen()) return;
    const btns = [...root.querySelectorAll('.pf-chips .chip')];
    const target = btns.find((b) => b.classList.contains('ctx')) || btns.find((b) => !b.classList.contains('used')) || btns[0];
    target?.focus({ preventScroll: true });
  }

  // ---------- intents ----------
  function userSays(text) {
    userBubble(text);
    respond(text);
  }

  function respond(text) {
    const t = text.toLowerCase();
    if (RX.reset.test(t)) return reset();
    if (RX.emergency.test(t)) {
      return kora(['I can connect you to help right now.'], { sources: ['safety'], after: () => openSos() });
    }
    if (RX.study.test(t)) return studyNudge();
    if (state.offline) return respondOffline(t);
    if (state.econStep && RX.answer.test(t)) {
      return kora([`Your professor set ${esc(S.course.code)} to <b>guide mode</b>, so I won't hand out graded answers. You're close though: think about what happens when there are fewer oranges to sell.`], { sources: ['canvas'] });
    }
    if (state.econStep === 1) {
      if (RX.left.test(t)) {
        state.econStep = 2;
        state.used.add('e1');
        return kora(['Exactly, supply shifts left. 👏', 'Next step: with fewer oranges for sale and the same demand, what happens to the <b>price</b>?'], { sources: ['canvas'], after: focusNextChip });
      }
      if (!RX.greeting.test(t) && !RX.dining.test(t) && !RX.email.test(t)) {
        return kora(['Good try. Hint: a frost means <b>fewer</b> oranges can be sold at every price. Does the supply curve move left or right?'], { sources: ['canvas'], after: focusNextChip });
      }
    }
    if (state.econStep === 2) {
      if (RX.up.test(t)) {
        state.econStep = 0;
        state.used.add('e2');
        return kora(['Yes! The price goes up. You just solved question 1 yourself.', 'Want a 25-minute focus timer for question 2? I can also help you book time with a tutor (sample).'], { sources: ['canvas', 'calendar'], after: focusNextChip });
      }
      if (!RX.greeting.test(t) && !RX.dining.test(t) && !RX.email.test(t)) {
        return kora(['Almost. When something gets scarcer and people still want it, do sellers charge more or less?'], { sources: ['canvas'], after: focusNextChip });
      }
    }
    if (RX.greeting.test(t)) {
      state.used.add('hi');
      return kora([
        `Hi ${esc(S.student.name)}! 👋 Here's your evening:`,
        () => card(`
          <ul class="today">
            <li>${icon('book')}<span>${esc(S.course.code)} ${esc(S.course.assignment)} due ${esc(S.course.due)}</span></li>
            <li>${icon('food')}<span>Dinner until ${esc(S.dining.closesAt)}</span></li>
            <li>${icon('alert')}<span>Snow tonight: campus opens at 10 am</span></li>
          </ul>`),
        'What can I help with?',
      ], { sources: ['canvas', 'dining', 'calendar'], after: focusNextChip });
    }
    if (RX.econ.test(t)) {
      state.used.add('econ');
      state.econStep = 1;
      const mem = state.memoryOn ? state.memory.find((m) => m.id === 'm1') : null;
      return kora([
        ...(mem
          ? [() => add(`${icon('memory')}<span>From memory: ${esc(mem.text)}</span><button class="link" data-do="memory">Manage</button>`, 't memchip')]
          : []),
        `That sounds stressful, and you're not alone. ${mem ? 'Last week you said supply and demand graphs felt tricky, so ' : ''}let's take it one step at a time.`,
        `${esc(S.course.assignment)} is due ${esc(S.course.due)}. Question 1: <b>a frost destroys part of the orange harvest. What happens to the supply curve?</b>`,
      ], { sources: mem ? ['memory', 'canvas'] : ['canvas'], after: focusNextChip });
    }
    if (RX.dining.test(t)) {
      state.used.add('dining');
      return kora([
        () => diningCard(),
        state.memoryOn && state.memory.some((m) => m.id === 'm3') ? 'You like vegetarian options, so I marked them. 🍝' : 'Enjoy dinner!',
      ], { sources: state.memoryOn ? ['dining', 'memory'] : ['dining'], after: focusNextChip });
    }
    if (RX.summary.test(t)) {
      state.used.add('summary');
      return kora([() => inboxCard()], { sources: ['inbox', 'email'], after: focusNextChip });
    }
    if (RX.email.test(t)) {
      state.used.add('email');
      return kora(['Here is a draft. I will only send it if you approve.', () => emailCard()], { sources: ['email', 'canvas'] });
    }
    if (RX.laundry.test(t)) {
      return kora([`${esc(S.laundry.hall)} laundry: <b>${S.laundry.washersFree} washers</b> and <b>${S.laundry.dryersFree} dryer</b> free right now. Want a reminder when your load is done?`], { sources: [], after: focusNextChip });
    }
    if (RX.events.test(t)) {
      return kora([`Tonight on campus: ${S.events.map((e) => `<b>${esc(e.name)}</b> at ${esc(e.time)}`).join(', ')}. Want tickets? (simulated)`], { sources: ['calendar'], after: focusNextChip });
    }
    if (RX.schedule.test(t)) {
      state.used.add('due');
      return kora([() => scheduleCard(false)], { sources: ['canvas', 'calendar'], after: focusNextChip });
    }
    if (RX.memory.test(t)) return openMemory();
    if (RX.thanks.test(t)) return kora([`Anytime, ${esc(S.student.name)}!`], { after: focusNextChip });
    return kora([
      "I'm a prototype, so I only understand a few things so far. Try a suggestion below, like dinner, your econ homework, or emailing a professor.",
    ], { after: focusNextChip });
  }

  // Airplane mode: answers come from what is saved on the phone; approved actions queue.
  function respondOffline(t) {
    if (RX.email.test(t)) {
      state.used.add('email-q');
      return kora(["You're offline, so here is a draft. If you approve it, it waits in your outbox.", () => emailCard()], { sources: ['email', 'device'] });
    }
    if (RX.schedule.test(t) || RX.greeting.test(t)) {
      state.used.add('due');
      return kora([() => scheduleCard(true)], { sources: ['device'], after: focusNextChip });
    }
    if (RX.dining.test(t)) {
      return kora([() => diningCard(true)], { sources: ['device'], after: focusNextChip });
    }
    if (RX.memory.test(t)) return openMemory();
    return kora([
      `You're offline. I can still show your saved schedule, alarms and contacts, and anything you approve waits in the outbox. No data at all? Text ${esc(K)}.`,
    ], { sources: ['device'], after: focusNextChip });
  }

  function card(inner, cls = '') {
    return add(inner, `t card ${cls}`);
  }

  function scheduleCard(saved) {
    return card(`
      ${saved ? `<span class="saved-tag">Saved on this phone</span>` : ''}
      <div class="card-h">${icon('book')}<b>This week</b></div>
      <ul class="schedule">${S.schedule.map((s) => `<li><b>${esc(s.time)}</b><span>${esc(s.what)}</span></li>`).join('')}</ul>`, saved ? 'saved' : '');
  }

  function diningCard(saved = false) {
    const d = S.dining;
    return card(`
      ${saved ? `<span class="saved-tag">Saved menu · last synced ${esc(d.lastSynced)}</span>` : ''}
      <div class="card-h">${icon('food')}<b>${esc(d.place)}</b><span class="tag">${esc(d.meal)} ${esc(d.hours)}</span></div>
      <ul class="menu">${d.items.map((it) => `<li><span>${esc(it.name)}</span>${it.tag ? `<em>${esc(it.tag)}</em>` : ''}</li>`).join('')}</ul>
      <div class="card-f">${icon('alert')}<span>Closes at <b>${esc(d.closesAt)}</b> · ${d.minutesLeft} min left</span></div>`, saved ? 'saved' : '');
  }

  function inboxCard() {
    const ib = S.inbox;
    return card(`
      <div class="card-h">${icon('inbox')}<b>Your inbox, summarized</b><span class="tag">${esc(ib.unread)} unread</span></div>
      <ul class="today">${ib.items.map((it) => `<li>${icon(it.icon)}<span>${esc(it.text)}</span></li>`).join('')}</ul>`, 'summary');
  }

  function emailCard() {
    const e = emailDraft;
    const el = card(`
      <div class="card-h">${icon('mail')}<b>Email draft</b><span class="tag">Needs your approval</span></div>
      <dl class="mail">
        <dt>To</dt><dd>${esc(e.to)}</dd>
        <dt>Subject</dt><dd>${esc(e.subject)}</dd>
      </dl>
      <div class="mail-body">${esc(e.body).replace(/\n/g, '<br>')}</div>
      <textarea class="mail-edit" aria-label="Edit email body" hidden>${esc(e.body)}</textarea>
      <div class="card-actions">
        <button class="cbtn primary" data-do="approve">${icon('check')}<span>Approve &amp; send</span></button>
        <button class="cbtn" data-do="edit">Edit</button>
      </div>
      <div class="card-status" aria-live="polite"></div>`, 'email');
    later(() => el.querySelector('[data-do="approve"]')?.focus({ preventScroll: true }), 50);
    return el;
  }

  function markSent(cardEl) {
    cardEl.classList.remove('queued');
    cardEl.classList.add('done');
    const st = cardEl.querySelector('.card-status');
    st.classList.remove('queued');
    st.innerHTML = `${icon('check')}<span>Sent (simulated)</span>`;
  }

  function studyNudge() {
    state.used.add('study');
    if (!state.nudges) {
      return kora(['Study nudges are off. You can turn them back on anytime in settings.'], { sources: ['wellbeing'], after: focusNextChip });
    }
    return kora([
      () => card(`
        <div class="card-h">${icon('water')}<b>Wellbeing nudge</b><span class="tag">Opt-in</span></div>
        <p>You've been studying for <b>3 hours</b>. Nice work! Time for water and a 10-minute stretch?</p>
        <div class="card-actions">
          <button class="cbtn primary" data-do="snooze">Snooze 30 min</button>
          <button class="cbtn" data-do="nudges-off">Turn off study nudges</button>
        </div>
        <div class="card-status" aria-live="polite"></div>
        <p class="fine">You turned these on. Change them anytime.</p>`, 'nudge'),
    ], {
      sources: ['wellbeing', 'calendar'],
      after: () => root.querySelector('.msg.nudge:last-of-type [data-do="snooze"]')?.focus({ preventScroll: true }),
    });
  }

  // ---------- airplane mode ----------
  function setOfflineUI() {
    const btn = root.querySelector('.pf-plane');
    btn.setAttribute('aria-pressed', state.offline ? 'true' : 'false');
    root.querySelector('.net-label').textContent = state.offline ? '' : '5G'; // the champagne switch shows airplane mode
    root.querySelector('.phone-frame').classList.toggle('offline', state.offline);
  }
  function togglePlane() {
    if (state.busy) return;
    state.offline = !state.offline;
    state.used.add(state.offline ? 'plane-on' : 'plane-off');
    setOfflineUI();
    divider(state.offline ? 'Airplane mode on (simulated)' : 'Airplane mode off (simulated)');
    if (state.offline) {
      return kora([
        `You're offline. I'll use what's saved on this phone: your schedule, alarms, contacts and the last-synced menu. Anything you approve waits in the outbox.`,
      ], { sources: ['device'], after: focusNextChip });
    }
    const queued = state.outbox.splice(0);
    if (!queued.length) return kora(["You're back online. Live campus data is synced."], { after: focusNextChip });
    queued.forEach(markSent);
    return kora([
      `You're back online. Sent ${queued.length} queued email${queued.length > 1 ? 's' : ''} from your outbox (simulated).`,
    ], { sources: ['outbox', 'email'], after: focusNextChip });
  }

  // ---------- sheets ----------
  function anySheetOpen() {
    return !!root?.querySelector('.pf-sheet:not([hidden])');
  }
  const smsOpen = () => !!root?.querySelector('[data-sheet="sms"]:not([hidden])');
  function closeSheets() {
    root.querySelectorAll('.pf-sheet').forEach((s) => (s.hidden = true));
    root.querySelector('.phone-frame').classList.remove('sheet-open');
  }
  function showSheet(name, html, focusSel) {
    closeSheets();
    const s = root.querySelector(`[data-sheet="${name}"]`);
    s.innerHTML = html;
    s.hidden = false;
    root.querySelector('.phone-frame').classList.add('sheet-open');
    later(() => s.querySelector(focusSel)?.focus({ preventScroll: true }), 30);
  }
  function openSos() {
    state.used.add('sos');
    renderChips();
    markSources(['safety']);
    showSheet('sos', `
      <div class="sheet-card sos" role="dialog" aria-label="Emergency help (simulated)">
        <div class="sheet-h"><b>${icon('alert')} Emergency help</b><button class="x" data-do="close-sheet" aria-label="Close">×</button></div>
        <button class="sos-big" data-do="call" data-what="call">${icon('phone')}<span><b>Call Campus Safety</b><small>${esc(campus.campusSafetyPhone)}</small></span></button>
        <button class="sos-big red" data-do="call" data-what="call">${icon('phone')}<span><b>Call 911</b><small>Emergency services</small></span></button>
        <button class="sos-big" data-do="call" data-what="email">${icon('mail')}<span><b>Email Campus Safety</b><small>For non-urgent reports</small></span></button>
        <div class="sos-status" role="status" aria-live="assertive"></div>
        <div class="sos-alert">${icon('alert')}<span><b>Official alert</b>${esc(S.safetyAlert)}</span></div>
        <p class="fine">Prototype: buttons are simulated and never place a call. Emergency calls never queue. In a real emergency, call 911.</p>
      </div>`, '.sos-big');
  }
  function openMemory() {
    const items = state.memory
      .map((m) => `<li><span>${esc(m.text)}</span><button class="cbtn" data-do="forget" data-id="${m.id}" aria-label="Delete memory: ${esc(m.text)}">Delete</button></li>`)
      .join('');
    showSheet('memory', `
      <div class="sheet-card" role="dialog" aria-label="Memory settings">
        <div class="sheet-h"><b>${icon('memory')} What ${esc(K)} remembers</b><button class="x" data-do="close-sheet" aria-label="Close">×</button></div>
        <ul class="mem-list">${items || '<li><span>Nothing saved.</span></li>'}</ul>
        <label class="mem-toggle"><input type="checkbox" data-do="mem-toggle" ${state.memoryOn ? 'checked' : ''}/> <span>Use memory in answers</span></label>
        <p class="fine">You control memory. Sample data only.</p>
      </div>`, '.x');
  }

  // ---------- SMS view (simulated text thread) ----------
  function openSms() {
    state.used.add('sms');
    renderChips();
    markSources(['sms']);
    showSheet('sms', `
      <div class="sms-card" role="dialog" aria-label="Text ${esc(K)} by SMS (simulated)">
        <div class="sms-head">
          <button class="x" data-do="close-sheet" aria-label="Back to the app">${icon('back')}</button>
          <div><b>Text ${esc(K)}</b><small>SMS · works with no Wi-Fi or data</small></div>
        </div>
        <div class="sms-note">Simulated SMS - no texts are sent</div>
        <div class="sms-log" role="log" aria-live="polite" aria-label="Text messages">
          <div class="msg t">Hi ${esc(S.student.name)}! No data? Text me. Try "dining hours" or "campus safety number".</div>
        </div>
        <div class="sms-chips" role="group" aria-label="Text suggestions">
          ${SMS_CHIPS.map((c) => `<button type="button" class="chip" data-sms="${c.id}">${esc(c.label)}</button>`).join('')}
        </div>
        <form class="sms-input" autocomplete="off">
          <input type="text" aria-label="Text message" placeholder="Text message · SMS" />
          <button type="submit" class="pf-send" aria-label="Send text">${icon('arrow')}</button>
        </form>
      </div>`, '[data-sms]');
  }
  function focusNextSms() {
    const sheet = root.querySelector('[data-sheet="sms"]');
    const next = [...sheet.querySelectorAll('[data-sms]')].find((b) => !b.classList.contains('used'));
    (next || sheet.querySelector('.x'))?.focus({ preventScroll: true });
  }
  function smsReply(t) {
    if (RX.smsSafety.test(t)) {
      state.smsUsed.add('safety');
      return `Campus Safety: ${campus.campusSafetyPhone}, 24/7. In an emergency, call 911.`;
    }
    if (RX.smsDining.test(t)) {
      state.smsUsed.add('dining');
      return `${S.dining.place}: ${S.dining.meal.toLowerCase()} ${S.dining.hours} tonight.`;
    }
    return 'Text "dining hours" or "campus safety number". (Prototype: short replies only.)';
  }
  function smsSays(text) {
    const box = root.querySelector('.sms-log');
    if (!box || root.dataset.smsBusy === '1') return;
    root.dataset.smsBusy = '1';
    add(esc(text), 'u', box);
    later(() => {
      add(esc(smsReply(text.toLowerCase())), 't', box);
      root.querySelectorAll('[data-sms]').forEach((b) => {
        if (state.smsUsed.has(b.dataset.sms)) b.classList.add('used');
      });
      root.dataset.smsBusy = '0';
      focusNextSms();
    }, delay);
  }

  // ---------- mic (simulated) ----------
  function mic() {
    if (state.busy) return;
    const field = root.querySelector('.pf-field');
    const input = root.querySelector('.pf-field input');
    const btn = root.querySelector('.pf-mic');
    const remaining = VOICE_SCRIPT.filter((s) => {
      const k = RX.econ.test(s.toLowerCase()) ? 'econ' : RX.dining.test(s.toLowerCase()) ? 'dining' : RX.email.test(s.toLowerCase()) ? 'email' : 'hi';
      return !state.used.has(k);
    });
    const phrase = remaining[0] || VOICE_SCRIPT[state.voiceIdx++ % VOICE_SCRIPT.length];
    field.classList.add('listening');
    btn.classList.add('on');
    btn.setAttribute('aria-pressed', 'true');
    later(() => {
      field.classList.remove('listening');
      btn.classList.remove('on');
      btn.setAttribute('aria-pressed', 'false');
      let i = 0;
      const step = () => {
        input.value = phrase.slice(0, (i += 3));
        if (i < phrase.length) later(step, reduced ? 0 : 18);
        else later(() => { input.value = ''; userSays(phrase); }, 200);
      };
      step();
    }, reduced ? 300 : 1500);
  }

  // ---------- events ----------
  function onClick(e) {
    const sms = e.target.closest('[data-sms]');
    if (sms) return smsSays(sms.textContent);
    const chip = e.target.closest('[data-chip]');
    if (chip) {
      if (state.busy) return;
      const c = root.querySelector('.pf-chips')._chips.find((x) => x.id === chip.dataset.chip);
      if (!c) return;
      if (c.event === 'sos') return openSos();
      if (c.event === 'plane') return togglePlane();
      if (c.event === 'sms') return openSms();
      if (c.event === 'study') {
        divider('3 hours of studying later (simulated)');
        return studyNudge();
      }
      return userSays(c.send);
    }
    const b = e.target.closest('[data-do]');
    if (!b) return;
    const a = b.dataset.do;
    const cardEl = b.closest('.msg');
    switch (a) {
      case 'reset': reset(); break;
      case 'close': close(); break;
      case 'sos': openSos(); break;
      case 'memory': openMemory(); break;
      case 'mic': mic(); break;
      case 'plane': togglePlane(); break;
      case 'sms': openSms(); break;
      case 'close-sheet': closeSheets(); focusNextChip(); break;
      case 'call': {
        const st = root.querySelector('.sos-status');
        st.textContent = b.dataset.what === 'email' ? 'Simulated - no email sent' : 'Simulated - no call placed';
        st.classList.remove('flash');
        void st.offsetWidth;
        st.classList.add('flash');
        break;
      }
      case 'forget': {
        state.memory = state.memory.filter((m) => m.id !== b.dataset.id);
        openMemory();
        break;
      }
      case 'mem-toggle': state.memoryOn = b.checked; break;
      case 'approve': {
        const edit = cardEl.querySelector('.mail-edit');
        if (!edit.hidden) saveEdit(cardEl);
        cardEl.querySelectorAll('.card-actions button').forEach((x) => (x.disabled = true));
        if (state.offline) {
          state.outbox.push(cardEl);
          cardEl.classList.add('queued');
          const st = cardEl.querySelector('.card-status');
          st.classList.add('queued');
          st.innerHTML = `${icon('clock')}<span>Queued - will send when you're online</span>`;
          kora(["It's in your outbox. I'll send it as soon as you're back online."], { sources: ['outbox', 'device'], after: focusNextChip });
        } else {
          markSent(cardEl);
          kora(['Sent (simulated). I also added a reminder to visit office hours on Friday. (simulated)'], { sources: ['email', 'calendar'], after: focusNextChip });
        }
        break;
      }
      case 'edit': {
        const edit = cardEl.querySelector('.mail-edit');
        if (edit.hidden) {
          edit.hidden = false;
          cardEl.querySelector('.mail-body').hidden = true;
          b.textContent = 'Save';
          edit.focus();
        } else {
          saveEdit(cardEl);
          b.textContent = 'Edit';
          cardEl.querySelector('[data-do="approve"]').focus();
        }
        break;
      }
      case 'snooze':
      case 'nudges-off': {
        if (a === 'nudges-off') state.nudges = false;
        cardEl.querySelectorAll('.card-actions button').forEach((x) => (x.disabled = true));
        cardEl.classList.add('done');
        cardEl.querySelector('.card-status').innerHTML = `${icon('check')}<span>${a === 'snooze' ? 'Snoozed for 30 minutes' : 'Study nudges turned off'}</span>`;
        focusNextChip();
        break;
      }
    }
  }
  function saveEdit(cardEl) {
    const edit = cardEl.querySelector('.mail-edit');
    const body = cardEl.querySelector('.mail-body');
    body.innerHTML = esc(edit.value).replace(/\n/g, '<br>');
    body.hidden = false;
    edit.hidden = true;
  }

  function onKey(e) {
    if (!root) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      if (anySheetOpen()) {
        closeSheets();
        focusNextChip();
      } else close();
      return;
    }
    if (isTypingTarget(e.target) || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'e' || e.key === 'E') {
      e.preventDefault();
      openSos();
    } else if (e.key === 'r' || e.key === 'R') {
      reset();
    } else if (e.key === '/') {
      e.preventDefault();
      root.querySelector('.pf-field input').focus();
    } else if (e.key === 'Enter' && (e.target === document.body || e.target === root)) {
      focusNextChip();
    }
  }

  function reset() {
    timers.forEach(clearTimeout);
    timers = [];
    state = fresh();
    root.dataset.busy = '0';
    root.dataset.smsBusy = '0';
    closeSheets();
    setOfflineUI();
    log().innerHTML = `<div class="pf-empty">${logo(84)}<p>Hi ${esc(S.student.name)}! Ask me anything about campus, in your own words.</p></div>`;
    root.querySelector('.pf-field input').value = '';
    markSources([]);
    renderChips();
    later(focusNextChip, 30);
  }

  // ---------- open / close ----------
  function open({ emergency = false, standalone = false } = {}) {
    if (root) return;
    lastFocus = document.activeElement;
    standaloneMode = standalone;
    build(standalone);
    state = fresh();
    reset();
    window.addEventListener('keydown', onKey, true);
    requestAnimationFrame(() => root.classList.add('open'));
    if (emergency) later(openSos, 120);
  }
  function close() {
    if (!root) return;
    timers.forEach(clearTimeout);
    timers = [];
    window.removeEventListener('keydown', onKey, true);
    root.remove();
    root = null;
    lastFocus?.focus?.();
    onClose?.({ standalone: standaloneMode });
  }

  return { open, close, isOpen: () => !!root };
}
