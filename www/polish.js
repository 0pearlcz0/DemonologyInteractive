// Android back button: close the detail, leave a subpage, return to the journal, then exit.
window.Capacitor?.Plugins?.App?.addListener('backButton', () => {
  const sheet = $('sheet');
  if (sheet.open) return sheet.close();
  if (tab === 'more' && page !== 'menu') page = 'menu';
  else if (tab !== 'journal') tab = 'journal';
  else return window.Capacitor.Plugins.App.exitApp();
  render();
});

// Remember wiki picture links so they are not looked up again after a restart.
const lookup = wikiImages;
wikiImages = async title => {
  const key = `img:${title}`, saved = read(key);
  if (saved && Date.now() - saved.at < 7 * 864e5) return saved.list;
  const list = await lookup(title);
  if (list.length) write(key, { at: Date.now(), list });
  else if (saved) return saved.list;
  return list;
};
