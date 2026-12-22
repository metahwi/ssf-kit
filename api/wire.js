const feeds = [
  ['연합인포맥스', '채권', 'https://news.einfomax.co.kr/rss/S1N16.xml'],
  ['연합인포맥스', '증권', 'https://news.einfomax.co.kr/rss/S1N2.xml'],
  ['연합인포맥스', '경제', 'https://news.einfomax.co.kr/rss/S1N15.xml']
];

function field(xml, key) {
  const raw = xml.match(new RegExp('<' + key + '>([\\s\\S]*?)</' + key + '>', 'i'))?.[1] || '';
  const entities = {amp:'&', quot:'"', apos:"'", lt:'<', gt:'>', nbsp:' '};
  return raw.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]*>/g, ' ').replace(/&amp;/g, '&')
    .replace(/&(amp|quot|apos|lt|gt|nbsp|#\d+|#x[\da-f]+);/gi, (_, code) => {
      const n = Number(code.slice(1).replace(/^x/i, '0x'));
      return entities[code] || (n > 31 && n <= 0x10ffff ? String.fromCodePoint(n) : '');
    }).replace(/[\u202a-\u202e\u2066-\u2069]/g, '').replace(/\s+/g, ' ').trim();
}

async function readFeed([source, section, endpoint]) {
  const res = await fetch(endpoint, {signal: AbortSignal.timeout(6000), redirect:'error'});
  if (!res.ok) throw Error('RSS unavailable');
  const xml = await res.text();
  const items = [];
  for (const [, block] of xml.matchAll(/<item>([\s\S]*?)<\/item>/gi)) {
    const title = field(block, 'title').slice(0, 250);
    const url = field(block, 'link');
    if (!title || !url.startsWith(new URL(endpoint).origin + '/') || !URL.canParse(url)) continue;
    const date = field(block, 'pubDate').replace(/^(\d{4}-\d\d-\d\d) (\d\d:\d\d:\d\d)$/, '$1T$2+09:00');
    const stamp = Date.parse(date);
    if (!Number.isFinite(stamp) || stamp > Date.now() + 60000) continue;
    const category = /환율|외환|달러|원화|엔화|위안화|유로화|역외|NDF|美元/i.test(title) ? '외환'
      : /채권|국채|금리|국고채|통안채|연준/.test(title) ? '채권' : section;
    const description = field(block, 'description');
    items.push({source, category, title, url, publishedAt:new Date(stamp).toISOString(),
      author:field(block, 'author').slice(0, 60),
      excerpt:description.length > 140 ? description.slice(0, 140) + '…' : description});
    if (items.length >= 50) break;
  }
  return items;
}

module.exports = async function wire(req, res) {
  const results = await Promise.allSettled(feeds.map(readFeed));
  const seen = new Set();
  const items = results.flatMap(result => result.value || [])
    .sort((a,b) => b.publishedAt.localeCompare(a.publishedAt))
    .filter(item => {
      if (seen.has(item.url) || seen.has(item.title)) return false;
      seen.add(item.url);
      seen.add(item.title);
      return true;
    });
  res.setHeader('Cache-Control', items.length ? 'public, max-age=0, s-maxage=45' : 'no-store');
  res.status(items.length ? 200 : 503).json({
    checkedAt:new Date().toISOString(), partial:results.some(result => !result.value?.length), items
  });
};
