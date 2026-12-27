let lastHunt = hunt;
const time = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

const renderBeforeExtras = render;
render = function () {
  // A finished hunt gets its duration and map before anything is reset.
  const list = stats(), latest = list[0];
  if (latest && latest.d === undefined && Date.now() - latest.at < 5000) {
    latest.d = clocks.game ? Math.round((latest.at - clocks.game) / 1000) : 0;
    latest.map = lastHunt.map || '';
    write('history', list);
  }
  // A new hunt object means a new hunt: restart the timers.
  if (hunt !== lastHunt) {
    lastHunt = hunt;
    clocks = { hunt: 0, game: Date.now() };
    write('timers', clocks);
  }
  renderBeforeExtras();
  if (tab !== 'journal') return;

  const view = $('view'), keys = Object.keys(EVIDENCE);
  view.querySelectorAll('.grid > .ev').forEach((button, n) => {
    button.oncontextmenu = e => {
      e.preventDefault();
      if (hunt.marks[keys[n]] === 'no') delete hunt.marks[keys[n]]; else hunt.marks[keys[n]] = 'no';
      write('hunt', hunt); navigator.vibrate?.(30); render();
    };
  });

  const pick = el('select', 'wide');
  pick.append(el('option', '', L('Choose map…', 'Vyber mapu…')), ...ITEMS.maps.map(([name]) => el('option', '', name)));
  pick.options[0].value = '';
  pick.value = hunt.map || '';
  pick.onchange = () => { hunt.map = pick.value; write('hunt', hunt); };
  view.prepend(pick);
};

const basicHistory = VIEWS.history;
VIEWS.history = view => {
  const list = stats(), timed = list.filter(h => h.d > 0).map(h => h.d);
  const top = values => Object.entries(values.reduce((a, v) => (v ? { ...a, [v]: (a[v] || 0) + 1 } : a), {})).sort((a, b) => b[1] - a[1])[0];
  const add = (label, value) => view.append(el('p', '', `${label}: ${value}`));
  if (timed.length) {
    add(L('Average time', 'Průměrný čas'), time(Math.round(timed.reduce((a, b) => a + b) / timed.length)));
    add(L('Fastest', 'Nejrychlejší'), time(Math.min(...timed)));
  }
  const ghost = top(list.map(h => h.ghost)), map = top(list.filter(h => h.ok).map(h => h.map));
  if (ghost) add(L('Most common ghost', 'Nejčastější duch'), `${ghost[0]} (${ghost[1]}×)`);
  if (map) add(L('Best map', 'Nejúspěšnější mapa'), `${map[0]} (${map[1]}×)`);
  basicHistory(view);

  // Backup as text: copy it somewhere safe, paste it back after a reinstall.
  const box = el('textarea');
  box.rows = 3;
  box.placeholder = L('Backup text', 'Text zálohy');
  view.append(el('h2', '', L('Backup', 'Záloha')), box,
    el('button', 'wide', L('Copy backup', 'Zkopírovat zálohu'), () => {
      box.value = JSON.stringify(stats()); box.select();
      navigator.clipboard?.writeText(box.value).catch(() => {});
    }),
    el('button', 'wide', L('Restore from text', 'Obnovit z textu'), () => {
      try {
        const data = JSON.parse(box.value);
        if (!Array.isArray(data) || !data.every(h => h && typeof h.ghost === 'string' && h.at)) throw new Error();
        const merged = [...new Map([...data, ...stats()].map(h => [h.at, h])).values()].sort((a, b) => b.at - a.at);
        write('history', merged); render();
      } catch (e) { box.value = ''; box.placeholder = L('This is not a valid backup.', 'Tohle není platná záloha.'); }
    }));
};
