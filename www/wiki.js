// Shows whole wiki pages (text, tables, pictures) inside the app, one collapsible block per section.
const ALLOWED = new Set('P H3 H4 H5 UL OL LI DL DT DD TABLE TBODY THEAD TR TH TD B STRONG I EM BR FIGURE FIGCAPTION IMG'.split(' '));
const SKIP = 'style, script, noscript, sup, .mw-editsection, .navbox, #toc, .toc';

// Rebuild the wiki HTML from allowed tags only, so no wiki styles or scripts get into the app.
function clean(node) {
  if (node.nodeType === 3) return [document.createTextNode(node.textContent)];
  if (node.nodeType !== 1 || node.matches(SKIP)) return [];
  const kids = [...node.childNodes].flatMap(clean);
  if (!ALLOWED.has(node.tagName)) return kids;
  const out = document.createElement(node.tagName);
  if (node.tagName === 'IMG') {
    const src = node.getAttribute('data-src') || node.getAttribute('src') || '';
    if (!src.startsWith('https://')) return [];
    out.referrerPolicy = 'no-referrer';
    out.alt = node.getAttribute('alt') || '';
    out.src = src;
    out.onclick = () => out.classList.toggle('big');
  }
  for (const a of ['colspan', 'rowspan']) if (node.hasAttribute(a)) out.setAttribute(a, node.getAttribute(a));
  out.append(...kids);
  return [out];
}

function sections(html, page) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const list = [{ title: page.replaceAll('_', ' '), nodes: [] }];
  // Some pages wrap their headings in extra boxes, so look inside any box that contains one.
  const walk = parent => {
    for (const node of parent?.children || []) {
      if (node.matches(SKIP)) continue;
      if (node.matches('h2, .mw-heading2')) {
        node.querySelectorAll('.mw-editsection').forEach(n => n.remove());
        list.push({ title: node.textContent.trim(), nodes: [] });
      } else if (node.querySelector('h2')) walk(node);
      else list[list.length - 1].nodes.push(node);
    }
  };
  walk(doc.querySelector('.mw-parser-output'));
  return list.filter(s => s.nodes.some(n => !n.matches(SKIP) && (n.textContent.trim() || n.querySelector('img'))));
}

function wikiPage(view, page) {
  const box = el('div', 'wiki', L('Loading…', 'Načítám…'));
  const link = el('a', '', `${page.replaceAll('_', ' ')} ↗`);
  link.href = `${WIKI}wiki/${page}`; link.target = '_blank';
  view.append(link, box);
  const draw = html => {
    const found = sections(html, page);
    if (!found.length) return false;
    box.replaceChildren(...found.map(s => {
      const item = el('details', 'evidence');
      item.append(el('summary', '', s.title));
      item.ontoggle = () => {
        if (item.open && item.children.length === 1) item.append(...s.nodes.flatMap(clean));
      };
      return item;
    }));
    return true;
  };
  const saved = read(`wiki:${page}`);
  const shown = saved && draw(saved);
  getJson(`action=parse&prop=text&page=${page}`)
    .then(d => { const html = d.parse.text['*']; if (!draw(html)) throw new Error('empty'); write(`wiki:${page}`, html); })
    .catch(() => { if (!shown) box.textContent = L('Could not load. Open the wiki.', 'Nepodařilo se načíst. Otevři wiki.'); });
}

VIEWS.maps = view => wikiPage(view, 'Job_Sites');
const gearList = VIEWS.equipment;
VIEWS.equipment = view => { gearList(view); wikiPage(view, 'Equipment'); };

// Cursed objects share one wiki page, so its sections replace the old list.
VIEWS.cursed = view => wikiPage(view, 'Cursed_Objects');
VIEWS.updates = view => wikiPage(view, 'Update_Log');
