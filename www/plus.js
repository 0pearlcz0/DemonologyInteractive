// name|price|level|max|EN|CS
const GEAR = `Blacklight|30|0|2|Reveals prints.|Ukáže otisky.
EMF Reader|35|0|2|Reads activity; level 5 is evidence.|Měří aktivitu; úroveň 5 je důkaz.
Flashlight|25|0|4|Light only.|Jen svítí.
Flower Pot|40|0|2|Confirms Wither.|Potvrzuje uvadání.
Laser Projector|50|0|2|Shows the ghost's shadow.|Ukáže stín ducha.
Spirit Book|40|0|2|The ghost may write in it.|Duch do ní může psát.
Spirit Box|40|0|2|Ghost answers in the dark.|Duch odpovídá potmě.
Thermometer|30|0|2|0 °C or lower is evidence.|0 °C a méně je důkaz.
Video Camera|40|0|3|Shows Ghost Orbs.|Ukáže Ghost Orb.
Photo Camera|45|3|3|Six photos for extra money.|Šest fotek za peníze navíc.
Cross|40|5|2|Blocks a hunt from starting within 3 m.|Zabrání lovu v okruhu 3 m.
Lighter|10|5|3|Lights candles and lanterns.|Zapaluje svíčky a lucerny.
Lantern|15|7|3|Light that slows energy drain.|Svítí a zpomaluje úbytek energie.
Salt Canister|35|10|3|Three salt lines.|Tři čáry soli.
Energy Drink|35|12|4|Restores 50% energy.|Doplní 50 % energie.
Head-Mounted Camera|25|15|4|Hands-free camera.|Kamera na hlavu.
Holy Oil|60|19|1|Burning line the ghost cannot cross.|Hořící čára, kterou duch nepřekročí.
Energy Watch|30|20|4|Shows your energy.|Ukazuje energii.
LIDAR Scanner|45|25|2|Outlines the ghost; not evidence.|Ukáže obrys ducha; není to důkaz.
Plushie|35|30|1|Forces Spirit Box answers for 15 s.|Na 15 s zaručí odpovědi Spirit Boxu.
Defibrillator|100|40|1|Revives a hunter once.|Jednou oživí lovce.
Rock Salt Shotgun|100|45|1|Two shots; ends a hunt.|Dva výstřely; ukončí lov.`.split('\n').map(l => l.split('|'));

VIEWS.equipment = view => {
  for (const [name, price, lvl, max, en, cs] of GEAR) {
    const item = el('details', 'evidence');
    item.append(el('summary', '', name), el('p', '', `$${price}, ${L('level', 'level')} ${lvl}, max ${max}`), el('p', '', L(en, cs)));
    item.ontoggle = () => { if (item.open && !item.querySelector('.pics')) item.append(pics(name)); };
    view.append(item);
  }
};
PAGES.compare = ['Compare ghosts', 'Porovnat duchy'];
PAGES.size = ['Text size', 'Velikost textu'];
let pair = ['Banshee', 'Ghoul'], query = '';

VIEWS.compare = view => {
  pair.forEach((name, n) => {
    const pick = el('select', 'wide');
    pick.append(...GHOSTS.map(g => el('option', '', g.name)));
    pick.value = name;
    pick.onchange = () => { pair[n] = pick.value; render(); };
    const g = GHOSTS.find(x => x.name === name), info = INFO[name];
    view.append(pick, el('p', '', names(g)));
    if (info) view.append(el('p', '', info[i() * 2]), el('p', '', info[i() * 2 + 1]));
  });
};

const zoom = () => { document.body.style.zoom = read('zoom') || 1; };
VIEWS.size = view => {
  for (const [label, value] of [['A', 1], ['A+', 1.15], ['A++', 1.3]])
    view.append(el('button', 'wide', label, () => { write('zoom', value); zoom(); }));
};

const timers = VIEWS.timer;
VIEWS.timer = view => {
  timers(view);
  view.append(el('button', 'wide', 'Reset', () => { marks = { hunt: 0, smudge: 0 }; render(); }));
};
const historyView = VIEWS.history;
VIEWS.history = view => {
  historyView(view);
  if (stats().length) view.append(el('button', 'wide', L('Delete last record', 'Smazat poslední záznam'), () => { write('history', stats().slice(1)); render(); }));
};

const baseRender = render;
render = function () {
  baseRender();
  const view = $('view');
  if (tab === 'ghosts') {
    const input = el('input', 'wide');
    input.placeholder = L('Search ghost…', 'Hledat ducha…');
    input.value = query;
    const filter = () => {
      query = input.value;
      for (const c of view.querySelectorAll('.card')) c.hidden = !c.textContent.toLowerCase().includes(query.toLowerCase());
    };
    input.oninput = filter;
    view.prepend(input);
    filter();
  }
  const found = view.querySelector('.card.found b');
  if (tab === 'journal' && found) {
    const save = ok => { write('history', [{ ghost: found.textContent, ok, at: Date.now() }, ...stats()]); hunt = fresh(); write('hunt', hunt); render(); };
    view.querySelector('.card.found').after(
      el('button', 'wide', L('It was right, save and start over', 'Trefili jsme, uložit a začít znovu'), () => save(true)),
      el('button', 'wide', L('It was wrong, save and start over', 'Netrefili jsme, uložit a začít znovu'), () => save(false)));
  }
};

addEventListener('DOMContentLoaded', () => { zoom(); render(); });
