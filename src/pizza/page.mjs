// Markup and scroll logic of the pizza page (/pizza). tools/build-pizza.mjs turns this into
// lib/pizza/<lang>.html (the page body that pizza.php wraps in the site header and footer)
// and js/pizza.js. The prototype it grew from, with the design history, lives in
// «Сайт/Документы/Страница пиццы/прототип» (outside Git); docs/agents/pizza.md explains the parts.
// Pictures are photo frames drawn by Codex and cut by tools/pizza-prep.py (boxes in photo.mjs).
import { SPIRAL } from './geom.mjs';
import { DOUGH, MOZZ, LEAVES, OIL_AT, FLY_LEAF, FLY_MOZZ } from './photo.mjs';
import { SLICE } from './slice.mjs';

const FD = "'Anton', 'Helvetica Neue Condensed', Impact, sans-serif";
const FS = "'Onest', -apple-system, 'Helvetica Neue', system-ui, sans-serif";
const FM = "'JetBrains Mono', ui-monospace, Menlo, monospace";
const FH = "'Caveat', 'Comic Sans MS', cursive";
const RED = '#EB3300', PAPER = '#FFFEF9', INK = '#000000';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// Keep "65 000" together, and in Russian keep short words with the next one ("с теста").
const nb = (s) => s.replace(/(\d) (\d)/g, '$1&nbsp;$2').replace(/(^|[\s>«(*])(в|во|с|со|к|ко|о|об|и|а|у|по|на|до|из|за|не|от|для|без) /gi, '$1$2&nbsp;');
// *word* in a title is painted brand red.
const red = (s) => nb(esc(s)).replace(/\*(.+?)\*/g, `<span style="color: ${RED}">$1</span>`);

const A = 'position: absolute; inset: 0; width: 100%; height: 100%';
// A topping flies in from the screen edge: far away and large at v = 0, landed at v = 1.
// --fly is the distance to the edge in pizza units (1000 = pizza box), set by the page.
const fly = (v, dir, fy, spin) =>
  `transform-box: fill-box; transform-origin: center; transform: translate(calc((1 - var(${v}, 0)) * var(--fly, 1500) * ${dir.toFixed(2)}px), calc((1 - var(${v}, 0)) * ${fy}px)) rotate(calc((1 - var(${v}, 0)) * ${spin}deg)) scale(calc(2.6 - 1.6 * var(${v}, 0))); opacity: calc(var(${v}, 0) * 6)`;
const near = (list, x, y) => list.reduce((a, b) => (Math.hypot(b.cx - x, b.cy - y) < Math.hypot(a.cx - x, a.cy - y) ? b : a));
const at = (p) => [p.cx, p.cy];
// Pizza centre in the frame (the base photo is not perfectly centred).
const base = DOUGH.find((d) => d.name === 'base');
const PC = { x: 497, y: Math.round(base.cy * 1000) };

// Where each ingredient label sits (% of the pizza box) and the point it points at.
const CALLOUTS = [
  { left: 0, top: 6, to: [PC.x - 263, PC.y - 263] },
  { left: 60, top: 1, to: [PC.x + 10, PC.y - 310] },
  { left: 76, top: 44, to: at(near(MOZZ, 700, 470)) },
  { left: 0, top: 80, to: at(near(LEAVES, 330, 610)) },
  { left: 56, top: 93, to: OIL_AT.reduce((a, b) => (b[1] > a[1] ? b : a)).slice(0, 2) },
];

// Loose leaves and a piece of mozzarella that hover around the pizza and drift at their own speed (parallax).
const SPRITE = Object.fromEntries([...FLY_LEAF, ...FLY_MOZZ].map((s) => [s.name, s]));
const DECO = [
  { src: 'fleaf-0', dx: -640, y: 150, rot: -38, h: 230, par: -620, spin: 220 },
  { src: 'fleaf-2', dx: 660, y: 240, rot: 32, h: 190, par: -380, spin: -200 },
  { src: 'fmozz-4', dx: -610, y: 820, rot: 12, h: 120, par: -820, spin: 160 },
  { src: 'fleaf-7', dx: 640, y: 790, rot: -146, h: 220, par: -520, spin: -240 },
  { src: 'fleaf-3', dx: 430, y: -70, rot: 74, h: 170, par: -300, spin: 180 },
];

// Last chapter: the pizza comes out of the oven cut into six (Codex frame 11-sliced, split by
// tools/pizza-slice.py) and one slice slides out. The pizza has turned 415° by the time it lands
// (see --rot); TURN rotates the sliced photo so the pulled slice then points down-left (135°),
// towards the buttons. Angles are clockwise from 3 o'clock.
const TURN = Math.round(135 - 55 - SLICE.ang);
const PULLED_AT = SLICE.ang + TURN;
// The slice ends up about 4% of the frame out of the pizza: what the frame already shows plus the rest.
const OUT_EXTRA = Math.max(0, 4 - Math.hypot(SLICE.dx, SLICE.dy));
const PULL_X = OUT_EXTRA * Math.cos((SLICE.ang * Math.PI) / 180) - SLICE.dx;
const PULL_Y = OUT_EXTRA * Math.sin((SLICE.ang * Math.PI) / 180) - SLICE.dy;

// The first screen needs only the dough ball. Every other layer waits in data-src / data-href
// until the page has loaded (js/pizza.js), so 1.5 MB of photos do not hold up the first paint.
const EAGER = new Set(['ball']);

// ---------------------------------------------------------------- pizza
export function pizzaMarkup(img, S) {
  const src = (name, attr) => `${EAGER.has(name) ? attr : `data-${attr}`}="${img(name)}"`;
  const side = (x) => (x < 500 ? -1 : 1);
  const image = (name, x, y, w, h, style, extra = '') =>
    `<image ${src(name, 'href')} x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none"${extra}${style ? ` style="${style}"` : ''}></image>`;
  const cheese = MOZZ.map((m) => {
    const k = 0.8 + ((m.i * 37) % 10) / 20, fy = (((m.i * 53) % 7) - 3) * 120;
    return image(m.name, m.x, m.y, m.w, m.h, fly(`--m${m.i}`, side(m.cx) * k, fy, m.i % 2 ? 170 : -170));
  }).join('\n');
  const basil = LEAVES.map((b) => {
    const k = 0.85 + ((b.i * 29) % 10) / 22, fy = (((b.i * 41) % 7) - 3) * 110, spin = (((b.i * 97) % 9) - 4) * 55;
    return image(b.name, b.x, b.y, b.w, b.h, fly(`--b${b.i}`, side(b.cx) * k, fy, spin));
  }).join('\n');
  const deco = DECO.map((d, i) => {
    const s = SPRITE[d.src], w = Math.round((d.h * s.w) / s.h);
    return `<g style="${fly(`--d${i}`, d.dx < 0 ? -1 : 1, 0, d.spin)}"><g style="transform: translate(calc(var(--spread, 1) * ${d.dx}px), calc(var(--par, 0) * ${d.par}px))"><g transform="rotate(${d.rot} 500 ${d.y})" style="filter: drop-shadow(22px 36px 16px rgba(0, 0, 0, 0.3))">${image(d.src, 500 - w / 2, d.y - d.h / 2, w, d.h, '')}</g></g></g>`;
  }).join('\n');
  const lines = CALLOUTS.map((c, i) => {
    const x = c.left * 10 + 40, y = c.top * 10 + 22;
    return `<g style="opacity: var(--c${i + 1}, 0)"><line x1="${x}" y1="${y}" x2="${c.to[0]}" y2="${c.to[1]}" stroke="${PAPER}" stroke-width="8" stroke-linecap="round"></line><line x1="${x}" y1="${y}" x2="${c.to[0]}" y2="${c.to[1]}" stroke="${INK}" stroke-width="3"></line><circle cx="${c.to[0]}" cy="${c.to[1]}" r="9" fill="${INK}" stroke="${PAPER}" stroke-width="4"></circle></g>`;
  }).join('\n');
  // Labels keep their size on screen while the pizza itself is scaled by the page (--ps).
  const pills = CALLOUTS.map((c, i) =>
    `<div style="position: absolute; left: ${c.left}%; top: ${c.top}%; padding: 0.57em 0.95em; border-radius: 999px; background: ${INK}; color: ${PAPER}; border: 1.5px solid ${PAPER}; font-family: ${FM}; font-size: calc(10.5px / var(--ps, 1)); letter-spacing: 0.08em; text-transform: uppercase; white-space: nowrap; line-height: 1.2; opacity: var(--c${i + 1}, 0); transform: translateY(calc((1 - var(--c${i + 1}, 0)) * 10px))">${esc(S.callouts[i])}</div>`).join('\n');
  const layer = (name, style) => `<img ${src(name, 'src')} alt="" draggable="false" style="${A}; max-width: none; ${style}">`;
  // Dough frames morph into each other: ball, pressed ball, base tilted 60°, tilted 30°, flat base.
  const dough = DOUGH.map((d) => layer(d.name, `opacity: var(--o-${d.name}, ${d.name === 'ball' ? 1 : 0}); transform-origin: 50% ${(d.cy * 100).toFixed(1)}%; transform: translateY(calc(var(--ty-${d.name}, 0) * 1%)) rotate(calc(var(--r-${d.name}, 0) * 1deg)) scale(var(--sx-${d.name}, 1), var(--sy-${d.name}, 1))`)).join('\n');
  const origin = `${PC.x / 10}% ${PC.y / 10}%`;
  // The table shadow loses the pulled slice's sector (soft edges), the slice brings its own.
  // conic-gradient counts from 12 o'clock, so the sector starts at PULLED_AT - 30 + 90.
  const gap = `rgba(0, 0, 0, calc(1 - var(--pull, 0)))`;
  const hole = `conic-gradient(from ${PULLED_AT + 60}deg at ${origin}, ${gap} 0deg 60deg, #000 74deg 346deg, ${gap} 360deg)`;
  // The sliced photo is moved and scaled onto the baked one, then turned by TURN. The pulled slice
  // starts inside the pizza (shifted back by dx, dy) and slides out with --pull.
  const sliced = `<div style="${A}; opacity: var(--sliced, 0); transform-origin: ${SLICE.cx}% ${SLICE.cy}%; transform: translate(${SLICE.ox}%, ${SLICE.oy}%) rotate(${TURN}deg) scale(${SLICE.s})">
${layer('sliced', '')}
<div style="${A}; transform: translate(calc(${SLICE.dx}% + var(--pull, 0) * ${PULL_X.toFixed(2)}%), calc(${SLICE.dy}% + var(--pull, 0) * ${PULL_Y.toFixed(2)}%)); filter: drop-shadow(0 0 12px rgba(0, 0, 0, calc(0.3 * var(--pull, 0))))">
${layer('slice', '')}
</div>
</div>`;

  return `<div data-pz-root style="position: relative; width: 100%; aspect-ratio: 1 / 1; user-select: none">
<div style="position: absolute; inset: -24%; border-radius: 50%; background: radial-gradient(closest-side, rgba(255, 158, 48, 0.9), rgba(235, 51, 0, 0.5) 52%, rgba(235, 51, 0, 0) 100%); opacity: var(--heat, 0); transform: scale(calc(0.86 + 0.14 * var(--heat, 0))); pointer-events: none"></div>
<div style="position: absolute; left: 22%; right: 22%; top: 70%; height: 9%; border-radius: 50%; background: radial-gradient(closest-side, rgba(0, 0, 0, 0.42), rgba(0, 0, 0, 0)); opacity: var(--shb, 1); transform: scale(calc(var(--shs, 0.82) - 0.08 * var(--bob, 0)))"></div>
${layer('shadow', `opacity: var(--shd, 0); -webkit-mask-image: ${hole}; mask-image: ${hole}; transform-origin: ${origin}; transform: translate(0.8%, 2.8%) rotate(calc(var(--rot, 0) * 1deg)) scale(calc(var(--grow, 1) * var(--dough-s, 0.72)))`)}
<div style="${A}; transform-origin: ${origin}; transform: rotate(calc(var(--rot, 0) * 1deg)) scale(calc(var(--grow, 1) * var(--dough-s, 0.72)))">
<div style="${A}; opacity: calc(1 - var(--sliced-on, 0))">
<div style="${A}; transform: translateY(calc((var(--ball-y, -4) - 2.2 * var(--bob, 0)) * 1%))">
${dough}
</div>
<svg viewBox="0 0 1000 1000" aria-hidden="true" style="${A}; overflow: visible; opacity: var(--spiral-o, 0)"><defs><mask id="pzSauce" maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="1000"><path d="${SPIRAL}" transform="translate(${PC.x} ${PC.y}) scale(1.17) translate(-500 -500)" pathLength="1" fill="none" stroke="#FFFFFF" stroke-width="56" stroke-linecap="round" stroke-linejoin="round" style="stroke-dasharray: 1 1.2; stroke-dashoffset: calc(1 - var(--sauce, 0)); stroke-width: calc(56px + 42px * var(--sauce-w, 0))"></path></mask></defs>${image('sauce', 0, 0, 1000, 1000, '', ' mask="url(#pzSauce)"')}</svg>
${layer('sauce', 'opacity: var(--sauce-fill, 0)')}
<svg viewBox="0 0 1000 1000" aria-hidden="true" style="${A}; overflow: visible">
${cheese}
</svg>
${layer('cheese', 'opacity: var(--cheese-full, 0)')}
<svg viewBox="0 0 1000 1000" aria-hidden="true" style="${A}; overflow: visible">
${basil}
</svg>
${layer('basil', 'opacity: var(--oil, 0)')}
</div>
${layer('baked', 'opacity: calc(var(--bake, 0) * (1 - var(--sliced-on, 0)))')}
${sliced}
</div>
<svg viewBox="0 0 1000 1000" aria-hidden="true" style="${A}; overflow: visible; pointer-events: none">
${deco}
</svg>
<svg viewBox="0 0 1000 1000" aria-hidden="true" style="${A}; overflow: visible; pointer-events: none">
${lines}
<g style="opacity: var(--note, 1)" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M236 150C300 138 352 168 378 232"></path><path d="M352 214L379 234L390 202"></path></g>
</svg>
${pills}
<div style="position: absolute; left: 1%; top: 3%; font-family: ${FH}; font-weight: 600; font-size: clamp(20px, 2.1vw, 30px); line-height: 1; color: ${INK}; transform: rotate(-6deg); opacity: var(--note, 1); white-space: nowrap">${esc(S.note)}</div>
<div style="position: absolute; right: -1%; top: 1%; width: 27%; aspect-ratio: 1 / 1; border-radius: 50%; background: ${RED}; color: ${PAPER}; border: 2px solid ${INK}; box-sizing: border-box; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; transform: rotate(10deg) scale(var(--price, 0))"><span style="font-family: ${FD}; font-size: clamp(22px, 3.3vw, 46px); line-height: 1; letter-spacing: -0.01em">65K</span><span style="font-family: ${FM}; font-size: clamp(8px, 0.75vw, 11px); letter-spacing: 0.08em; text-transform: uppercase">IDR</span></div>
</div>`;
}

// What the pizza looks like at "chapter progress" c: 0 at the hero, 4 at the last chapter.
// Where it sits on the screen is decided by the page (pzPage), not here.
const DG = DOUGH.map((d) => [d.name, d.w, d.h, d.cy, d.ang]);
const LAST_M = 2.3 + (MOZZ.length - 1) * 0.03, LAST_B = 2.58 + (LEAVES.length - 1) * 0.03;
export const PZ_APPLY = `function pzApply(root, c, bob, spin) {
  var cl = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; };
  var seg = function (a, b) { return cl((c - a) / (b - a)); };
  var ease = function (x) { return x * x * (3 - 2 * x); };
  var out = function (x) { return 1 - Math.pow(1 - x, 3); };
  var inn = function (x) { return x * x; };
  var set = function (k, v) { root.style.setProperty(k, String(Math.round(v * 1000) / 1000)); };
  var i, k;
  var DG = ${JSON.stringify(DG)};
  var drop = inn(seg(0.24, 0.46));
  var squash = ease(seg(0.44, 0.56));
  var flat = ease(seg(0.6, 1.02));
  // Silhouette path: 0 ball, 1 pressed ball (keeps the ball's bottom line), 2 tilted 60, 3 tilted 30, 4 flat base.
  var f = squash + 3 * flat, n = DG.length, V = [];
  for (k = 0; k < n; k++) V.push([DG[k][1], DG[k][2], DG[k][3], DG[k][4]]);
  V[1][2] = DG[0][3] + DG[0][2] / 2 - DG[1][2] / 2;
  var j = Math.min(n - 2, Math.floor(f)), t = f - j, v = [];
  for (k = 0; k < 4; k++) v.push(V[j][k] + (V[j + 1][k] - V[j][k]) * t);
  for (k = 0; k < n; k++) {
    var nm = DG[k][0];
    var o = k === 0 ? 1 : ease(cl((f - (k - 1) - 0.4) / 0.22));
    if (k < n - 1) o *= 1 - cl((f - k - 0.58) / 0.08);
    set('--o-' + nm, o);
    set('--sx-' + nm, v[0] / DG[k][1]);
    set('--sy-' + nm, v[1] / DG[k][2]);
    set('--ty-' + nm, (v[2] - DG[k][3]) * 100);
    set('--r-' + nm, v[3] - DG[k][4]);
  }
  set('--dough-s', 0.72 + 0.28 * flat);
  set('--ball-y', (-4 + 10 * drop) * (1 - flat));
  set('--bob', (bob || 0) * (1 - seg(0.18, 0.28)));
  set('--shb', 1 - seg(0.62, 0.9));
  set('--shs', 0.82 + 0.3 * drop + 0.12 * squash);
  set('--shd', seg(0.94, 1.1));
  var sauce = ease(seg(1.56, 2.06));
  set('--sauce', sauce);
  set('--sauce-w', ease(seg(1.97, 2.12)));
  set('--sauce-fill', seg(2.1, 2.18));
  set('--spiral-o', cl(sauce * 40));
  for (i = 0; i < ${MOZZ.length}; i++) set('--m' + i, out(seg(2.1 + i * 0.03, 2.3 + i * 0.03)));
  set('--cheese-full', seg(${LAST_M.toFixed(2)}, ${(LAST_M + 0.05).toFixed(2)}));
  for (i = 0; i < ${LEAVES.length}; i++) set('--b' + i, out(seg(2.4 + i * 0.03, 2.58 + i * 0.03)));
  var away = 1 - inn(seg(2.86, 2.98));
  for (i = 0; i < ${DECO.length}; i++) set('--d' + i, out(seg(2.36 + i * 0.04, 2.56 + i * 0.04)) * away);
  set('--par', c - 2.6);
  set('--oil', ease(seg(${LAST_B.toFixed(2)}, ${(LAST_B + 0.1).toFixed(2)})));
  var gone = 1 - seg(2.88, 2.97);
  set('--c1', seg(1.08, 1.2) * gone);
  set('--c2', seg(2.04, 2.1) * gone);
  set('--c3', seg(2.3, 2.36) * gone);
  set('--c4', seg(2.58, 2.64) * gone);
  set('--c5', seg(${(LAST_B + 0.06).toFixed(2)}, ${(LAST_B + 0.12).toFixed(2)}) * gone);
  set('--heat', seg(2.84, 3.1) * (1 - seg(3.6, 3.96)));
  set('--bake', ease(seg(3.1, 3.6)));
  set('--note', 1 - seg(0.1, 0.24));
  set('--price', out(seg(3.86, 3.98)));
  // The sliced photo shows a different Margherita from the baked one, so it fades in while the pizza
  // flies out of the oven (3.6-3.95), where the swap is hard to notice. The whole pizza stays under it
  // until the fade ends (two half-transparent photos would look see-through), then the cuts show paper.
  var sliced = ease(seg(3.64, 3.78));
  set('--sliced', sliced);
  set('--sliced-on', sliced >= 1 ? 1 : 0);
  set('--pull', ease(seg(3.92, 4)));
  set('--rot', 360 * ease(seg(0.62, 2.04)) + 55 * ease(seg(2.98, 4)) + (spin || 0));
  set('--grow', 1 + 0.04 * seg(3.6, 4));
}`;

// ---------------------------------------------------------------- page
const TILE = `background-color: ${PAPER}; background-image: linear-gradient(to right, rgba(255, 255, 255, 0.5) 0px, transparent 2px, transparent 42px, rgba(0, 0, 0, 0.13) 44px), linear-gradient(to bottom, rgba(255, 255, 255, 0.5) 0px, transparent 2px, transparent 42px, rgba(0, 0, 0, 0.13) 44px); background-size: 44px 44px`;
const PADX = 'max(clamp(20px, 5vw, 56px), calc(50% - 664px * var(--k, 1)))';
// Without JavaScript (or on a screen taller than 1500 px) every chapter shows a still photo instead.
const STILL = ['ball', 'base', 'basil', 'baked', 'baked'];

// links: { order, menu, story } - absolute or site-relative URLs in the page language.
export function pageMarkup(img, S, links) {
  const chapter = (i, h, bg, color, side, body) => {
    const center = side === 'center';
    const flow = center ? 'flex-direction: column; align-items: center' : `flex-direction: ${side === 'right' ? 'row-reverse' : 'row'}; flex-wrap: wrap; align-items: flex-start`;
    const pin = center ? 'var(--pin-c, 128px)' : 'var(--pin, 128px)';
    const text = center ? 'flex: 0 0 auto; max-width: calc(880px * var(--k, 1)); text-align: center' : 'flex: 1 1 calc(340px * var(--k, 1)); max-width: calc(620px * var(--k, 1))';
    const still = center ? 'flex: 0 0 auto; width: 100%' : 'flex: 1 1 calc(340px * var(--k, 1))';
    return `
<section data-pz-chapter style="position: relative; box-sizing: border-box; min-height: calc(var(--vh, 0px) * ${h}); padding: ${pin} ${PADX} ${i === 4 ? 'var(--end-pad, 88px)' : '88px'}; display: flex; ${flow}; gap: 32px; ${bg}; color: ${color}">
<div data-pz-text style="${text}; position: sticky; top: ${pin}; z-index: 3; opacity: var(--o, 1); transform: translateY(calc((1 - var(--o, 1)) * 26px))"><div style="zoom: var(--k, 1)">
${body}
</div></div>
<div style="${still}; display: var(--static-disp, block); visibility: var(--static-vis, visible)"><div style="max-width: 500px; margin: 0 auto">
<img src="${img(STILL[i])}" alt="${esc(S.alts[i])}" width="1254" height="1254" loading="lazy" decoding="async" style="display: block; width: 100%; height: auto">
</div></div>
</section>`;
  };
  const label = (ix, text, color, dot, center) =>
    `<div style="display: flex; align-items: center;${center ? ' justify-content: center;' : ''} gap: 10px; font-family: ${FM}; font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; color: ${color}"><span style="width: 6px; height: 6px; border-radius: 50%; background: ${dot}"></span><span style="font-family: ${FD}; font-size: 14px; letter-spacing: -0.01em">${ix}</span><span>${esc(text)}</span></div>`;
  const h2 = (text) =>
    `<h2 style="margin: 14px 0 0; font-family: ${FD}; font-weight: 400; font-size: clamp(40px, 5.6vw, 84px); line-height: 0.94; letter-spacing: -0.02em; text-transform: uppercase">${red(text)}</h2>`;
  const para = (text, color, center) =>
    `<p style="margin: 20px ${center ? 'auto' : '0'} 0; max-width: ${center ? '64ch' : '46ch'}; font-size: 17px; line-height: 1.55; color: ${color}">${nb(esc(text))}</p>`;
  const btn = (text, href, bg, color, border, external) =>
    `<a href="${esc(href)}"${external ? ' target="_blank" rel="noreferrer"' : ''} style="display: inline-flex; align-items: center; min-height: 48px; box-sizing: border-box; padding: 0 22px; border-radius: 999px; background: ${bg}; color: ${color}; border: 1.5px solid ${border}; font-family: ${FM}; font-size: 12px; letter-spacing: 0.08em; text-transform: uppercase; text-decoration: none">${esc(text)}</a>`;
  const chip = (text) =>
    `<span style="padding: 7px 12px; border-radius: 999px; border: 1px solid rgba(0, 0, 0, 0.3); font-family: ${FM}; font-size: 11px; letter-spacing: 0.06em; text-transform: uppercase">${esc(text)}</span>`;
  const fact = ([a, b]) =>
    `<div style="display: flex; flex-direction: column; gap: 6px; padding-top: 12px; border-top: 1px solid rgba(255, 254, 249, 0.3)"><span style="font-family: ${FD}; font-size: 30px; line-height: 1; letter-spacing: -0.01em">${esc(a)}</span><span style="font-family: ${FM}; font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; color: rgba(255, 254, 249, 0.72)">${esc(b)}</span></div>`;
  const { c1, c2, c3, c4, c5 } = S;

  return `<div data-pz-page style="position: relative; overflow-x: clip; background: ${PAPER}; color: ${INK}; font-family: ${FS}; font-weight: 400; -webkit-font-smoothing: antialiased">
<main id="main" data-pz-track style="position: relative">
<div data-pz-live aria-hidden="true" style="position: absolute; inset: 0; z-index: 2; pointer-events: none; visibility: var(--live-vis, hidden)">
<div style="position: sticky; top: 0; height: var(--vh, 820px); overflow: hidden">
<div data-pz-mover style="position: absolute; left: 0; top: 0; width: var(--live-size, 480px); transform: translate(calc(var(--px, 0) * 1px - 50%), calc(var(--py, 0) * 1px - 50%)) scale(var(--ps, 1))">
${pizzaMarkup(img, S)}
</div>
</div>
</div>
${chapter(0, 1.25, TILE, INK, 'left', `
${label('01', c1.label, 'rgba(0, 0, 0, 0.62)', RED)}
<h1 style="margin: 14px 0 0; font-family: ${FD}; font-weight: 400; font-size: clamp(48px, 7.2vw, 108px); line-height: 0.9; letter-spacing: -0.025em; text-transform: uppercase">${red(c1.title)}</h1>
${para(c1.text, 'rgba(0, 0, 0, 0.72)')}
<div style="margin-top: 28px; display: flex; flex-wrap: wrap; gap: 12px">
${btn(c1.order, links.order, RED, PAPER, RED, true)}
${btn(c1.menu, links.menu, 'transparent', INK, INK)}
</div>`)}
${chapter(1, 1.7, `background: ${RED}`, PAPER, 'right', `
${label('02', c2.label, 'rgba(255, 254, 249, 0.92)', PAPER)}
${h2(c2.title)}
${para(c2.text, 'rgba(255, 254, 249, 0.94)')}`)}
${chapter(2, 2.4, TILE, INK, 'center', `
${label('03', c3.label, 'rgba(0, 0, 0, 0.62)', RED, true)}
${h2(c3.title)}
${para(c3.text, 'rgba(0, 0, 0, 0.72)', true)}`)}
${chapter(3, 1.7, `background: ${INK}`, PAPER, 'left', `
${label('04', c4.label, 'rgba(255, 254, 249, 0.72)', RED)}
${h2(c4.title)}
${para(c4.text, 'rgba(255, 254, 249, 0.78)')}
<div style="margin-top: 28px; max-width: 420px; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px">
${c4.facts.map(fact).join('\n')}
</div>`)}
${chapter(4, 1, TILE, INK, 'left', `
${label('05', c5.label, 'rgba(0, 0, 0, 0.62)', RED)}
${h2(c5.title)}
<div style="margin-top: 16px; font-family: ${FD}; font-size: clamp(34px, 4vw, 56px); line-height: 1; letter-spacing: -0.01em; color: ${RED}">${nb(esc(c5.price))}</div>
<div style="margin-top: 22px; font-family: ${FM}; font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; color: rgba(0, 0, 0, 0.62)">${esc(c5.more)}</div>
<div style="margin-top: 10px; display: flex; flex-wrap: wrap; gap: 8px">
${c5.chips.map(chip).join('')}
</div>
${para(c5.text, 'rgba(0, 0, 0, 0.72)')}
<div style="margin-top: 28px; display: flex; flex-wrap: wrap; gap: 12px">
${btn(c5.order, links.order, RED, PAPER, RED, true)}
${btn(c5.menu, links.menu, 'transparent', INK, INK)}
</div>
<a href="${esc(links.story)}" style="display: inline-block; margin-top: 22px; font-family: ${FM}; font-size: 12px; letter-spacing: 0.08em; text-transform: uppercase; color: ${INK}; text-decoration: underline; text-decoration-color: ${RED}; text-decoration-thickness: 2px; text-underline-offset: 5px">${esc(c5.story)}</a>`)}
</main>
</div>`;
}

// Scroll driver. Needs: page root, a function that returns the live pizza root, and pzApply.
// It also flies the live pizza around the screen: one resting place per chapter (P), and a
// transition between neighbours (TR: from c, to c, height of the arc as a share of the screen).
export const PAGE_JS = `function pzPage(page, apply, getLive) {
  var chapters = [].slice.call(page.querySelectorAll('[data-pz-chapter]'));
  var texts = [].slice.call(page.querySelectorAll('[data-pz-text]'));
  var header = document.querySelector('.signa-header');
  // Reduced motion: the pizza still follows the scroll, but does not bob or keep turning on its own.
  var calm = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var st = { live: false, narrow: false, c: -1, raf: 0, t0: Date.now(), P: [], B: 480, vw: 0, vh: 0, cx: -1e5, cy: -1e5, R: 0, spin: 0, tl: 0 };
  var vars = ['--k', '--vh', '--pin', '--pin-c', '--live-vis', '--live-size', '--static-vis', '--static-disp', '--end-pad'];
  var TR = [[0.58, 1.05, 0.1], [1.6, 2.04, 0.05], [2.78, 3.1, 0.03], [3.6, 3.95, 0.06]];
  function layout() {
    var vh = window.innerHeight, vw = page.clientWidth || window.innerWidth;
    var hh = header ? header.offsetHeight : 60;
    st.live = vh <= 1500;
    st.narrow = vw < 820 || vh > vw * 1.2;
    var k = st.narrow ? 1 : Math.max(1, Math.min(1.5, vw / 1440, vh / 860));
    st.vw = vw;
    st.vh = vh;
    if (!st.live) { vars.forEach(function (k) { page.style.removeProperty(k); }); texts.forEach(function (t) { t.style.removeProperty('--o'); }); return; }
    var set = function (k, v) { page.style.setProperty(k, v); };
    var pin = st.narrow ? hh + 28 : Math.round(Math.max(hh + 50, vh * 0.2));
    var pinC = st.narrow ? hh + 28 : hh + 42;
    var B = Math.round(st.narrow ? Math.min(vw * 0.9, vh * 0.5) : Math.min(vw * 0.43, (vh - hh) * 0.8));
    set('--k', String(Math.round(k * 1000) / 1000));
    set('--vh', vh + 'px');
    set('--pin', pin + 'px');
    set('--pin-c', pinC + 'px');
    set('--live-vis', 'visible');
    set('--live-size', B + 'px');
    set('--static-vis', 'hidden');
    set('--static-disp', st.narrow ? 'none' : 'block');
    // Free space under the pinned text of chapter i.
    var hgt = function (i) { return texts[i].getBoundingClientRect().height; };
    var zone = function (i, top) { var t = top + hgt(i) + 16, h = Math.max(140, vh - 12 - t); return { y: t + h / 2, h: h }; };
    var z, P = [];
    if (st.narrow) {
      z = zone(0, pin);
      var d0 = Math.min(vw * 0.96, z.h * 1.3), t0 = z.y - z.h / 2, y0 = Math.max(z.y, t0 + d0 * 0.47);
      if (y0 + d0 * 0.27 > vh - 8) { d0 = (vh - 8 - t0) / 0.74; y0 = t0 + d0 * 0.47; }
      P[0] = { x: vw * 0.5, y: y0, d: d0 };
      z = zone(1, pin); P[1] = { x: vw * 0.5, y: z.y, d: Math.min(vw * 0.92, z.h) };
      z = zone(2, pinC); P[2] = { x: vw * 0.5, y: z.y, d: Math.min(vw * 0.92, z.h) };
      var R3 = vw * 0.64, tb = pin + hgt(3);
      P[3] = { x: vw * 0.62, y: Math.max(tb + 28 + R3, vh - R3 * 0.75), d: R3 / 0.4 };
      z = zone(4, pin); P[4] = { x: vw * 0.5, y: z.y, d: Math.min(vw * 0.92, z.h) };
    } else {
      P[0] = { x: vw * 0.73, y: vh * 0.53, d: B * 1.12 };
      P[1] = { x: vw * 0.28, y: vh * 0.56, d: B };
      z = zone(2, pinC); P[2] = { x: vw * 0.5, y: z.y, d: Math.min(z.h * 0.96, vw * 0.62) };
      // Oven: as big as the free corner allows, the edge passes just outside the pinned text.
      var tr = texts[3].getBoundingClientRect().right + 24, tb3 = pin + hgt(3) + 24, cx = vw * 0.86, cy = vh * 1.02;
      var R = Math.max(B * 0.76, Math.min(Math.sqrt((cx - tr) * (cx - tr) + (cy - tb3) * (cy - tb3)), vh * 0.95));
      P[3] = { x: cx, y: cy, d: R / 0.4 };
      var r4 = texts[4].getBoundingClientRect().right + 24, fw = vw - r4 - 16;
      var disc = Math.max(B * 0.8, Math.min(fw * 0.74, (vh - hh) * 0.66));
      P[4] = { x: r4 + fw / 2, y: hh + (vh - hh) * 0.5, d: disc / 0.8 };
    }
    // The pizza lets go of the screen when the story ends (the bottom of the last chapter reaches the
    // bottom of the screen); the last text must let go at the same moment, or the pizza scrolls up into
    // it while it is still pinned. The padding under the text makes the two moments meet.
    set('--end-pad', Math.max(88, Math.round(vh - pin - hgt(4))) + 'px');
    st.P = P;
    st.B = B;
    st.c = -1;
  }
  function pose(c) {
    var P = st.P, cur = P[0], i, t, e;
    for (i = 0; i < TR.length; i++) {
      t = (c - TR[i][0]) / (TR[i][1] - TR[i][0]);
      if (t <= 0) break;
      if (t > 1) t = 1;
      e = t * t * (3 - 2 * t);
      cur = { x: P[i].x + (P[i + 1].x - P[i].x) * e, y: P[i].y + (P[i + 1].y - P[i].y) * e - st.vh * TR[i][2] * Math.sin(Math.PI * t), d: P[i].d * Math.pow(P[i + 1].d / P[i].d, e) };
    }
    return cur;
  }
  function frame() {
    st.raf = window.requestAnimationFrame(frame);
    if (!st.live) return;
    var vh = window.innerHeight, c = 0, i, r;
    for (i = 0; i < chapters.length; i++) {
      r = chapters[i].getBoundingClientRect();
      if (r.top <= 0 && r.height > 0) c = i + Math.min(1, -r.top / r.height);
    }
    var live = getLive();
    // On the last chapter the pizza keeps turning very slowly (4 degrees a second) while it is in view.
    var now = Date.now(), dt = Math.min(0.1, (now - (st.tl || now)) / 1000), w = calm ? 0 : Math.max(0, Math.min(1, (c - 3.75) / 0.2));
    st.tl = now;
    st.spin = w > 0 ? st.spin + dt * 4 * w : 0;
    if (live && ((c < 0.3 && !calm) || w > 0 || Math.abs(c - st.c) > 0.0004)) {
      apply(live, c, calm ? 0 : Math.sin((now - st.t0) / 900), st.spin * w);
      if (Math.abs(c - st.c) > 0.0004) {
        var p = pose(c), m = live.parentNode;
        st.cx = p.x; st.cy = p.y; st.R = p.d * 0.4;
        m.style.setProperty('--px', String(Math.round(p.x * 10) / 10));
        m.style.setProperty('--py', String(Math.round(p.y * 10) / 10));
        m.style.setProperty('--ps', String(Math.round(p.d / st.B * 1000) / 1000));
        live.style.setProperty('--fly', String(Math.round((Math.max(p.x, st.vw - p.x) + 0.35 * p.d) / p.d * 1000)));
        live.style.setProperty('--spread', st.narrow ? '0.66' : '1');
      }
      st.c = c;
    }
    for (i = 0; i < texts.length; i++) {
      r = texts[i].getBoundingClientRect();
      var o = (vh * (st.narrow ? 0.6 : 0.88) - r.top) / (vh * 0.22);
      // The next chapter's text rises through the flying pizza: keep it hidden while they overlap.
      var dx = Math.max(r.left - st.cx, 0, st.cx - r.right), dy = Math.max(r.top - st.cy, 0, st.cy - r.bottom);
      o = Math.min(o, 1 - (st.R - Math.sqrt(dx * dx + dy * dy) + 10) / (vh * 0.12));
      texts[i].style.setProperty('--o', String(o < 0 ? 0 : o > 1 ? 1 : Math.round(o * 100) / 100));
    }
  }
  layout();
  window.addEventListener('resize', layout);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
  st.raf = window.requestAnimationFrame(frame);
}`;

// Page entry: start the scroll driver, then pull in the layers that wait in data-src / data-href,
// in document order (dough, sauce, cheese, basil, baked), after the first screen has loaded.
export const INIT_JS = `(function () {
  var page = document.querySelector('[data-pz-page]');
  if (!page) return;
  var live = page.querySelector('[data-pz-root]');
  pzApply(live, 0, 0);
  pzPage(page, pzApply, function () { return live; });
  var done = false;
  function loadAll() {
    if (done) return;
    done = true;
    [].forEach.call(page.querySelectorAll('[data-src], [data-href]'), function (el) {
      var s = el.getAttribute('data-src');
      if (s) { el.setAttribute('src', s); el.removeAttribute('data-src'); return; }
      el.setAttribute('href', el.getAttribute('data-href'));
      el.removeAttribute('data-href');
    });
  }
  if (document.readyState === 'complete') loadAll();
  else {
    window.addEventListener('load', loadAll);
    window.addEventListener('scroll', loadAll, { passive: true, once: true });
  }
})();`;
