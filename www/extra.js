const L = (en, cs) => (lang === 'cs' ? cs : en);
const ITEMS = {
  equipment: ['EMF Reader','Thermometer','Spirit Box','Video Camera','Blacklight','Spirit Book','Laser Projector','Flower Pot','Salt Canister','Cross','Photo Camera','Lantern','LIDAR Scanner','Defibrillator','Energy Drink'].map(n => [n]),
  cursed: [['Fortune Teller','Needs a Fortune Coin.','Potřebuje Fortune Coin.'],['Haunted Mirror','Helps find the ghost room; drains energy.','Pomáhá najít místnost ducha; ubírá energii.'],['Magnifying Glass','',''],['Music Box','',''],['Summoning Circle','Summons the ghost, costs 50% energy, starts a Cursed Hunt.','Vyvolá ducha, stojí 50 % energie a spustí prokletý lov.'],['Umbra Board','Talk to the ghost; can break and start a Cursed Hunt.','Komunikace s duchem; může prasknout a spustit prokletý lov.']],
  maps: ['Lincoln Street','Lilim Lane','Juniper Road','Fenway Drive','Bodega','Cafe','Bridgewood Drive','Oakbridge Estates','School','Prison','Asylum'].map(n => [n]),
  perks: [['Strength · $35 · lvl 22','Double stamina.','Dvojnásobná výdrž.'],['Sun · $35 · lvl 24','Holy Oil burns twice.','Holy Oil hoří dvakrát.'],['Temperance · $25 · lvl 14','+2 photo discards.','+2 smazání fotek.'],['The Chariot · $35 · lvl 18','Faster walking.','Rychlejší chůze.'],['The Emperor · $50 · lvl 35','Extra inventory slot.','Slot navíc.'],['The Empress · $50 · lvl 15','Faster stamina regeneration.','Rychlejší obnova výdrže.'],['The Hanged Man · $35 · lvl 12','Crosses burn twice.','Kříže hoří dvakrát.']]
};
const SIGNS = [
  ['Salt stays undisturbed','Sůl zůstala nerozrušená',['Wraith']],
  ['Several windows or mirrors break at once','Praská víc oken či zrcadel naráz',['Banshee']],
  ['Lights switch off by themselves','Světla sama zhasínají',['Leviathan']],
  ['Items thrown very often','Velmi časté házení věcí',['Specter','Leviathan']],
  ['Smoke, objects teleport','Kouř, předměty se teleportují',['Entity']],
  ['Very fast during hunt','Při lovu velmi rychlý',['Oni','Phantom']],
  ['Blue flames','Modré plameny',['Spirit']],
  ['Walks through walls','Prochází zdmi',['Vex']],
  ['Corpses thrown','Hází mrtvolami',['Dybbuk','Doppelganger']],
  ['Humming on Spirit Box','Broukání ve Spirit Boxu',['Siren']],
  ['Walks through fire lines','Prochází ohnivou čárou',['The Wisp']],
  ['Headless in photos','Na fotce nemá hlavu',['Dullahan']]
];
let page = 'menu', seen = [], quiz = null, marks = { hunt: 0, smudge: 0 };
const go = p => { page = p; render(); };
const stats = () => read('history') || [];
const btn = (text, fn, cls) => el('button', cls || 'wide', text, fn);

const PAGES = {
  equipment: ['Equipment','Vybavení'], cursed: ['Cursed objects','Prokleté předměty'], maps: ['Maps','Mapy'], perks: ['Perks','Perky'],
  test: ['Ghost test','Test ducha'], quiz: ['Quiz','Kvíz'], history: ['Hunt history','Historie lovů'], timer: ['Timer','Časovač'], updates: ['Game updates','Updaty hry']
};

const VIEWS = {
  test(view) {
    SIGNS.forEach((s, n) => view.append(btn(L(s[0], s[1]), () => { seen = seen.includes(n) ? seen.filter(x => x !== n) : [...seen, n]; render(); }, `wide ev ${seen.includes(n) ? 'yes' : ''}`)));
    const fits = GHOSTS.filter(g => Object.entries(hunt.marks).every(([k, m]) => m === 'yes' ? has(g, k) : !g.ev.includes(k)));
    const scored = fits.map(g => [g, seen.filter(n => SIGNS[n][2].includes(g.name)).length]).filter(x => x[1]).sort((a, b) => b[1] - a[1]);
    view.append(el('h2', '', L('Most likely', 'Nejpravděpodobnější')), ...scored.map(([g, n]) => { const c = card(g); c.append(el('span', '', ` (${n}×)`)); return c; }));
  },
  quiz(view) {
    if (!quiz) {
      const pool = [...GHOSTS].sort(() => Math.random() - .5).slice(0, 4);
      const g = pool[Math.floor(Math.random() * 4)];
      const clue = INFO[g.name] && Math.random() < .5 ? () => INFO[g.name][lang === 'cs' ? 3 : 1] : () => names(g);
      quiz = { pool, g, clue, pick: null };
    }
    view.append(el('h2', '', quiz.clue()));
    for (const g of quiz.pool) {
      const cls = quiz.pick && g === quiz.g ? 'yes' : quiz.pick === g ? 'no' : '';
      view.append(btn(g.name, () => { quiz.pick ||= g; render(); }, `wide ev ${cls}`));
    }
    if (quiz.pick) view.append(btn(L('Next', 'Další'), () => { quiz = null; render(); }));
  },
  history(view) {
    const list = stats(), won = list.filter(h => h.ok).length;
    const pick = el('select', 'wide');
    pick.append(...GHOSTS.map(g => el('option', '', g.name)));
    const add = ok => { write('history', [{ ghost: pick.value, ok, at: Date.now() }, ...list]); render(); };
    view.append(el('p', 'hint', list.length ? `${won}/${list.length} (${Math.round(won / list.length * 100)} %)` : L('No hunts yet.', 'Zatím žádné lovy.')),
      pick, btn(L('We guessed right', 'Trefili jsme'), () => add(true)), btn(L('We guessed wrong', 'Netrefili jsme'), () => add(false)),
      ...list.map(h => el('p', '', `${h.ok ? '✓' : '✗'} ${h.ghost}, ${new Date(h.at).toLocaleDateString(lang)}`)));
  },
  timer(view) {
    for (const [key, label] of [['hunt', L('Since last hunt', 'Od posledního lovu')], ['smudge', L('Since smudge', 'Od vykouření')]]) {
      const out = el('h1', 'clock');
      const tick = () => { const s = marks[key] ? Math.floor((Date.now() - marks[key]) / 1000) : 0; out.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
      tick();
      const id = setInterval(() => out.isConnected ? tick() : clearInterval(id), 500);
      view.append(el('h2', '', label), out, btn(L('Start', 'Spustit'), () => { marks[key] = Date.now(); render(); }));
    }
  },
  updates(view) {
    const box = el('p', 'log', L('Loading…', 'Načítám…'));
    const link = el('a', '', 'Update Log ↗');
    link.href = 'https://demonology.fandom.com/wiki/Update_Log'; link.target = '_blank';
    view.append(link, box);
    fetch('https://demonology.fandom.com/api.php?origin=*&format=json&action=parse&page=Update_Log&prop=text')
      .then(r => r.json())
      .then(d => { box.textContent = new DOMParser().parseFromString(d.parse.text['*'], 'text/html').body.textContent.replace(/\n\s*\n+/g, '\n').slice(0, 1500) + '…'; })
      .catch(() => { box.textContent = L('Could not load. Open the wiki.', 'Nepodařilo se načíst. Otevři wiki.'); });
  }
};

function more(view) {
  if (page === 'menu') {
    view.append(...Object.entries(PAGES).map(([id, p]) => btn(L(...p), () => go(id))));
    return;
  }
  view.append(btn(L('← Back', '← Zpět'), () => go('menu')), el('h2', '', L(...PAGES[page])));
  if (VIEWS[page]) return VIEWS[page](view);
  for (const [name, en, cs] of ITEMS[page]) {
    const item = el('details', 'evidence');
    item.append(el('summary', '', name));
    if (en) item.append(el('p', '', L(en, cs)));
    item.ontoggle = () => { if (item.open && !item.querySelector('.pics')) item.append(pics(name.split(' · ')[0])); };
    view.append(item);
  }
}
