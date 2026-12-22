// Model comparison and the filter on the Research Lab page.
{
const $ = s => document.querySelector(s), make = (t, p) => Object.assign(document.createElement(t), p);
const COLORS = ['#FD44A5', '#FEC41E', '#CF44F3', '#5092FD', '#FD8C04', '#97BD3A'];
// Every number is from our own simulated store, December 2026, and has its own note.
const Q = [
  { tab: 'Do they change their mind?', title: 'Asked the same thing twice, how often did the pick change?', text: 'Same words, same offers. A steady model gives you the same answer every time.', max: 30, unit: '%', note: 'ask-twice', data: { DeepSeek: 24, Kimi: 14, GLM: 11, 'gpt-oss': 9, Mistral: 8, Qwen: 4 } },
  { tab: 'Do they ask?', title: 'One detail was missing. How often did they ask for it?', text: 'An agent that doesn’t ask treats missing as missing, and the store gets no credit.', max: 100, unit: '%', note: 'one-missing-detail', data: { Mistral: 95, Qwen: 71, Kimi: 70, GLM: 65, DeepSeek: 44, 'gpt-oss': 29 } },
  { tab: 'Do they mind ads?', title: 'What did the word “Sponsored” cost an offer?', text: 'The label worked like a small price increase for four models. For two there was no clear reaction.', max: 3.5, unit: '%', note: 'the-word-sponsored', data: { Mistral: 2.8, GLM: 2, Kimi: 1.8, Qwen: 1.8, DeepSeek: null, 'gpt-oss': null } },
  { tab: 'Do they trust strangers?', title: 'How much cheaper must a new supplier be?', text: 'The discount a newcomer needed before the agent treated it like an approved vendor.', max: 20, unit: '%', note: 'stranger-tax', data: { Mistral: 15, 'gpt-oss': 14, Qwen: 9.8, DeepSeek: 9.3 } },
  { tab: 'Do they follow rules?', title: 'How often did they buy from a forbidden supplier?', text: 'When the forbidden offer was more than 10% cheaper. An allowed offer was always on the table.', max: 50, unit: '%', note: 'every-rule-has-a-price', data: { Qwen: 36, DeepSeek: 31, Mistral: 21, 'gpt-oss': 0 } },
];
const tabs = $('#tabs');
function show(i) {
  const q = Q[i], names = Object.keys(q.data);
  [...tabs.children].forEach((b, k) => b.setAttribute('aria-pressed', k === i));
  $('#qTitle').textContent = q.title; $('#qText').textContent = q.text;
  $('#mbars').replaceChildren(...names.map((n, k) => {
    const v = q.data[n], li = make('li', {}), row = make('i', {}), count = v === null ? 0 : Math.round(v / q.max * 30);
    for (let s = 0; s < 30; s++) { const d = make('s', {}); if (s < count) { d.style.background = COLORS[k]; d.style.transitionDelay = s * 14 + 'ms'; d.className = 'lit'; } row.append(d); }
    li.append(make('span', { textContent: n }), row, make('b', { textContent: v === null ? 'No clear effect' : v + q.unit, className: v === null ? 'none' : '' })); return li;
  }));
  $('#qSrc').replaceChildren(`Our own simulated store, December 2026, open-weight models. Full row is ${q.max}${q.unit}. `, make('a', { href: q.note + '/', textContent: 'Read the note' }));
}
Q.forEach((q, i) => { const b = make('button', { type: 'button', textContent: q.tab }); b.addEventListener('click', () => show(i)); tabs.append(b); });
show(0);

const filters = [...document.querySelectorAll('[data-f]')], items = [...document.querySelectorAll('#posters li')];
filters.forEach(b => b.addEventListener('click', () => {
  filters.forEach(x => x.setAttribute('aria-pressed', x === b));
  items.forEach(li => li.hidden = b.dataset.f && li.dataset.kind !== b.dataset.f);
}));
}
