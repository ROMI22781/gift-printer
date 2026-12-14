import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const TTL = await import('tiktok-live-connector');
const Conn = TTL.TikTokLiveConnection ?? TTL.default?.TikTokLiveConnection;
const GIFT = TTL.WebcastEvent?.GIFT ?? 'gift';

const dir = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 3000;
const USER = (process.env.TIKTOK_USERNAME || '').replace(/^@/, '').trim();
const clients = new Set();
let conn = null, timer = null, retry = 0, lastEvt = Date.now(), last = { type: 'status', state: 'idle', msg: 'starting…' };

const send = o => { const s = 'data: ' + JSON.stringify(o) + '\n\n'; for (const r of clients) r.write(s); };
const status = (state, msg) => { last = { type: 'status', state, msg }; send(last); console.log('[status]', state, msg); };
const firstUrl = p => p?.url?.[0] ?? p?.urls?.[0] ?? p?.urlList?.[0] ?? (Array.isArray(p) ? p[0] : undefined);

let logged = 0;
function onGift(d) {
  if (logged++ < 3) console.log('[raw gift]', JSON.stringify(d).slice(0, 600));
  const type = d.giftType ?? d.giftDetails?.giftType;
  if (type === 1 && !d.repeatEnd) return;               // streak still running: wait for the final message
  const u = d.user || {};
  const uid = u.uniqueId || d.uniqueId || 'viewer';
  const nick = u.nickname || d.nickname || uid;
  const pic = firstUrl(u.profilePicture) || d.profilePictureUrl || '';
  const per = Number(d.giftDetails?.diamondCount ?? d.diamondCount ?? d.extendedGiftInfo?.diamond_count ?? 1) || 1;
  const count = Number(d.repeatCount) || 1;
  const gift = d.giftDetails?.giftName || d.giftName || d.extendedGiftInfo?.name || 'Rose';
  console.log('[gift]', uid, gift, 'x' + count, per * count);
  send({ type: 'gift', user: uid, nick, pic, per, count, coins: per * count, gift });
}

function retryLater() {
  if (timer) return;
  retry++;
  const ms = Math.min(60000, 10000 * retry);
  timer = setTimeout(() => { timer = null; start(); }, ms);
}

async function start() {
  if (!USER) return status('error', 'TIKTOK_USERNAME is not set');
  try { await conn?.disconnect?.(); } catch (_) {}
  status('connecting', 'connecting to @' + USER + ' …');
  try {
    conn = new Conn(USER, process.env.EULER_API_KEY ? { apiKey: process.env.EULER_API_KEY } : {});
    conn.on(GIFT, onGift);
    for (const ev of ['chat', 'member', 'like', 'roomUser']) conn.on(TTL.WebcastEvent?.[ev.toUpperCase()] ?? TTL.WebcastEvent?.[ev === 'roomUser' ? 'ROOM_USER' : ev.toUpperCase()] ?? ev, () => { lastEvt = Date.now(); });
    conn.on('disconnected', () => { status('disconnected', 'disconnected, retrying'); retryLater(); });
    conn.on('error', e => console.log('[conn error]', e?.message || e));
    await conn.connect();
    retry = 0; lastEvt = Date.now();
    status('connected', 'connected to @' + USER);
  } catch (e) {
    const m = String(e?.message || e);
    status(/offline|not live|UserOffline/i.test(m + (e?.name || '')) ? 'offline' : 'error', m.slice(0, 120));
    retryLater();
  }
}

http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/events') {
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache, no-transform', Connection: 'keep-alive', 'X-Accel-Buffering': 'no' });
    res.write('retry: 3000\n\n');
    res.write('data: ' + JSON.stringify(last) + '\n\n');
    clients.add(res);
    const hb = setInterval(() => res.write(': ping\n\n'), 15000);
    req.on('close', () => { clearInterval(hb); clients.delete(res); });
    return;
  }
  if (url.pathname === '/ping') { res.writeHead(200); return res.end('ok'); }
  if (url.pathname === '/api/fake' && process.env.ALLOW_FAKE === '1') {
    const per = Number(url.searchParams.get('coins')) || 1, count = Number(url.searchParams.get('count')) || 1;
    const name = url.searchParams.get('name') || 'TestViewer';
    send({ type: 'gift', user: name, nick: name, pic: '', per, count, coins: per * count, gift: url.searchParams.get('gift') || 'Rose' });
    res.writeHead(200); return res.end('sent');
  }
  if (url.pathname === '/music.js') {
    try { res.writeHead(200, { 'Content-Type': 'text/javascript; charset=utf-8', 'Cache-Control': 'no-cache' }); return res.end(fs.readFileSync(path.join(dir, 'music.js'))); }
    catch (_) { res.writeHead(404); return res.end('no music'); }
  }
  if (url.pathname === '/') {
    let html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
    html = html.replace('</head>', "<script>window.TT_LIVE=true;if(!/controls=1/.test(location.search))document.documentElement.classList.add('live')</script></head>");
    if (fs.existsSync(path.join(dir, 'music.js'))) html = html.replace('</body>', '<script src="/music.js"></script></body>');
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' });
    return res.end(html);
  }
  res.writeHead(404); res.end('not found');
}).listen(PORT, () => { console.log('listening on', PORT); start(); });

// Watchdog: if the connection is silent for 3 minutes (e.g. it was opened before the LIVE started), reconnect.
setInterval(() => { if (!timer && Date.now() - lastEvt > 180000) { console.log('[watchdog] silent, reconnecting'); lastEvt = Date.now(); start(); } }, 60000);
