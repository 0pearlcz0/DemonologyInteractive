// Two stopwatches: they survive an app restart and are also shown in the journal.
let clocks = { hunt: 0, game: 0, ...read('timers') };
const TIMERS = [['hunt', 'Since last hunt', 'Od posledního lovu'], ['game', 'Since game start', 'Od začátku hry']];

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
    el('button', 'wide', 'Stop', () => {
      if (!clocks[key]) return;
      const times = read('times') || {};
      times[key] = [Math.floor((Date.now() - clocks[key]) / 1000), ...(times[key] || [])].slice(0, 5);
      write('times', times);
      set(0);
    }));
  const last = (read('times') || {})[key] || [];
  card.append(...last.map(s => el('small', '', `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`)));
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

// Holding a ghost card crosses it out, holding it again brings it back.
const plainCard = card;
card = function (g, extra) {
  const c = plainCard(g, extra);
  if (hunt.struck.includes(g.name)) c.classList.add('struck');
  c.oncontextmenu = e => {
    e.preventDefault();
    hunt.struck = hunt.struck.includes(g.name) ? hunt.struck.filter(n => n !== g.name) : [...hunt.struck, g.name];
    write('hunt', hunt);
    navigator.vibrate?.(30);
    render();
  };
  return c;
};
