// One hundred sprinkles tell the whole story. Each [data-scene] element is a
// place on the page; a scene says where its sprinkles sit inside that element.
// Scrolling moves every sprinkle from one scene to the next.
{
const N = 100, TAU = Math.PI * 2;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const C = { pink: '#FD44A5', yellow: '#FEC41E', orange: '#FD8C04', purple: '#CF44F3', blue: '#5092FD', green: '#97BD3A', blush: '#FCEAF2', ink: '#150A12', faded: '#E8C5D5', dim: '#49363F', rose: '#E03188', greyed: '#D9B3C6', mute: '#A98FA0' };
const rgb = Object.fromEntries(Object.entries(C).map(([k, h]) => [k, [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))]));
const CANDY = ['pink', 'yellow', 'purple', 'blue', 'orange', 'green'];
const ONPINK = ['yellow', 'purple', 'blue', 'orange', 'green', 'blush'];
const calm = matchMedia('(prefers-reduced-motion: reduce)');

// Same "random" numbers on every visit
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const R = Array.from({ length: N }, () => [rnd(), rnd(), rnd(), rnd()]);

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const sp = (x, y, l, r, c, a = 1) => ({ x, y, l, r, c, a });
const gone = (i, w, h) => sp(w * R[i][0], h * (.2 + .6 * R[i][1]), 6, R[i][2] * TAU, 'pink', 0);
const num = (el, k) => el.closest(`[data-${k}]`).dataset[k];

// Rows of slanted sprinkles
function rows(count, x0, y0, cols, dx, dy, l, color, from = 0) {
  return Array.from({ length: count }, (_, k) => sp(x0 + (k % cols) * dx, y0 + Math.floor(k / cols) * dy, l, 1.2 + (R[(from + k) % N][3] - .5) * .25, color(k)));
}
const fill = (list, w, h) => { while (list.length < N) list.push(gone(list.length, w, h)); return list; };

// Sprinkles thrown around the big claw
function burst(w, h, count, palette, time) {
  return Array.from({ length: N }, (_, i) => {
    if (i >= count || (W < 900 && i >= 12)) return sp(w * (.5 + (R[i][0] - .5) * .3), h * (.45 + (R[i][1] - .5) * .3), h * .03, R[i][2] * TAU, palette[i % palette.length], 0);
    const a = i / count * TAU + R[i][0] * .5, d = .47 + R[i][1] * .26;
    let x = w * .5 + Math.cos(a) * Math.max(w, h) * d, y = h * .45 + Math.sin(a) * h * d;
    if (x < w * .04) { x = w * (.06 + R[i][2] * .8); y = R[i][3] < .5 ? -h * (.02 + R[i][0] * .08) : h * (.97 + R[i][0] * .1); } // keep clear of the text
    if (W < 900) { const right = i % 2; x = w * (right ? .74 + R[i][2] * .28 : -.02 + R[i][2] * .2); y = h * (right ? .06 + R[i][3] * .3 : .6 + R[i][3] * .38); }
    return sp(x, y + Math.sin(time * .9 + i) * 5, clamp(h * .075, 30, 62), R[i][2] * TAU + Math.sin(time * .5 + i) * .15, palette[i % palette.length]);
  });
}
const bigClaw = (w, h, time) => ({ x: w * .5, y: h * .43 + Math.sin(time * .8) * 6, s: Math.min(w * 1.04, h * 1.02), r: Math.sin(time * .5) * .02, a: 1 });
const noClaw = (x, y) => ({ x, y, s: 20, r: 0, a: 0 });

const SCENES = {
  hero: (el, w, h, t) => ({ s: burst(w, h, 18, ONPINK, t), claw: bigClaw(w, h, t) }),

  drift(el, w, h) {
    const d = w / 12, l = clamp(d * 1.15, 26, 62), out = [];
    for (let k = 0; k < 12; k++) out.push(sp(d * (k + .5), h * .22, l, 1.2 + (R[k][3] - .5) * .25, k < 6 ? 'pink' : 'faded'));
    const row = [1, 0, 2, 1, 2, 0], pal = ['blue', 'yellow', 'purple', 'green', 'orange', 'blue'];
    for (let r = 0; r < 3; r++) for (let k = 0; k < 12; k++) { const hit = k > 5 && row[k - 6] === r; out.push(sp(d * (k + .5), h * (.61 + r * .16), l * (hit ? 1 : .55), 1.2 + (R[out.length][3] - .5) * .25, hit ? pal[k - 6] : 'faded')); }
    return { s: fill(out, w, h), claw: noClaw(w * .2, h * .2) };
  },

  share(el, w, h) {
    const on = Math.round(+num(el, 'share')), dx = w / 10, dy = h / 10;
    return { s: rows(N, dx / 2, dy / 2, 10, dx, dy, Math.min(dx, dy) * .92, k => k < on ? CANDY[k % 6] : 'faded'), claw: noClaw(w * .5, h * .5) };
  },

  switch(el, w, h) {
    const a = +num(el, 'agent'), b = +num(el, 'shopper'), d = w / Math.max(b, 20), l = clamp(d * 1.9, 26, 74), out = [];
    for (let k = 0; k < Math.ceil(a); k++) { const part = Math.min(1, a - k); out.push(sp(d * .5 + k * d, h * .31 + l * (1 - part) * .45, l * part, 1.25, 'pink')); }
    for (let k = 0; k < b; k++) out.push(sp(d * .5 + k * d, h * .71, l, 1.25, 'ink'));
    return { s: fill(out, w, h), claw: noClaw(w * .3, h * .3) };
  },

  groups(el, w, h) {
    const g = num(el, 'groups').split(',').map(Number), d = w / 20, dy = h * .1, l = Math.min(dy * .86, d * 1.7), out = [];
    [['.12', k => CANDY[k % 6]], ['.33', () => 'faded'], ['.76', () => 'faded']].forEach(([y, c], i) => out.push(...rows(g[i], d * .5, h * y, 20, d, dy, l, c, out.length)));
    return { s: fill(out, w, h), claw: noClaw(w * .5, h * .2) };
  },

  year(el, w, h) {
    const d = w / 12, l = clamp(h * .22, 44, 86), P = ONPINK;
    return { s: fill([...rows(12, d * .4, h * .28, 12, d, 0, l, k => k ? 'rose' : 'yellow'), ...rows(12, d * .4, h * .8, 12, d, 0, l, k => P[(k * 5) % 6])], w, h), claw: noClaw(w * .9, h * .8) };
  },

  funnel(el, w, h) {
    const small = w < 720, x0 = small ? 6 : w * .32, W = w - x0 - 8, per = small ? 32 : 48, d = W / per, l = small ? 18 : 30;
    const cells = [...el.children].map(c => [c.offsetTop, c.offsetHeight]);
    const at = (i, f) => cells[i][0] + cells[i][1] * f;
    const out = [...rows(5, x0 + 14, at(1, small ? .72 : .5), 5, small ? 44 : 78, 0, small ? 52 : 74, k => CANDY[k + 1] || 'yellow'), ...rows(95, x0 + 4, at(0, small ? .5 : .36), per, d, small ? 27 : 46, l, () => 'dim', 5)];
    out.slice(0, 5).forEach((o, k) => { o.r = [1.2, 2, 1.3, 1.75, 1.05][k]; });
    const s = small ? Math.min(210, w * .47) : cells[2][1] * .86;
    return { s: out, claw: { x: x0 + s * .5, y: at(2, small ? .62 : .54), s, r: 0, a: 1 } };
  },

  engine(el, w, h, t) {
    const A = el.querySelector('.a'), B = el.querySelector('.b'), small = w < 860;
    const mid = e => [e.offsetLeft + e.offsetWidth / 2, e.offsetTop + e.offsetHeight / 2];
    const [ax, ay] = mid(A), [bx, by] = mid(B), cx = w / 2, cy = small ? h * .44 : h * .5;
    const s = small ? 190 : h * .7;
    const lane = (i, n, x1, y1, x2, y2, off, pal) => {
      const u = ((i / n + R[i][0] * .05 + t * .09) % 1 + 1) % 1, nx = small ? off : 0, ny = small ? 0 : off, wave = Math.sin(u * Math.PI);
      const edge = clamp(Math.min(u, 1 - u) * 7);
      return sp(mix(x1, x2, u) + nx * wave + (small ? (R[i][1] - .5) * 16 : 0), mix(y1, y2, u) + ny * wave + (small ? 0 : (R[i][1] - .5) * 16), small ? 24 : 30, (small ? Math.PI / 2 : 0) + (R[i][2] - .5) * .5, pal, edge);
    };
    const ea = small ? [ax, A.offsetTop + A.offsetHeight] : [A.offsetLeft + A.offsetWidth, ay], eb = small ? [bx, B.offsetTop] : [B.offsetLeft, by];
    const out = R.map((_, i) => i < 6 ? lane(i, 6, ...ea, cx, cy, -44, 'ink') : i < 13 ? lane(i, 7, cx, cy, ...ea, 44, ['pink', 'yellow', 'purple', 'blue'][i % 4]) : i < 20 ? lane(i, 7, ...eb, cx, cy, small ? 92 : 0, ['pink', 'orange', 'green'][i % 3]) : gone(i, w, h));
    return { s: out, claw: { x: cx, y: cy, s, r: Math.sin(t * .7) * .04, a: 1 }, live: true };
  },

  card(el, w, h) {
    const lost = el.classList.contains('lost'), s = Math.min(170, w * .56);
    return { s: fill([], w, h), claw: { x: w - s * .5, y: s * .44, s, r: lost ? .5 : 0, a: lost ? .35 : 1 } };
  },

  games(el, w, h) {
    const A = el.querySelector('.g1'), B = el.querySelector('.g2'), out = [], l = w < 720 ? 24 : 38;
    const box = e => [e.offsetLeft, e.offsetTop, e.offsetWidth, e.offsetHeight], [ax, ay, aw, ah] = box(A), [bx, by, bw, bh] = box(B);
    for (let k = 0; k < 64; k++) { const a = k * 2.4, d = Math.sqrt((k + .5) / 64); out.push(sp(ax + aw * .5 + Math.cos(a) * d * aw * .4, ay + ah * .34 + Math.sin(a) * d * ah * .25, l, R[k][2] * TAU, k % 16 ? 'greyed' : 'mute')); }
    const s = Math.min(bw * .5, bh * .5), cy = by + bh * .34;
    for (let k = 0; k < 18; k++) { const a = k / 18 * TAU; out.push(sp(bx + bw * .5 + Math.cos(a) * Math.min(bw * .43, s * .95), cy + Math.sin(a) * s * .62, l, R[k + 64][2] * TAU, ONPINK[k % 6])); }
    return { s: fill(out, w, h), claw: { x: bx + bw * .5, y: cy, s, r: 0, a: 1 } };
  },

  growth(el, w, h) {
    const now = (100 + +num(el, 'growth')) / 10, base = h - 48, dx = Math.min(w * .06, 34), dy = (base - 14) / 9, l = Math.min(dy * .95, 34), out = [];
    const col = (n, x, c) => { for (let k = 0; k < Math.ceil(n); k++) { const part = Math.min(1, n - k); out.push(sp(x + (k % 3) * dx, base - 14 - Math.floor(k / 3) * dy, l * Math.max(part, .35), .9, c(k))); } };
    col(10, dx * .5, () => 'dim'); col(now, w * .38 + dx * .5, k => CANDY[k % 6]);
    return { s: fill(out, w, h), claw: noClaw(w * .5, h * .5) };
  },

  team(el, w, h) {
    const box = el.getBoundingClientRect(), out = [];
    el.querySelectorAll('.face').forEach((f, n) => {
      const b = f.getBoundingClientRect(), r = b.width / 2, pal = n ? ['yellow', 'blue', 'blush', 'purple', 'green'] : ['yellow', 'pink', 'blush', 'blue', 'green'];
      [-2.4, -1.57, -.75, .75, 2.4].forEach((a, k) => out.push(sp(b.left - box.left + r + Math.cos(a) * r * .74, b.top - box.top + r + Math.sin(a) * r * .74, r * .3, a + 1.4 + k * .3, pal[k])));
    });
    return { s: fill(out, w, h), claw: noClaw(w * .5, h) };
  },

  close: (el, w, h, t) => ({ s: burst(w, h, 34, ONPINK, t), claw: bigClaw(w, h, t) }),
};
const LIVE = new Set(['hero', 'engine', 'close']);

// Where on the scroll each scene is centred
const canvas = $('#candy'), ctx = canvas.getContext('2d'), root = document.documentElement;
const claw = new Image(); claw.src = 'assets/claw.webp'; claw.onload = () => dirty = true;
const scenes = $$('[data-scene]').map(el => ({ el, key: el.dataset.scene, make: SCENES[el.dataset.scene], at: 0 }));
const pin = $('.pin'), steps = $$('.step');
let W = 0, H = 0, dpr = 1, dirty = true, lastY = -1;

function measure() {
  W = root.clientWidth; H = innerHeight; dpr = Math.min(2, devicePixelRatio || 1);
  canvas.width = W * dpr; canvas.height = H * dpr;
  const y = scrollY, max = root.scrollHeight - H, top = pin.getBoundingClientRect().top + y, track = pin.offsetHeight - H;
  const pinned = getComputedStyle($('.stage')).position === 'sticky';
  scenes.forEach((s, i) => {
    const n = steps.findIndex(e => e.contains(s.el)), b = s.el.getBoundingClientRect();
    s.at = pinned && n >= 0 ? top + track * (n + .5) / steps.length : clamp(b.top + y + b.height / 2 - H / 2, 0, max);
    s.step = pinned && n >= 0;
    if (!i) s.at = 0; else s.at = Math.max(s.at, scenes[i - 1].at + 1);
  });
  dirty = true;
}

const col = (a, b, t) => { const A = rgb[a], B = rgb[b]; return a === b || t <= 0 ? C[a] : t >= 1 ? C[b] : `rgb(${mix(A[0], B[0], t) | 0},${mix(A[1], B[1], t) | 0},${mix(A[2], B[2], t) | 0})`; };
const turn = (a, b, t) => { const d = ((b - a + Math.PI / 2) % Math.PI + Math.PI) % Math.PI - Math.PI / 2; return a + d * t; };

function pose(s, time) {
  const b = s.el.getBoundingClientRect(), p = s.make(s.el, b.width, b.height, time);
  p.dx = b.left; p.dy = b.top; return p;
}

function frame(ms) {
  requestAnimationFrame(frame);
  const y = scrollY, time = calm.matches ? 0 : ms / 1000;
  let i = 0; while (i < scenes.length - 1 && scenes[i + 1].at <= y) i++;
  const a = scenes[i], b = scenes[Math.min(i + 1, scenes.length - 1)];
  const moving = !calm.matches && (LIVE.has(a.key) || LIVE.has(b.key));
  if (!dirty && y === lastY && !moving) return;
  dirty = false; lastY = y;
  highlight();
  const raw = a === b ? 0 : clamp((y - a.at) / (b.at - a.at));
  const t = calm.matches ? (raw < .5 ? 0 : 1) : clamp((raw - .24) / .52);
  steps.forEach((e, n) => e.classList.toggle('on', (raw < .5 ? a : b).el === e.querySelector('.fig') || (n === 0 && i === 0) || (n === steps.length - 1 && i >= steps.length)));

  const p = pose(a, time), q = t > 0 ? pose(b, time) : p;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H); ctx.lineCap = 'round';
  const te = ease(t), cl = {}, side = { x: 0, y: 0 };
  for (const k of ['s', 'r', 'a']) cl[k] = mix(p.claw[k], q.claw[k], te);
  cl.x = mix(p.claw.x + p.dx, q.claw.x + q.dx, te) + side.x; cl.y = mix(p.claw.y + p.dy, q.claw.y + q.dy, te);
  const drawClaw = () => { if (cl.a < .01 || !claw.naturalWidth) return; ctx.save(); ctx.globalAlpha = cl.a; ctx.translate(cl.x, cl.y); ctx.rotate(cl.r + Math.sin(te * Math.PI) * .35); ctx.drawImage(claw, -cl.s / 2, -cl.s * .495, cl.s, cl.s * .99); ctx.restore(); };
  const under = a.key === 'engine' && t < .5 || b.key === 'engine' && t >= .5;
  if (!under) drawClaw();
  for (let n = 0; n < N; n++) {
    const u = p.s[n], v = q.s[n], w = ease(clamp(t * 1.45 - R[n][3] * .45));
    const al = mix(u.a, v.a, w); if (al < .02) continue;
    const arc = Math.sin(w * Math.PI) * (R[n][0] - .5) * 160;
    const x = mix(u.x + p.dx, v.x + q.dx, w) + arc, yy = mix(u.y + p.dy, v.y + q.dy, w);
    const l = mix(u.l, v.l, w); if (yy < -80 || yy > H + 80) continue;
    const thick = Math.max(3.5, l * .27), half = Math.max(.01, (l - thick) / 2), r = turn(u.r, v.r, w) + Math.sin(w * Math.PI) * (R[n][1] - .5) * 5;
    ctx.globalAlpha = al; ctx.strokeStyle = col(u.c, v.c, w); ctx.lineWidth = thick;
    ctx.beginPath(); ctx.moveTo(x - Math.cos(r) * half, yy + Math.sin(r) * half); ctx.lineTo(x + Math.cos(r) * half, yy - Math.sin(r) * half); ctx.stroke();
  }
  ctx.globalAlpha = 1; if (under) drawClaw();
}

root.classList.add('pinned');
measure(); requestAnimationFrame(frame);
addEventListener('resize', measure); addEventListener('load', measure);
document.fonts?.ready.then(measure);
const sizes = new ResizeObserver(measure); sizes.observe(document.body);

// Menu highlight: the section in the middle of the screen
const links = $$('.nav nav a'), sections = $$('main section');
let current;
function highlight() {
  const now = sections.filter(e => e.getBoundingClientRect().top <= H * .5).pop();
  if (now !== current) { current = now; links.forEach(l => l.classList.toggle('on', l.hash === '#' + now?.id)); }
}

// Try it: BearClaw opens one dollar above the other store, then matches it and
// adds perks if the agent pushes back. It never goes under the floor.
const usd = v => '$' + (v % 1 ? v.toFixed(2) : v), make = (t, x, c = '') => Object.assign(document.createElement(t), { textContent: x, className: c });
const LOW = 56, HIGH = 82, spot = v => (v - LOW) / (HIGH - LOW) * 100 + '%';
function deal() {
  const shelf = +$('#shelf').value, rival = +$('#rival').value, floor = Math.min(shelf, +$('#floor').value), member = $('#member').checked;
  const ship = $('#ship').checked, gifts = [$('#serum').checked && ['a travel-size serum', .5, 8], $('#points').checked && ['double points', .5, 2]].filter(Boolean);
  const open = Math.min(shelf, Math.max(floor, rival + 1)), last = Math.min(shelf, Math.max(floor, rival));
  const hello = member ? 'Dana is a member.' : 'Dana can join free at our checkout.', post = ship ? ', free next-day delivery' : '';
  const say = [['them', `Another store has it at ${usd(rival)}. Can you do better?`]];
  let price = open, worth = ship ? 3 : 0, cost = ship ? 1 : 0, won = open <= rival;
  say.push(['us', `${hello} ${usd(open)}${post}.`]);
  if (!won) {
    const gap = open - rival, bundle = gifts.map(g => g[0]).join(' and ');
    say.push(['them', `Still ${usd(gap)} more.`]);
    price = last; gifts.forEach(g => { cost += g[1]; worth += g[2]; });
    won = price <= rival || worth > price - rival;
    say.push(['us', price < open || bundle ? `${usd(price)}${bundle ? `, plus ${bundle}` : ''}. Final offer.` : `${usd(price)} is our final offer.`]);
  }
  const over = price - rival;
  say.push(['them', won ? (over > 0 ? 'The extras are worth more than the gap. Deal.' : 'Deal.') : 'Ordering from the other store.']);
  return { shelf, rival, floor, member, open, price, worth, cost, won, over, say };
}
function play(gap) {
  const d = deal(), slow = calm.matches ? 0 : gap;
  for (const k of ['shelf', 'rival', 'floor']) $(`#${k}Out`).textContent = usd(d[k]);
  const who = make('p', '', 'who'); who.append(make('span', 'BearClaw'), make('span', 'Dana’s agent'));
  $('#talkbox').replaceChildren(who, ...d.say.map(([c, x], i) => { const b = make('p', x, c); b.style.animationDelay = i * slow + 'ms'; return b; }));
  const line = $('#line').style; line.setProperty('--rival', spot(d.rival)); line.setProperty('--floor', spot(d.floor)); line.setProperty('--shelf', spot(d.shelf)); line.setProperty('--offer', spot(d.price));
  $('#kOffer').textContent = usd(d.price); $('#kRival').textContent = usd(d.rival); $('#kShelf').textContent = usd(d.shelf); $('#kFloor').textContent = usd(d.floor);
  $('#line').setAttribute('aria-label', `Your shelf price ${usd(d.shelf)}, other store ${usd(d.rival)}, your floor ${usd(d.floor)}, BearClaw’s offer ${usd(d.price)}`);
  const extra = d.worth ? `plus ${usd(d.worth)} in perks` : 'with no perks';
  const text = !d.won ? 'Your floor is a hard limit' : d.over > 0 ? `${usd(d.over)} above the other store, ${extra}` : d.over < 0 ? `Your price already wins, ${extra}` : `Same price as the other store, ${extra}`;
  const give = d.shelf - d.price + d.cost, list = document.createElement('ul');
  list.append(...(d.won ? [`Everyone else still pays ${usd(d.shelf)}`, give ? `This win costs you ${usd(give)}` : 'This win costs you nothing', d.member ? 'Member kept' : 'A new member can join at checkout'] : ['Order lost, and you know why', 'Floor respected', 'Try a lower floor or another perk']).map(x => make('li', x)));
  $('#result').classList.toggle('lost', !d.won);
  $('#result').replaceChildren(make('p', d.won ? 'Dana pays' : 'BearClaw stops at'), make('b', usd(d.price), 'big'), make('p', text), list);
  $('#without').textContent = d.rival < d.shelf ? `your page says ${usd(d.shelf)}, no one answers the agent, and the order goes to the other store.` : 'your page already has the best price, so the agent may pick you today. It has no reason to come back tomorrow.';
  dirty = true;
}
$('#limits').addEventListener('input', () => play(80)); play(0);
new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { play(650); o.disconnect(); } }, { threshold: .4 }).observe($('#talkbox'));
}
