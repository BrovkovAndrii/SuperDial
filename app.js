// SuperDial for the phone (by SuperKolobok). View only: reads the file that the extension
// keeps in the hidden app folder of Google Drive. The last copy is kept on the phone for offline use.
const CLIENT_ID = '190140390216-epivqmsljtqhmudvtneukafu0rj37amq.apps.googleusercontent.com';
const SCOPE = 'https://www.googleapis.com/auth/drive.appdata';
const API = 'https://www.googleapis.com/drive/v3/files';

const $ = id => document.getElementById(id);
const el = (tag, cls, text) => Object.assign(document.createElement(tag), cls && { className: cls }, text != null && { textContent: text });
const read = key => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };
const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));
const hostOf = url => { try { return /^https?:/i.test(url) ? new URL(url).host : ''; } catch { return ''; } };

let data = read('data'); // {folders, at}
let chosen = read('chosen'); // name of the open folder
let siteIcons = !!read('siteIcons');

/* ---------- Google Drive ---------- */
const token = () => { const t = read('token'); return t && t.until > Date.now() ? t.value : ''; };

// opens the Google window; must be called from a tap
function signIn() {
  return new Promise((resolve, reject) => {
    if (!window.google?.accounts) return reject(new Error('Google sign-in is not loaded, check the connection'));
    google.accounts.oauth2.initTokenClient({
      client_id: CLIENT_ID, scope: SCOPE,
      callback: answer => {
        if (answer.error) return reject(new Error(answer.error));
        write('token', { value: answer.access_token, until: Date.now() + (answer.expires_in - 60) * 1000 });
        resolve();
      },
      error_callback: error => reject(new Error(error.type)),
    }).requestAccessToken({ prompt: 'select_account' }); // the account must be the one the computer uses
  });
}

async function call(url) {
  const response = await fetch(url, { headers: { Authorization: 'Bearer ' + token() }, signal: AbortSignal.timeout(20000) });
  if (response.status === 401) localStorage.removeItem('token');
  if (!response.ok) throw new Error(`Google Drive answered ${response.status}`);
  return response.json();
}

async function load() {
  status('Loading…');
  const query = new URLSearchParams({ spaces: 'appDataFolder', q: "name='superdial-sync.json'", orderBy: 'createdTime', fields: 'files(id)' });
  const file = (await call(`${API}?${query}`)).files[0];
  if (!file) {
    localStorage.removeItem('token'); // the button offers to sign in again, with another account
    return status('Nothing on Drive for this account. Tap Sign in and choose the account of Chrome on your computer');
  }
  const remote = await call(`${API}/${file.id}?alt=media`);
  if (!Array.isArray(remote.folders)) throw new Error('the file on Drive is not readable');
  // whose links these are; the list is shown even if Google does not tell
  const user = await call('https://www.googleapis.com/drive/v3/about?fields=user(emailAddress)').then(a => a.user.emailAddress, () => '');
  write('data', data = { folders: remote.folders, at: Date.now(), user });
  problem = '';
  render();
}

/* ---------- page ---------- */
let problem = ''; // stays on the screen until the next attempt
const status = text => {
  if (text != null) problem = text;
  $('status').textContent = problem || (data ? [data.user, 'Updated: ' + new Date(data.at).toLocaleString('en-GB'),
    data.folders.some(f => [f, ...f.sub ?? []].some(b => b.sites.length)) ? '' : 'no links in this account'].filter(Boolean).join(' · ') : 'Sign in with the account you use in the extension');
  $('refresh').textContent = token() ? 'Refresh' : 'Sign in';
};
const byName = (a, b) => a.name.localeCompare(b.name);
const byTitle = (a, b) => !!b.pinned - !!a.pinned || (a.title || a.url).localeCompare(b.title || b.url);

// the picture of a link: Google product, own icon, site icon if allowed, else a letter
function picture(site) {
  const box = el('span', 'pic');
  const host = hostOf(site.url);
  const letter = () => {
    const name = (site.title || host || site.url).replace(/^[^\p{L}\p{N}]+/u, '') || '?';
    const span = el('span', 'letter', [...name][0].toUpperCase());
    span.style.background = `hsl(${[...host].reduce((sum, c) => (sum * 31 + c.charCodeAt(0)) % 360, 0)} 55% 46%)`;
    box.replaceChildren(span);
  };
  const source = productIcon(site.url) || site.icon
    || (siteIcons && host ? `https://www.google.com/s2/favicons?sz=64&domain=${encodeURIComponent(host)}` : '');
  if (!source) { letter(); return box; }
  const img = el('img');
  Object.assign(img, { alt: '', loading: 'lazy', referrerPolicy: 'no-referrer', onerror: letter, src: source });
  box.append(img);
  return box;
}

// one link; only web addresses can be opened from a web page
function tile(site) {
  const web = /^https?:/i.test(site.url);
  const a = el('a', web ? 'tile' : 'tile off');
  a.title = web ? `${site.title || ''}\n${site.url}`.trim() : 'Only the computer can open this address';
  if (web) Object.assign(a, { href: site.url, target: '_blank', rel: 'noopener noreferrer' });
  const color = brandColor(site.url);
  if (color) a.style.setProperty('--tint', color);
  a.append(picture(site), el('span', 'name', site.title || hostOf(site.url) || site.url));
  return a;
}

function section(title, sites, ordered) {
  const part = el('section');
  if (title) part.append(el('h2', '', title));
  const list = el('div', 'tiles');
  list.append(...(ordered ? sites : [...sites].sort(byTitle)).map(tile));
  part.append(list);
  return part;
}

function render() {
  // folders hidden on the computer are not shown on the phone
  const folders = (data?.folders ?? []).filter(f => !f.hidden)
    .map(f => ({ ...f, sub: (f.sub ?? []).filter(c => !c.hidden) })).sort(byName);
  // Favorites of the computer, in the order made there, as the first button
  const favorites = folders.flatMap(f => [f, ...f.sub]).flatMap(box => box.sites).filter(s => s.fav).sort((a, b) => a.fav - b.fav);
  if (favorites.length) folders.unshift({ name: '♥ Favorites', sites: favorites, sub: [], ordered: true });
  const open = folders.find(f => f.name === chosen) ?? folders[0];
  const words = $('search').value.toLowerCase().split(/\s+/).filter(Boolean);
  $('folders').replaceChildren(...folders.map(folder => {
    const button = el('button', !words.length && folder === open ? 'active' : '', folder.name);
    button.title = 'Open this folder';
    if (folder.color) button.style.borderColor = folder.color;
    button.onclick = () => {
      write('chosen', chosen = folder.name);
      $('search').value = '';
      render();
    };
    return button;
  }));
  let parts = [];
  if (words.length) {
    // search looks through every folder
    for (const folder of folders.filter(f => !f.ordered)) {
      for (const box of [folder, ...folder.sub ?? []]) {
        const found = box.sites.filter(s => words.every(w => `${s.title} ${s.url}`.toLowerCase().includes(w)));
        if (found.length) parts.push(section(box === folder ? folder.name : `${folder.name} › ${box.name}`, found));
      }
    }
    if (!parts.length) parts = [el('p', 'empty', 'Nothing found')];
  } else if (open) {
    parts = [section('', open.sites, open.ordered), ...[...open.sub ?? []].sort(byName).map(child => section(child.name, child.sites))];
  }
  $('grid').replaceChildren(...parts);
  $('icons').classList.toggle('active', siteIcons);
  status();
}

$('search').oninput = render;
$('icons').onclick = () => { write('siteIcons', siteIcons = !siteIcons); render(); };
// another account: the Google window opens even while the current sign-in is still valid
$('account').onclick = async () => {
  try {
    await signIn();
    await load();
  } catch (error) {
    status('Failed: ' + error.message);
  }
};
$('refresh').onclick = async () => {
  try {
    if (!token()) await signIn();
    await load();
  } catch (error) {
    status('Failed: ' + error.message);
  }
};

render();
if (token()) load().catch(error => status('Failed: ' + error.message));
navigator.serviceWorker?.register('sw.js');
