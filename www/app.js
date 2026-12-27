const lang = navigator.language.startsWith('cs') ? 'cs' : 'en';
const T = {
  en: { reset: 'New hunt', evidence: 'Evidence', ghosts: 'Possible ghosts', notes: 'Notes', ph: 'Ghost name, room…', next: 'Check next: ', none: 'No ghost matches. Recheck your evidence.', found: 'IDENTIFIED', fake: 'can fake Ghost Orb' },
  cs: { reset: 'Nový lov', evidence: 'Důkazy', ghosts: 'Možní duchové', notes: 'Poznámky', ph: 'Jméno ducha, místnost…', next: 'Teď zkus: ', none: 'Žádný duch neodpovídá. Zkontroluj důkazy.', found: 'URČEN', fake: 'umí předstírat Ghost Orb' }
}[lang];
const $ = id => document.getElementById(id);
const fresh = () => ({ marks: {}, struck: [], notes: '' });
let state = fresh();
try { state = { ...state, ...JSON.parse(localStorage.getItem('hunt')) }; } catch (e) {}
const save = () => { try { localStorage.setItem('hunt', JSON.stringify(state)); } catch (e) {} };

const matches = (ghost, marks) => Object.entries(marks).every(([key, mark]) =>
  mark === 'yes' ? ghost.ev.includes(key) || (ghost.fake || []).includes(key) : !ghost.ev.includes(key));

function el(tag, cls, text) {
  const node = document.createElement(tag);
  node.className = cls;
  node.textContent = text;
  return node;
}

function render() {
  const left = GHOSTS.filter(g => matches(g, state.marks));
  const open = left.filter(g => !state.struck.includes(g.name));

  $('evidence').replaceChildren(...Object.keys(EVIDENCE).map(key => {
    const mark = state.marks[key] || '';
    const dead = !mark && !open.some(g => g.ev.includes(key) || (g.fake || []).includes(key));
    const b = el('button', `ev ${mark} ${dead ? 'dead' : ''}`, EVIDENCE[key][lang]);
    b.onclick = () => {
      const next = { '': 'yes', yes: 'no', no: '' }[mark];
      if (next) state.marks[key] = next; else delete state.marks[key];
      save(); render();
    };
    return b;
  }));

  // Best next check splits the remaining ghosts closest to half.
  const options = Object.keys(EVIDENCE)
    .filter(key => !state.marks[key])
    .map(key => ({ key, n: open.filter(g => g.ev.includes(key)).length }))
    .filter(o => o.n > 0 && o.n < open.length)
    .sort((a, b) => Math.abs(a.n - open.length / 2) - Math.abs(b.n - open.length / 2));
  $('hint').textContent = !left.length ? T.none : open.length > 1 && options.length ? T.next + EVIDENCE[options[0].key][lang] : '';

  $('hGhosts').textContent = `${T.ghosts} (${open.length})`;
  $('ghosts').replaceChildren(...left.map(g => {
    const struck = state.struck.includes(g.name);
    const card = el('div', `ghost ${struck ? 'struck' : ''}`, '');
    card.append(el('b', '', g.name), el('small', '', g.ev.map(k => EVIDENCE[k][lang]).join(', ') + (g.fake ? ` (${T.fake})` : '')));
    if (open.length === 1 && !struck) card.append(el('span', 'stamp', T.found));
    card.onclick = () => {
      state.struck = struck ? state.struck.filter(n => n !== g.name) : [...state.struck, g.name];
      save(); render();
    };
    return card;
  }));
}

document.documentElement.lang = lang;
$('reset').textContent = T.reset;
$('hEvidence').textContent = T.evidence;
$('hNotes').textContent = T.notes;
$('notes').placeholder = T.ph;
$('notes').value = state.notes;
$('notes').oninput = e => { state.notes = e.target.value; save(); };
$('reset').onclick = () => { state = fresh(); $('notes').value = ''; save(); render(); };
render();
