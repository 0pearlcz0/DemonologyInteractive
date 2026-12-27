// Android back button: close the detail, leave a subpage, return to the journal, then exit.
window.Capacitor?.Plugins?.App?.addListener('backButton', () => {
  const sheet = $('sheet');
  if (sheet.open) return sheet.close();
  if (tab === 'more' && page !== 'menu') page = 'menu';
  else if (tab !== 'journal') tab = 'journal';
  else return window.Capacitor.Plugins.App.exitApp();
  render();
});

const WIKI = 'https://demonology.fandom.com/';
const getJson = query => fetch(`${WIKI}api.php?origin=*&format=json&redirects=1&${query}`).then(r => r.json());

// Only the main picture of a page: listing every image also returned icons and unrelated pictures.
const TOOLS = { emf:'EMF Reader', 'spirit box':'Spirit Box', freez:'Thermometer', orb:'Video Camera', print:'Blacklight', laser:'Laser Projector', writing:'Spirit Book', wither:'Flower Pot' };
pics = function (title, words) {
  const page = words ? TOOLS[words[0]] : title;
  const box = el('div', 'pics');
  const link = el('a', '', 'Wiki ↗');
  link.href = `${WIKI}wiki/${encodeURIComponent(page)}`;
  link.target = '_blank';
  box.append(link);
  const show = url => {
    const img = el('img');
    img.alt = page;
    img.referrerPolicy = 'no-referrer';
    img.onerror = () => img.remove();
    img.onclick = () => img.classList.toggle('big');
    img.src = url;
    box.prepend(img);
  };
  const saved = read(`main:${page}`);
  if (saved) show(saved);
  else getJson(`action=query&prop=pageimages&piprop=thumbnail&pithumbsize=600&titles=${encodeURIComponent(page)}`)
    .then(d => {
      const url = Object.values(d.query.pages)[0].thumbnail?.source;
      if (url) { write(`main:${page}`, url); show(url); }
    })
    .catch(() => {});
  return box;
};

// Turn the wiki HTML into [{ title, lines: [[tag, text]] }], one entry per game version.
function parseLog(html) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  doc.querySelectorAll('style, script, sup, .mw-editsection, .navbox').forEach(n => n.remove());
  const versions = [];
  const nodes = doc.querySelector('.mw-parser-output')?.children || [];
  for (const node of nodes) {
    if (node.matches('h2, .mw-heading2')) {
      versions.push({ title: node.textContent.trim(), lines: [] });
      continue;
    }
    const current = versions[versions.length - 1];
    if (!current) continue; // size warning and table of contents
    const parts = node.matches('ul, ol, dl') ? node.querySelectorAll('li, dd, dt') : [node];
    for (const part of parts) {
      const copy = part.cloneNode(true);
      copy.querySelectorAll('ul, ol').forEach(n => n.remove());
      const text = copy.textContent.replace(/\s+/g, ' ').trim();
      if (text) current.lines.push([part.matches('li, dd') ? 'li' : part.matches('h3, h4, dt, .mw-heading') ? 'h2' : 'p', text]);
    }
  }
  return versions.filter(v => v.lines.length && v.title !== 'Navigation');
}

VIEWS.updates = view => {
  const box = el('div');
  const link = el('a', '', 'Update Log ↗');
  link.href = `${WIKI}wiki/Update_Log`; link.target = '_blank';
  view.append(link, box);
  const draw = versions => box.replaceChildren(...versions.map((v, n) => {
    const item = el('details', 'evidence log');
    item.open = n === 0;
    item.append(el('summary', '', v.title), ...v.lines.map(([tag, text]) => el(tag, '', text)));
    return item;
  }));
  const saved = read('updatelog');
  if (saved) draw(saved); else box.textContent = L('Loading…', 'Načítám…');
  getJson('action=parse&page=Update_Log&prop=text')
    .then(d => {
      const versions = parseLog(d.parse.text['*']);
      if (!versions.length) throw new Error('empty');
      write('updatelog', versions); draw(versions);
    })
    .catch(() => { if (!saved) box.textContent = L('Could not load. Open the wiki.', 'Nepodařilo se načíst. Otevři wiki.'); });
};
