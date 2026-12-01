// Simulated Tommy AI chat demo. No backend, no network, nothing dials or sends.
import * as D from '../data/sampleData.js';
import { esc, badge, fitStage, isTypingTarget, prefersReducedMotion } from '../deck/util.js';
import { icon } from '../deck/icons.js';

const BASE_CHIPS = [
  { id: 'hi', label: 'Hi Tommy', send: 'Hi Tommy' },
  { id: 'econ', label: 'Behind on econ + stressed', send: "I'm behind on econ homework and stressed" },
  { id: 'dining', label: "What's for dinner?", send: "What's for dinner tonight?" },
  { id: 'email', label: "Email my professor I'll miss class", send: "Email my professor I'll miss class" },
  { id: 'study', label: '3 hours of studying', event: 'study' },
  { id: 'sos', label: 'Emergency', event: 'sos', danger: true },
];
const VOICE_SCRIPT = ["I'm behind on econ homework and stressed", "What's for dinner tonight?", "Email my professor I'll miss class", 'Hi Tommy'];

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
  email: /\b(email|e-mail|professor|miss class|missing class|absent)\b/,
  laundry: /\b(laundry|washer|washers|dryer|dryers)\b/,
  events: /\b(events?|tonight|game|club|happening)\b/,
  deadline: /\b(due|deadline|deadlines)\b/,
  thanks: /\b(thanks|thank you|thx|ty)\b/,
  memory: /\b(memory|remember|forget)\b/,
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
    econStep: 0,
    memory: D.memory.map((m) => ({ ...m })),
    memoryOn: true,
    nudges: true,
    voiceIdx: 0,
    busy: false,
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
    root.setAttribute('aria-label', 'Tommy AI simulated demo');
    root.innerHTML = `
      <div class="stage demo-stage">
        <aside class="demo-side">
          <div class="kicker">Live prototype</div>
          <h2>Tommy AI demo</h2>
          <p class="demo-pill">${esc(D.label)}</p>
          <ol class="demo-steps">
            <li>Say hi</li>
            <li>Econ stress: memory + guiding questions</li>
            <li>Dinner: menu and closing time</li>
            <li>Email professor: approve first</li>
            <li>3 hours of studying: wellbeing nudge</li>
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
          <div class="pf-status"><span>7:02 PM</span><span>Sample · 5G</span></div>
          <header class="pf-head">
            ${badge(48)}
            <div class="pf-title"><b>Tommy AI</b><small>Campus assistant</small></div>
            <button class="pf-icon" data-do="memory" aria-label="Manage memory">${icon('memory')}</button>
            <button class="pf-sos" data-do="sos" aria-label="Emergency (simulated)">SOS</button>
          </header>
          <div class="pf-label" role="note">${esc(D.label)}</div>
          <div class="pf-log" role="log" aria-live="polite" aria-label="Conversation"></div>
          <div class="pf-chips" role="group" aria-label="Suggestions"></div>
          <form class="pf-input" autocomplete="off">
            <button type="button" class="pf-mic" data-do="mic" aria-label="Voice input (simulated)">${icon('mic')}</button>
            <div class="pf-field">
              <input type="text" aria-label="Message Tommy" placeholder="Message Tommy…" />
              <div class="pf-wave" aria-hidden="true">${'<i></i>'.repeat(14)}<span>Listening… (simulated)</span></div>
            </div>
            <button type="submit" class="pf-send" aria-label="Send">${icon('arrow')}</button>
          </form>
          <div class="pf-sheet" data-sheet="sos" hidden></div>
          <div class="pf-sheet" data-sheet="memory" hidden></div>
        </div>

        <aside class="demo-data" aria-label="Sample data sources">
          <h3>Data Tommy used</h3>
          <ul>${D.sources.map((s) => `<li data-src="${s.id}"><span class="dot"></span>${esc(s.name)}</li>`).join('')}</ul>
          <p>All data is fake sample data. Actions are simulated: nothing is sent and nothing dials.</p>
        </aside>
      </div>`;
    document.body.appendChild(root);
    root.addEventListener('click', onClick);
    root.querySelector('form').addEventListener('submit', (e) => {
      e.preventDefault();
      const input = root.querySelector('input');
      const v = input.value.trim();
      if (!v || state.busy) return;
      input.value = '';
      userSays(v);
    });
    fitStage(root.querySelector('.demo-stage'));
  }

  const log = () => root.querySelector('.pf-log');
  function scroll() {
    const l = log();
    l.scrollTop = l.scrollHeight;
  }
  function add(html, cls) {
    root.querySelector('.pf-empty')?.remove();
    const el = document.createElement('div');
    el.className = `msg ${cls}`;
    el.innerHTML = html;
    log().appendChild(el);
    scroll();
    return el;
  }
  const userBubble = (t) => add(esc(t), 'u');
  function divider(t) {
    add(`<span>${esc(t)}</span>`, 'divider');
  }
  function markSources(ids = []) {
    root.querySelectorAll('.demo-data li').forEach((li) => li.classList.toggle('on', ids.includes(li.dataset.src)));
  }

  // Tommy replies after a short typing indicator. parts: array of html strings.
  function tommy(parts, { sources = [], after } = {}) {
    state.busy = true;
    root.dataset.busy = '1';
    const typing = add('<i></i><i></i><i></i>', 't typing');
    typing.setAttribute('aria-label', 'Tommy is typing');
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
  function renderChips() {
    const box = root.querySelector('.pf-chips');
    // hide suggestions already used (Emergency stays); show all again once everything is done
    let chips = BASE_CHIPS.filter((c) => c.id === 'sos' || !state.used.has(c.id));
    if (chips.length === 1) chips = BASE_CHIPS;
    if (state.econStep === 1) chips = [{ id: 'e1', label: 'Supply shifts left', send: 'Supply shifts left', ctx: true }, ...chips];
    if (state.econStep === 2) chips = [{ id: 'e2', label: 'Price goes up', send: 'The price goes up', ctx: true }, ...chips];
    box.innerHTML = chips
      .map((c) => `<button type="button" class="chip ${c.danger ? 'danger' : ''} ${state.used.has(c.id) ? 'used' : ''} ${c.ctx ? 'ctx' : ''}" data-chip="${c.id}">${state.used.has(c.id) ? icon('check') : ''}${esc(c.label)}</button>`)
      .join('');
    box._chips = chips;
  }
  function focusNextChip() {
    if (!root || anySheetOpen()) return;
    const btns = [...root.querySelectorAll('.chip')];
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
      return tommy(['I can connect you to help right now.'], { sources: ['safety'], after: () => openSos() });
    }
    if (RX.study.test(t)) return studyNudge();
    if (state.econStep && RX.answer.test(t)) {
      return tommy([`Your professor set ${esc(D.course.code)} to <b>guide mode</b>, so I won't hand out graded answers. You're close though: think about what happens when there are fewer oranges to sell.`], { sources: ['canvas'] });
    }
    if (state.econStep === 1) {
      if (RX.left.test(t)) {
        state.econStep = 2;
        state.used.add('e1');
        return tommy(['Exactly, supply shifts left. 👏', 'Next step: with fewer oranges for sale and the same demand, what happens to the <b>price</b>?'], { sources: ['canvas'], after: focusNextChip });
      }
      if (!RX.greeting.test(t) && !RX.dining.test(t) && !RX.email.test(t)) {
        return tommy(['Good try. Hint: a frost means <b>fewer</b> oranges can be sold at every price. Does the supply curve move left or right?'], { sources: ['canvas'], after: focusNextChip });
      }
    }
    if (state.econStep === 2) {
      if (RX.up.test(t)) {
        state.econStep = 0;
        state.used.add('e2');
        return tommy(['Yes! The price goes up. You just solved question 1 yourself.', 'Want a 25-minute focus timer for question 2? I can also help you book time with a tutor (sample).'], { sources: ['canvas', 'calendar'], after: focusNextChip });
      }
      if (!RX.greeting.test(t) && !RX.dining.test(t) && !RX.email.test(t)) {
        return tommy(['Almost. When something gets scarcer and people still want it, do sellers charge more or less?'], { sources: ['canvas'], after: focusNextChip });
      }
    }
    if (RX.greeting.test(t)) {
      state.used.add('hi');
      return tommy([
        `Hi ${esc(D.student.name)}! 👋 Here's your evening:`,
        () => card(`
          <ul class="today">
            <li>${icon('book')}<span>${esc(D.course.code)} ${esc(D.course.assignment)} due ${esc(D.course.due)}</span></li>
            <li>${icon('food')}<span>Dinner until ${esc(D.dining.closesAt)}</span></li>
            <li>${icon('alert')}<span>Snow tonight: campus opens at 10 am</span></li>
          </ul>`),
        'What can I help with?',
      ], { sources: ['canvas', 'dining', 'calendar'], after: focusNextChip });
    }
    if (RX.econ.test(t)) {
      state.used.add('econ');
      state.econStep = 1;
      const mem = state.memoryOn ? state.memory.find((m) => m.id === 'm1') : null;
      return tommy([
        ...(mem
          ? [() => add(`${icon('memory')}<span>From memory: ${esc(mem.text)}</span><button class="link" data-do="memory">Manage</button>`, 't memchip')]
          : []),
        `That sounds stressful, and you're not alone. ${mem ? 'Last week you said supply and demand graphs felt tricky, so ' : ''}let's take it one step at a time.`,
        `${esc(D.course.assignment)} is due ${esc(D.course.due)}. Question 1: <b>a frost destroys part of the orange harvest. What happens to the supply curve?</b>`,
      ], { sources: mem ? ['memory', 'canvas'] : ['canvas'], after: focusNextChip });
    }
    if (RX.dining.test(t)) {
      state.used.add('dining');
      const d = D.dining;
      return tommy([
        () => card(`
          <div class="card-h">${icon('food')}<b>${esc(d.place)}</b><span class="tag">${esc(d.meal)} ${esc(d.hours)}</span></div>
          <ul class="menu">${d.items.map((it) => `<li><span>${esc(it.name)}</span>${it.tag ? `<em>${esc(it.tag)}</em>` : ''}</li>`).join('')}</ul>
          <div class="card-f">${icon('alert')}<span>Closes at <b>${esc(d.closesAt)}</b> · ${d.minutesLeft} min left</span></div>`),
        state.memoryOn && state.memory.some((m) => m.id === 'm3') ? 'You like vegetarian options, so I marked them. 🍝' : 'Enjoy dinner!',
      ], { sources: state.memoryOn ? ['dining', 'memory'] : ['dining'], after: focusNextChip });
    }
    if (RX.email.test(t)) {
      state.used.add('email');
      return tommy(['Here is a draft. I will only send it if you approve.', () => emailCard()], { sources: ['email', 'canvas'] });
    }
    if (RX.laundry.test(t)) {
      return tommy([`${esc(D.laundry.hall)} laundry: <b>${D.laundry.washersFree} washers</b> and <b>${D.laundry.dryersFree} dryer</b> free right now. Want a reminder when your load is done?`], { sources: [], after: focusNextChip });
    }
    if (RX.events.test(t)) {
      return tommy([`Tonight on campus: ${D.events.map((e) => `<b>${esc(e.name)}</b> at ${esc(e.time)}`).join(', ')}. Want tickets? (simulated)`], { sources: ['calendar'], after: focusNextChip });
    }
    if (RX.deadline.test(t)) {
      return tommy([`Next up: <b>${esc(D.course.code)} ${esc(D.course.assignment)}</b>, due ${esc(D.course.due)}.`], { sources: ['canvas'], after: focusNextChip });
    }
    if (RX.memory.test(t)) return openMemory();
    if (RX.thanks.test(t)) return tommy([`Anytime, ${esc(D.student.name)}!`], { after: focusNextChip });
    return tommy([
      "I'm a prototype, so I only understand a few things so far. Try a suggestion below, like dinner, your econ homework, or emailing a professor.",
    ], { after: focusNextChip });
  }

  function card(inner, cls = '') {
    return add(inner, `t card ${cls}`);
  }

  function emailCard() {
    const e = D.emailDraft;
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

  function studyNudge() {
    state.used.add('study');
    if (!state.nudges) {
      return tommy(['Study nudges are off. You can turn them back on anytime in settings.'], { sources: ['wellbeing'], after: focusNextChip });
    }
    return tommy([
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

  // ---------- sheets ----------
  function anySheetOpen() {
    return !!root?.querySelector('.pf-sheet:not([hidden])');
  }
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
        <button class="sos-big" data-do="call" data-what="call">${icon('phone')}<span><b>Call Campus Safety</b><small>${esc(D.safety.campusSafetyPhone)}</small></span></button>
        <button class="sos-big red" data-do="call" data-what="call">${icon('phone')}<span><b>Call 911</b><small>Emergency services</small></span></button>
        <button class="sos-big" data-do="call" data-what="email">${icon('mail')}<span><b>Email Campus Safety</b><small>For non-urgent reports</small></span></button>
        <div class="sos-status" role="status" aria-live="assertive"></div>
        <div class="sos-alert">${icon('alert')}<span><b>Official alert</b>${esc(D.safety.alert)}</span></div>
        <p class="fine">Prototype: buttons are simulated and never place a call. In a real emergency, call 911.</p>
      </div>`, '.sos-big');
  }
  function openMemory() {
    const items = state.memory
      .map((m) => `<li><span>${esc(m.text)}</span><button class="cbtn" data-do="forget" data-id="${m.id}" aria-label="Delete memory: ${esc(m.text)}">Delete</button></li>`)
      .join('');
    showSheet('memory', `
      <div class="sheet-card" role="dialog" aria-label="Memory settings">
        <div class="sheet-h"><b>${icon('memory')} What Tommy remembers</b><button class="x" data-do="close-sheet" aria-label="Close">×</button></div>
        <ul class="mem-list">${items || '<li><span>Nothing saved.</span></li>'}</ul>
        <label class="mem-toggle"><input type="checkbox" data-do="mem-toggle" ${state.memoryOn ? 'checked' : ''}/> <span>Use memory in answers</span></label>
        <p class="fine">You control memory. Sample data only.</p>
      </div>`, '.x');
  }

  // ---------- mic (simulated) ----------
  function mic() {
    if (state.busy) return;
    const field = root.querySelector('.pf-field');
    const input = root.querySelector('input');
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
    const chip = e.target.closest('[data-chip]');
    if (chip) {
      if (state.busy) return;
      const c = root.querySelector('.pf-chips')._chips.find((x) => x.id === chip.dataset.chip);
      if (!c) return;
      if (c.event === 'sos') return openSos();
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
        cardEl.classList.add('done');
        cardEl.querySelector('.card-status').innerHTML = `${icon('check')}<span>Sent (simulated)</span>`;
        tommy(['Sent (simulated). I also added a reminder to visit office hours on Friday. (simulated)'], { sources: ['email', 'calendar'], after: focusNextChip });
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
      root.querySelector('input').focus();
    } else if (e.key === 'Enter' && (e.target === document.body || e.target === root)) {
      focusNextChip();
    }
  }

  function reset() {
    timers.forEach(clearTimeout);
    timers = [];
    state = fresh();
    closeSheets();
    log().innerHTML = `<div class="pf-empty">${badge(84)}<p>Hi ${esc(D.student.name)}! Ask me anything about campus, in your own words.</p></div>`;
    root.querySelector('input').value = '';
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
