const TEXT = {
  en: { journal:'Journal', more:'More', ghosts:'Ghosts', evidence:'Evidence', reset:'New hunt', possible:'Possible ghosts', notes:'Notes: name, room…', next:'Check next: ', none:'No ghost matches. Recheck your evidence.', strength:'Strength', weak:'Weakness and tells', unknown:'No details yet.', how:'How to get it', see:'What you can see', careful:'Watch out', strike:'Cross out', restore:'Restore', close:'Close', warn:'Details come from fan wikis and may be outdated.' },
  cs: { journal:'Deník', more:'Další', ghosts:'Duchové', evidence:'Důkazy', reset:'Nový lov', possible:'Možní duchové', notes:'Poznámky: jméno, místnost…', next:'Teď zkus: ', none:'Žádný duch neodpovídá. Zkontroluj důkazy.', strength:'Silná stránka', weak:'Slabina a poznávací znaky', unknown:'Zatím bez detailů.', how:'Jak ho získat', see:'Co můžeš vidět', careful:'Pozor', strike:'Škrtnout', restore:'Vrátit', close:'Zavřít', warn:'Detaily pocházejí z fanouškovských wiki a můžou být zastaralé.' }
};
const $ = id => document.getElementById(id);
const fresh = () => ({ marks:{}, struck:[], notes:'' });
const read = key => { try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; } };
const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {} };
let hunt = { ...fresh(), ...read('hunt') };
let lang = read('lang') || (navigator.language.startsWith('cs') ? 'cs' : 'en');
let tab = 'journal';
const i = () => (lang === 'cs' ? 1 : 0);
const has = (g, k) => g.ev.includes(k) || (g.fake || []).includes(k);

function el(tag, cls, text, onclick) {
  const n = document.createElement(tag);
  n.className = cls || '';
  n.textContent = text || '';
  if (onclick) n.onclick = onclick;
  return n;
}
const names = g => g.ev.map(k => EVIDENCE[k][lang]).join(', ');

function card(g, extra) {
  const c = el('button', `card ${extra || ''}`, '', () => detail(g));
  c.append(el('b', '', g.name), el('span', '', names(g)));
  return c;
}

function detail(g) {
  const t = TEXT[lang], info = INFO[g.name], sheet = $('sheet');
  const struck = hunt.struck.includes(g.name);
  sheet.replaceChildren(el('h1', '', g.name), pics(g.name), el('p', '', names(g)));
  if (info) sheet.append(el('h2', '', t.strength), el('p', '', info[i() * 2]), el('h2', '', t.weak), el('p', '', info[i() * 2 + 1]));
  else sheet.append(el('p', '', t.unknown));
  sheet.append(
    el('button', 'wide', struck ? t.restore : t.strike, () => {
      hunt.struck = struck ? hunt.struck.filter(n => n !== g.name) : [...hunt.struck, g.name];
      write('hunt', hunt); sheet.close(); render();
    }),
    el('button', 'wide', t.close, () => sheet.close()));
  sheet.showModal();
}

function journal(view, t) {
  const left = GHOSTS.filter(g => Object.entries(hunt.marks).every(([k, m]) => m === 'yes' ? has(g, k) : !g.ev.includes(k)));
  const open = left.filter(g => !hunt.struck.includes(g.name));
  const grid = el('div', 'grid');
  for (const k of Object.keys(EVIDENCE)) {
    const mark = hunt.marks[k] || '';
    const dead = !mark && !open.some(g => has(g, k));
    grid.append(el('button', `ev ${mark} ${dead ? 'dead' : ''}`, EVIDENCE[k][lang], () => {
      const next = { '':'yes', yes:'no', no:'' }[mark];
      if (next) hunt.marks[k] = next; else delete hunt.marks[k];
      write('hunt', hunt); render();
    }));
  }
  const score = k => Math.abs(open.filter(g => g.ev.includes(k)).length - open.length / 2);
  const best = Object.keys(EVIDENCE).filter(k => !hunt.marks[k] && score(k) < open.length / 2).sort((a, b) => score(a) - score(b))[0];
  const notes = el('textarea');
  notes.rows = 3; notes.placeholder = t.notes; notes.value = hunt.notes;
  notes.oninput = () => { hunt.notes = notes.value; write('hunt', hunt); };
  view.append(grid,
    el('p', 'hint', !left.length ? t.none : open.length > 1 && best ? t.next + EVIDENCE[best][lang] : ''),
    el('h2', '', `${t.possible} (${open.length})`),
    ...left.map(g => card(g, hunt.struck.includes(g.name) ? 'struck' : open.length === 1 ? 'found' : '')),
    notes,
    el('button', 'wide', t.reset, () => { hunt = fresh(); write('hunt', hunt); render(); }));
}

// Pictures are linked from the Demonology Fandom wiki, nothing is copied into the app.
const API = 'https://demonology.fandom.com/api.php?origin=*&format=json&action=query&redirects=1&generator=images&gimlimit=100&prop=imageinfo&iiprop=url|size&iiurlwidth=600';
const WORDS = { emf:['emf'], box:['spirit box','spiritbox'], freeze:['freez','thermo','breath'], orb:['orb'], prints:['print','hand'], laser:['laser','projector'], ins:['writing','inscription','book'], wither:['wither','rust','flower','painting'] };
const requests = {};
function wikiImages(title) {
  requests[title] ||= fetch(`${API}&titles=${encodeURIComponent(title)}`)
    .then(r => r.json())
    .then(d => Object.values(d.query?.pages || {})
      .map(p => ({ file: p.title.toLowerCase(), ...p.imageinfo?.[0] }))
      .filter(p => p.thumburl && p.width >= 200))
    .catch(() => { delete requests[title]; return []; });
  return requests[title];
}

function pics(title, words) {
  const box = el('div', 'pics');
  wikiImages(title).then(list => {
    const found = list.filter(p => !words || words.some(w => p.file.includes(w))).slice(0, 4);
    for (const p of found) {
      const img = el('img');
      img.alt = title;
      img.referrerPolicy = 'no-referrer';
      img.onerror = () => img.remove();
      img.onclick = () => img.classList.toggle('big');
      img.src = p.thumburl;
      box.append(img);
    }
    const link = el('a', '', found.length ? 'Demonology Wiki (Fandom)' : 'Wiki ↗');
    link.href = `https://demonology.fandom.com/wiki/${encodeURIComponent(title)}`;
    link.target = '_blank';
    box.append(link);
  });
  return box;
}

function evidence(view, t) {
  for (const k of Object.keys(EVIDENCE)) {
    const [how, signs, careful] = DETAILS[k][lang];
    const item = el('details', 'evidence');
    const list = el('ul');
    list.append(...signs.map(s => el('li', '', s)));
    item.append(el('summary', '', EVIDENCE[k][lang]), pics('Evidence', WORDS[k]), el('h2', '', t.how), el('p', '', how),
      el('h2', '', t.see), list, el('h2', '', t.careful), el('p', '', careful));
    view.append(item);
  }
}

function render() {
  const t = TEXT[lang], view = $('view');
  document.documentElement.lang = lang;
  $('lang').textContent = lang === 'cs' ? 'English' : 'Čeština';
  $('nav').replaceChildren(...['journal', 'ghosts', 'evidence', 'more'].map(id =>
    el('button', id === tab ? 'on' : '', t[id], () => { tab = id; render(); scrollTo(0, 0); })));
  view.replaceChildren();
  if (tab === 'journal') journal(view, t);
  else if (tab === 'ghosts') view.append(el('p', 'hint', t.warn), ...GHOSTS.map(g => card(g)));
  else if (tab === 'evidence') evidence(view, t);
  else more(view);
  window.Capacitor?.Plugins?.Updater?.keepOn({ on: tab === 'journal' });
}
$('lang').onclick = () => { lang = lang === 'cs' ? 'en' : 'cs'; write('lang', lang); render(); };
addEventListener('DOMContentLoaded', render);
