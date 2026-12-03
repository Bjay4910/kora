// Turns slide data (src/content/slides.js) into HTML. One renderer per layout.
import { esc, logo } from './util.js';
import { icon } from './icons.js';
import { team } from '../content/slides.js';
import { brand } from '../content/brand.js';
import { campus } from '../data/campus.js';
import { testResults, testResultLabels } from '../content/testResults.js';

// Optional screenshot: resolved at build time; empty object if the file is missing.
const shots = import.meta.glob('/assets/tc-tommy-screenshot.png', { eager: true, query: '?url', import: 'default' });
const screenshotUrl = Object.values(shots)[0] || null;
// Problem slide (2): blurred inbox screenshot. Imported so the offline single file inlines it.
const inbox = import.meta.glob('/assets/inbox-overload.png', { eager: true, query: '?url', import: 'default' });
const inboxUrl = Object.values(inbox)[0] || null;

let d = 0; // reveal-order counter
const rv = (extra = '') => `rv${extra ? ' ' + extra : ''}" style="--d:${d++}`;

const kicker = (s) => (s.kicker ? `<div class="kicker ${rv()}">${esc(s.kicker)}</div>` : '');
// a "\n" in a title forces the line break there
const title = (s, cls = '') => `<h1 class="title ${cls} ${rv()}">${esc(s.title).replace(/\n/g, '<br>')}</h1>`;
const lines = (arr = [], cls = 'line') => arr.map((l) => `<p class="${cls} ${rv()}">${esc(l)}</p>`).join('');
const source = (s) => (s.source ? `<footer class="source">${esc(s.source)}</footer>` : '');
const items = (arr = []) =>
  `<ul class="items">${arr
    .map((it) => `<li class="${rv()}"><span class="ib">${icon(it.icon)}</span><span>${esc(it.text)}</span></li>`)
    .join('')}</ul>`;

const layouts = {
  hook: (s) => `
    <div class="hook">
      <div class="hook-brand ${rv()}">${logo(230, "glow")}<h1 class="mega">${esc(s.title)}</h1></div>
      <p class="tagline ${rv()}">${esc(s.tagline)}</p>
      <p class="subtitle ${rv()}">${esc(s.subtitle)}</p>
      <p class="hook-line ${rv()}">${esc(s.line)}</p>
    </div>`,

  pain: (s) => `
    <div class="col-left">
      ${kicker(s)}${title(s)}
      ${items(s.items)}
      <p class="pain-close ${rv()}">${esc(s.close)}</p>
    </div>
    ${inboxUrl
      ? `<figure class="inbox-shot ${rv()}">
           <img src="${inboxUrl}" alt="Blurred screenshot of a college email inbox showing 4,432 unread messages">
           <figcaption>${esc(s.caption)}</figcaption>
         </figure>`
      : ''}
    ${source(s)}`,

  bot: (s) => `
    <div class="col-left">
      ${kicker(s)}${title(s)}
      <div class="stat-lines">${lines(s.lines, 'line big')}</div>
      <div class="quotes">
        ${s.quotes.map((q) => `<blockquote class="quote ${rv()}"><p>“${esc(q.text)}”</p><cite>${esc(q.who)}</cite></blockquote>`).join('')}
      </div>
    </div>
    <div class="shot-wrap" aria-hidden="${screenshotUrl ? 'false' : 'true'}">
      <div class="win w1"></div><div class="win w2"></div><div class="win w3"></div>
      <figure class="shot ${rv()}">
        ${screenshotUrl
          ? `<img src="${screenshotUrl}" alt="Screenshot of the current ${esc(campus.existingBot)} text check-in">`
          : `<div class="shot-ph">
               <div class="ph-bar">${esc(campus.existingBot)}</div>
               <div class="ph-msg">Check-in: how are classes going?<br>Reply with <b>ONE NUMBER ONLY</b></div>
               <div class="ph-nums"><span>1</span><span>2</span><span>3</span><span>4</span></div>
               <div class="ph-note">Placeholder: add assets/tc-tommy-screenshot.png</div>
             </div>`}
        <figcaption>Today: ${esc(campus.existingBot)} text check-in</figcaption>
      </figure>
    </div>
    ${source(s)}`,

  bullets: (s) => `
    <div class="col-left">
      ${kicker(s)}${title(s)}
      ${items(s.items)}
    </div>
    ${source(s)}`,

  islands: (s) => `
    <div class="full">
      ${kicker(s)}${title(s)}
      <div class="isles">
        ${s.islands.map((it) => `
          <div class="isle ${rv()}">
            <div class="isle-h"><span class="ib">${icon(it.icon)}</span>${esc(it.name)}</div>
            <p>${esc(it.detail)}</p>
          </div>`).join('')}
      </div>
      <p class="isle-extra ${rv()}"><span class="pill">${esc(s.extraTag)}</span>${esc(s.extra)}</p>
    </div>
    ${source(s)}`,

  emergency: (s) => `
    <div class="col-left">
      ${kicker(s)}${title(s)}
      ${lines(s.lines, 'line big')}
      <div class="sos-actions ${rv()}">
        ${s.actions.map((a) => `<span class="sos-pill">${icon(a.icon)}${esc(a.text)}</span>`).join('')}
      </div>
      <p class="line ${rv()}">${icon('alert', 'ic inline')} ${esc(s.alerts)}</p>
    </div>
    <button class="sos-btn ${rv()}" data-action="demo-emergency" aria-label="Open the emergency demo (simulated)">
      <span class="sos-core">E</span><span class="sos-ring"></span><span class="sos-ring r2"></span>
      <span class="sos-cap">Emergency</span>
    </button>
    ${source(s)}`,

  demo: (s) => `
    <div class="demo-slide">
      <div class="col-left narrow">
        ${kicker(s)}${title(s)}
        ${lines(s.lines, 'line big')}
        <div class="demo-btns ${rv()}">
          <button class="btn primary" data-action="demo">${icon('chat')}<span>Launch live demo</span><kbd>D</kbd></button>
          <button class="btn ghost" data-action="video" id="video-btn" hidden>${icon('play')}<span>Play video demo</span></button>
        </div>
        <p class="demo-label ${rv()}">${esc(s.label2)}</p>
      </div>
      <div class="devices ${rv()}" data-action="demo" role="button" tabindex="0" aria-label="Launch live demo">
        <div class="laptop">
          <div class="lap-screen">
            <div class="mini-head">${logo(36)}<b>${esc(brand.name)}</b><span class="where">web</span></div>
            <div class="mini-chat">
              <div class="mb u">What's due this week?</div>
              <div class="mb t">ECON 201 problem set, Thursday. Want a study plan?</div>
              <div class="mb u">Yes please</div>
            </div>
          </div>
          <div class="lap-base"></div>
        </div>
        <div class="phone">
          <div class="ph-notch"></div>
          <div class="mini-head">${logo(36)}<b>${esc(brand.name)}</b></div>
          <div class="mini-chat">
            <div class="mb u">What's for dinner?</div>
            <div class="mb t">Dining hall (sample): pasta bar until 7:30 pm.</div>
            <div class="mb u">Email my professor I'll miss class</div>
            <div class="mb t card">Draft ready · Approve / Edit</div>
          </div>
          <div class="ph-input">Message ${esc(brand.name)}…</div>
        </div>
      </div>
    </div>`,

  built: (s) => `
    <div class="full">
      ${kicker(s)}${title(s)}
      ${s.subLines ? `<div class="sublines ${rv()}">${s.subLines.map((l) => `<span>${icon(l.icon)}${esc(l.text)}</span>`).join('')}</div>` : ''}
      <div class="flow ${rv()}">
        ${s.flow.map((f, i) => `${i ? `<span class="flow-arrow">${icon('arrow')}</span>` : ''}<div class="flow-node ${i === 1 ? 'hl' : ''}">${i === 1 ? logo(44) : icon(f.icon)}<span>${esc(f.name)}</span></div>`).join('')}
        <span class="flow-arrow">${icon('arrow')}</span>
        <div class="connectors">${s.connectors.map((c) => `<span>${esc(c)}</span>`).join('')}</div>
      </div>
      <div class="options">
        ${s.options.map((o) => `
          <div class="option ${rv()}">
            <div class="opt-tag">${esc(o.tag)}</div>
            <h3>${esc(o.name)}</h3>
            ${o.lines.map((l) => `<p>${esc(l)}</p>`).join('')}
          </div>`).join('')}
      </div>
      <div class="built-notes ${rv()}">${s.footLines.map((l) => `<span>${icon(l.icon)}${esc(l.text)}</span>`).join('')}</div>
    </div>
    ${source(s)}`,

  business: (s) => `
    <div class="col-left wide">
      ${kicker(s)}
      <h1 class="hero ${rv()}">${esc(s.title)}</h1>
      <div class="biz-grid">
        ${s.rows.map((r) => `<div class="biz ${rv()}"><span class="ib">${icon(r.icon)}</span><span>${esc(r.text)}</span></div>`).join('')}
      </div>
    </div>
    ${source(s)}`,

  columns: (s) => `
    <div class="full">
      ${kicker(s)}${title(s)}
      <div class="cols">
        ${s.groups.map((g) => `
          <section class="colbox ${g.tone || ''} ${rv()}">
            <h3>${esc(g.heading)}</h3>
            ${items(g.items)}
          </section>`).join('')}
      </div>
    </div>
    ${source(s)}`,

  roadmap: (s) => `
    <div class="full">
      ${kicker(s)}${title(s)}
      <ol class="road ${rv()}">
        ${s.steps.map((st, i) => `<li class="${st.highlight ? 'hl' : ''}"><span class="dot">${i + 1}</span><b>${esc(st.name)}</b>${st.detail ? `<small>${esc(st.detail)}</small>` : ''}</li>`).join('')}
      </ol>
      ${s.pilot ? `<p class="pilot-line ${rv()}">${icon('flag', 'ic inline')} ${esc(s.pilot)}</p>` : ''}
      <div class="ask-row">
        <section class="ask ${rv()}">
          <h3>${esc(s.askTitle)}</h3>
          <ul>${s.ask.map((a) => `<li>${icon('check')}${esc(a)}</li>`).join('')}</ul>
        </section>
        <section class="team ${rv()}">
          <h3>${esc(s.teamTitle)}</h3>
          ${team.map((name) => `<div class="member"><b>${esc(name)}</b></div>`).join('')}
        </section>
      </div>
      <p class="close ${rv()}"><span class="close-brand">${logo(92, "glow")}<span class="wordmark">${esc(brand.name)}</span></span><span class="close-sep" aria-hidden="true"></span><span>${esc(s.close)}</span></p>
    </div>`,

  table: (s) => `
    <div class="full">
      ${kicker(s)}${title(s, 'sm')}
      <table class="qa ${rv()}">
        <thead><tr>${s.head.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead>
        <tbody>${s.rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody>
      </table>
    </div>
    ${source(s)}`,

  costs: (s) => `
    <div class="full">
      ${kicker(s)}${title(s, 'sm')}
      <div class="cost-grid">
        <ul class="assume ${rv()}">${s.assumptions.map((a) => `<li>${esc(a)}</li>`).join('')}</ul>
        <table class="qa cost ${rv()}">
          <thead><tr>${s.head.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead>
          <tbody>${s.rows.map((r, i) => `<tr class="${i === s.highlightRow ? 'hl' : ''}">${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody>
        </table>
      </div>
      ${lines(s.lines, 'line small')}
    </div>
    ${source(s)}`,

  list: (s) => `
    <div class="full">
      ${kicker(s)}${title(s, 'sm')}
      <div class="list-groups ${s.groups.length > 1 ? 'multi' : ''}">
        ${s.groups.map((g) => `
          <section class="lg ${rv()}">
            ${g.heading ? `<h3>${esc(g.heading)}</h3>` : ''}
            <ul>${g.items.map((it) => `<li>${esc(it)}</li>`).join('')}</ul>
          </section>`).join('')}
      </div>
    </div>
    ${source(s)}`,

  // B6: interview evidence; the test-results panel appears only once values are filled in
  evidence: (s) => {
    const filled = Object.entries(testResults).filter(([, v]) => v !== null && v !== undefined && String(v).trim() !== '');
    return `
    <div class="full">
      ${kicker(s)}${title(s, 'sm')}
      <div class="evidence ${filled.length ? 'with-results' : ''}">
        <div class="ev-main">
          <ul class="ev-stats">${s.stats.map((it) => `<li class="${rv()}"><span class="ib">${icon(it.icon)}</span><span>${esc(it.text)}</span></li>`).join('')}</ul>
          <div class="quotes">
            ${s.quotes.map((q) => `<blockquote class="quote ${rv()}"><p>“${esc(q.text)}”</p><cite>${esc(q.who)}</cite></blockquote>`).join('')}
          </div>
        </div>
        ${filled.length
          ? `<section class="test-panel ${rv()}"><h3>${esc(s.resultsTitle)}</h3><dl>${filled
              .map(([k, v]) => `<dt>${esc(testResultLabels[k] || k)}</dt><dd>${esc(v)}</dd>`)
              .join('')}</dl></section>`
          : ''}
      </div>
    </div>
    ${source(s)}`;
  },

  quotes: (s) => `
    <div class="full">
      ${kicker(s)}${title(s, 'sm')}
      <div class="quotes long">
        ${s.quotes.map((q) => `<blockquote class="quote ${rv()}"><p>“${esc(q.text)}”</p><cite>${esc(q.who)}</cite></blockquote>`).join('')}
      </div>
    </div>
    ${source(s)}`,
};

export function renderSlide(s, index, { mainCount }) {
  d = 0;
  const body = (layouts[s.layout] || layouts.bullets)(s);
  const isBackup = index >= mainCount;
  return `<section class="slide layout-${s.layout} ${isBackup ? 'backup' : ''}" id="slide-${s.id}" data-index="${index}"
    aria-label="${esc(isBackup ? `Backup ${s.label}` : `Slide ${index + 1}`)}: ${esc(s.navTitle || s.title)}">
    ${body}
    ${isBackup ? `<div class="backup-tag">Backup ${esc(s.label)}</div>` : ''}
  </section>`;
}
