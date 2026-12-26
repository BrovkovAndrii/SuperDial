// Official Google product pictures and their tile colors, taken from the extension (icons.js).
// chrome:// pages have no pictures here: a web page cannot open them
const chromePageIcon = () => '';
/* ---------- Google products ---------- */
// Icons are kept one per site, but many Google products share a site (docs.google.com, www.google.com),
// so they get their own official picture, chosen by the address
const GOOGLE_PRODUCTS = [
  [/^docs\.google\.com\/document/, 'docs_2020q4'],
  [/^(docs\.google\.com\/spreadsheets|sheets\.google\.com)/, 'sheets_2020q4'],
  [/^(docs\.google\.com\/presentation|slides\.google\.com)/, 'slides_2020q4'],
  [/^(docs\.google\.com\/forms|forms\.google\.com)/, 'forms_2020q4'],
  [/^drive\.google\.com/, 'drive_2020q4'],
  [/^(www\.google\.[a-z.]+\/maps|maps\.google\.)/, 'maps'],
  [/^www\.google\.[a-z.]+\/(travel|flights)/, 'travel'],
  [/^www\.google\.[a-z.]+\/finance/, 'finance'],
  [/^www\.google\.[a-z.]+\/android\/(find|devicemanager)/, 'find_my_device'],
  [/^(www\.google\.[a-z.]+\/analytics|analytics\.google\.com)/, 'analytics'],
  [/^ads\.google\.com/, 'ads'],
  [/^(www\.google\.[a-z.]+\/adsense|adsense\.google\.com)/, 'adsense'],
  [/^search\.google\.com\/search-console/, 'search_console'],
  [/^(tasks\.google\.com|calendar\.google\.com\/.*\/tasks)/, 'tasks'],
  [/^calendar\.google\.com/, 'calendar_2020q4'],
  [/^(chat\.google\.com|mail\.google\.com\/chat)/, 'chat_2020q4'],
  [/^mail\.google\.com/, 'gmail_2020q4'],
  [/^meet\.google\.com/, 'meet_2020q4'],
  [/^keep\.google\.com/, 'keep_2020q4'],
  [/^contacts\.google\.com/, 'contacts'],
  [/^translate\.google\./, 'translate'],
  [/^photos\.google\.com/, 'photos'],
  [/^sites\.google\.com/, 'sites'],
  [/^(www\.google\.[a-z.]+\/streetview|streetview\.google\.com)/, 'streetview'],
  [/^(www\.google\.[a-z.]+\/earth|earth\.google\.com)/, 'earth'],
  [/^www\.google\.[a-z.]+\/chrome([/?#]|$)/, 'chrome'],
  [/^(www\.android\.com)/, 'android'],
  [/^files\.google\.com/, 'files'],
  [/^fonts\.google\.com/, 'google_fonts'],
  [/^messages\.google\.com/, 'messages'],
  [/^voice\.google\.com/, 'voice'],
  [/^lens\.google/, 'lens'],
  [/^music\.youtube\.com/, 'youtube_music'],
  [/^(www\.)?youtubekids\.com/, 'youtube_kids'],
  [/^tv\.google([/?#]|$)/, 'google_tv'],
  [/^(families\.google|familylink\.google\.com)/, 'family_link'],
  [/^assistant\.google\.com/, 'assistant'],
  [/^classroom\.google\.com/, 'classroom'],
  [/^news\.google\./, 'news'],
  [/^groups\.google\.com/, 'groups'],
  [/^admin\.google\.com/, 'admin'],
  [/^admob\.google\.com/, 'admob'],
  [/^(merchants\.google\.com|www\.google\.[a-z.]+\/retail)/, 'merchant_center'],
  [/^(console\.)?cloud\.google\.com/, 'google_cloud'],
];
// products that have no picture at that address: they are taken from Google's logo library ([name, version])
const GOOGLE_LOGOS = [
  [/^admanager\.google\.com/, 'admanager', 1],
  [/^developers\.google\.com/, 'google_developers', 1],
  [/^jamboard\.google\.com/, 'jamboard', 1],
  [/^www\.google\.[a-z.]+\/fit/, 'gfit', 1],
  [/^patents\.google\.com/, 'patents', 1],
  [/^crowdsource\.google\.com/, 'crowdsource', 1],
  [/^script\.google\.com/, 'apps_script', 10],
  [/^studio\.youtube\.com/, 'youtube_studio', 6],
  [/^passwords\.google\.com/, 'password_manager', 1],
  [/^marketingplatform\.google\.com/, 'marketing_platform', 1],
  [/^www\.google\.[a-z.]+\/alerts/, 'alerts', 1],
  [/^pay\.google\.com/, 'pay', 1],
  [/^(business\.google\.com|www\.google\.[a-z.]+\/business)/, 'google_my_business', 1],
  [/^(books\.google\.|play\.google\.com\/(store\/)?books)/, 'play_books', 1],
];
// Shade of a tile for Google links, set in advance: reading it from a picture of another
// site does not always work and leaves the tile white
const BLUE = '#4285f4', RED = '#ea4335', YELLOW = '#fbbc04', GREEN = '#34a853', ORANGE = '#fa7b17', PURPLE = '#7b57d1';
// by the name of the official picture
const PICTURE_COLORS = Object.fromEntries([
  [BLUE, 'docs_2020q4 calendar_2020q4 contacts translate merchant_center google_cloud earth travel maps files messages lens assistant family_link find_my_device avatar_square_blue admanager google_developers password_manager google_my_business play_books marketing_platform apps_script search_console voice sites admin groups news photos pay tasks chrome'],
  [RED, 'gmail_2020q4 youtube_music youtube_kids youtube_studio admob streetview'],
  [YELLOW, 'keep_2020q4 slides_2020q4 alerts google_fonts google_tv adsense jamboard ads classroom gfit patents crowdsource'],
  [GREEN, 'sheets_2020q4 meet_2020q4 chat_2020q4 android drive_2020q4 finance'],
  [ORANGE, 'analytics'],
  [PURPLE, 'forms_2020q4'],
].flatMap(([color, names]) => names.split(' ').map(name => [name, color])));
// by host, for Google sites that show their own icon
const SITE_COLORS = {
  'labs.google': '#f48fd9', 'jules.google': PURPLE, 'earthengine.google.com': BLUE, 'aistudio.google.com': BLUE,
  'lookerstudio.google.com': BLUE, 'mapsplatform.google.com': GREEN, 'pagespeed.web.dev': BLUE, 'wallet.google': BLUE,
  'scholar.google.com': BLUE, 'trends.google.com': BLUE, 'patents.google.com': BLUE, 'www.youtube.com': RED,
  'tv.youtube.com': RED, 'play.google.com': GREEN, 'www.waze.com': '#33ccff',
};
function brandColor(url) {
  const picture = productIcon(url).match(/(?:product\/2x\/(.+?)_\d+dp|productlogos\/(.+?)\/v)/);
  return PICTURE_COLORS[picture?.[1] ?? picture?.[2]] ?? SITE_COLORS[hostOf(url)] ?? '';
}

// address of the product picture, nothing for other pages
function productIcon(url) {
  const address = url.replace(/^https?:\/\//i, '');
  if (address === url) return chromePageIcon(url); // not a web page: see chrome-icons.js
  const fits = ([pattern]) => pattern.test(address);
  // Account home page: Google's default blue profile picture
  if (/^myaccount\.google\.com\/?($|\?)/.test(address)) {
    return 'https://www.gstatic.com/images/branding/product/2x/avatar_square_blue_120dp.png';
  }
  const found = GOOGLE_PRODUCTS.find(fits);
  if (found) return `https://www.gstatic.com/images/branding/product/2x/${found[1]}_48dp.png`;
  const logo = GOOGLE_LOGOS.find(fits);
  if (logo) return `https://fonts.gstatic.com/s/i/productlogos/${logo[1]}/v${logo[2]}/192px.svg`;
  // AI Studio and Labs are in neither place, their own site icons are used
  const own = address.match(/^(aistudio\.google\.com|labs\.google)([/?#]|$)/);
  return own ? `https://www.google.com/s2/favicons?sz=128&domain=${own[1]}` : '';
}
