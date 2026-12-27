// Two stopwatches: they survive an app restart and are also shown in the journal.
let clocks = { hunt: 0, smudge: 0, ...read('timers') };
const TIMERS = [['hunt', 'Since last hunt', 'Od posledního lovu'], ['smudge', 'Since smudge', 'Od vykouření']];

function timerCard(key, label) {
  const card = el('div', 'timer');
  const out = el('b');
  const set = value => { clocks[key] = value; write('timers', clocks); render(); };
  const tick = () => {
    const s = clocks[key] ? Math.floor((Date.now() - clocks[key]) / 1000) : 0;
    out.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  };
  tick();
  const id = setInterval(() => (out.isConnected ? tick() : clearInterval(id)), 250);
  card.append(el('span', '', label), out,
    el('button', 'wide', clocks[key] ? L('Restart', 'Znovu') : L('Start', 'Start'), () => set(Date.now())),
    el('button', 'wide', 'Stop', () => set(0)));
  return card;
}

const timerRow = () => {
  const row = el('div', 'grid');
  row.append(...TIMERS.map(([key, en, cs]) => timerCard(key, L(en, cs))));
  return row;
};
VIEWS.timer = view => view.append(timerRow());

const renderWithoutTimers = render;
render = function () {
  renderWithoutTimers();
  if (tab === 'journal') $('view').prepend(timerRow());
};
addEventListener('DOMContentLoaded', () => render());
