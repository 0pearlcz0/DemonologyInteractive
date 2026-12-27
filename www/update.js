// __REPO__ is filled in by the GitHub Actions build.
const RELEASES = 'https://github.com/__REPO__/releases/latest/download/';
const native = window.Capacitor?.Plugins;
let offered = 0;
let busy = false;

const bar = document.createElement('button');
bar.className = 'wide';
bar.hidden = true;
document.querySelector('header').after(bar);

async function install() {
  if (busy) return;
  busy = true;
  const cs = document.documentElement.lang === 'cs';
  bar.hidden = false;
  bar.textContent = cs ? 'Stahuji aktualizaci…' : 'Downloading update…';
  try {
    await native.Updater.install({ url: RELEASES + 'DemonologyInteractive.apk' });
    bar.textContent = cs ? 'Nainstalovat aktualizaci' : 'Install update';
  } catch (e) {
    bar.textContent = cs ? 'Aktualizace: klepni pro nový pokus' : 'Update: tap to try again';
  }
  busy = false;
}

async function check() {
  if (document.hidden || busy) return;
  try {
    const res = await native.CapacitorHttp.get({ url: `${RELEASES}version.txt?t=${Date.now()}`, responseType: 'text' });
    const latest = Number(String(res.data).trim());
    const { code } = await native.Updater.version();
    if (res.status === 200 && latest > code && latest !== offered) {
      offered = latest;
      install();
    }
  } catch (e) {}
}

bar.onclick = install;
if (native?.Updater) {
  check();
  setInterval(check, 30000);
}
