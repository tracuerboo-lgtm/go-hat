/* Pet Duo — server (Node thuần, không cần cài thư viện)
   - Hai người nuôi chung 1 bé thú cưng, mỗi người giữ một vai.
   - Trạng thái tính theo ĐỒNG HỒ THẬT, kể cả lúc không ai online.
   - Đồng bộ real-time bằng Server-Sent Events (SSE).
   Chạy: node server.js   (PORT=3000, PET_SPEED=1 là tốc độ thật; PET_SPEED=60 để thử nhanh) */
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = +process.env.PORT || 3000;
const SPEED = +process.env.PET_SPEED || 1;
const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'rooms.json');
const PUBLIC = path.join(__dirname, 'public');

/* ------------------------------------------------------------------ */
/* Luật chơi                                                           */
/* ------------------------------------------------------------------ */
const ROLES = {
  tummy: { name: 'Quản gia bụng', icon: '🍖', stats: ['satiety', 'water', 'hygiene'] },
  heart: { name: 'Bạn đồng hành', icon: '💗', stats: ['mood', 'energy', 'affection'] },
};
const STAT_LABEL = { satiety: 'No bụng', water: 'Nước uống', hygiene: 'Sạch sẽ', mood: 'Vui vẻ', energy: 'Năng lượng', affection: 'Được yêu' };

// mất bao nhiêu điểm mỗi PHÚT (thức / ngủ)
const DECAY = {
  satiety: [100 / 600, 100 / 1500],   // đói sau ~10 giờ
  water: [100 / 480, 100 / 1200],     // khát sau ~8 giờ
  hygiene: [100 / 2160, 0],           // bẩn sau ~36 giờ
  mood: [100 / 540, 100 / 5000],      // buồn sau ~9 giờ
  energy: [100 / 840, -100 / 360],    // thức 14 giờ thì kiệt sức, ngủ 6 giờ thì đầy
  affection: [100 / 720, 0],          // đòi ôm sau ~12 giờ
};

const ACTIONS = {
  feed:   { role: 'tummy', cd: 60e3,  label: 'Cho ăn' },
  treat:  { role: 'tummy', cd: 180e3, label: 'Cho bánh thưởng' },
  water:  { role: 'tummy', cd: 45e3,  label: 'Cho uống nước' },
  bath:   { role: 'tummy', cd: 300e3, label: 'Tắm cho bé' },
  brush:  { role: 'tummy', cd: 90e3,  label: 'Chải lông' },
  play:   { role: 'heart', cd: 60e3,  label: 'Chơi đùa' },
  cuddle: { role: 'heart', cd: 30e3,  label: 'Vuốt ve' },
  walk:   { role: 'heart', cd: 600e3, label: 'Dắt đi dạo' },
  sleep:  { role: 'heart', cd: 20e3,  label: 'Ru ngủ / đánh thức' },
};
const clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
const now = () => Date.now();
const rid = (n) => crypto.randomBytes(n).toString('hex');
const CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
function newCode() { let c; do { c = Array.from({ length: 5 }, () => CODE_CHARS[crypto.randomInt(CODE_CHARS.length)]).join(''); } while (rooms.has(c)); return c; }

/* ------------------------------------------------------------------ */
/* Kho dữ liệu                                                         */
/* ------------------------------------------------------------------ */
const rooms = new Map();
const clients = new Map(); // code -> Set<{res, slot}>

function load() {
  try { const o = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8')); for (const r of o) rooms.set(r.code, r); console.log(`Đã nạp ${rooms.size} phòng`); } catch (e) { /* chưa có dữ liệu */ }
}
let saveTimer = null;
function save() {
  if (saveTimer) return;
  saveTimer = setTimeout(() => {
    saveTimer = null;
    try { fs.mkdirSync(DATA_DIR, { recursive: true }); fs.writeFileSync(DATA_FILE + '.tmp', JSON.stringify([...rooms.values()])); fs.renameSync(DATA_FILE + '.tmp', DATA_FILE); } catch (e) { console.error('Lỗi lưu:', e.message); }
  }, 1500);
}

/* ------------------------------------------------------------------ */
/* Mô phỏng theo thời gian thật                                        */
/* ------------------------------------------------------------------ */
function advance(room, t) {
  let mins = ((t - room.t) / 60000) * SPEED;
  if (mins <= 0) { return; }
  room.t = t;
  mins = Math.min(mins, 60 * 48); // tối đa mô phỏng 2 ngày vắng mặt
  const s = room.stats;
  let left = mins;
  // chưa có người thứ 2: phần chỉ số của vai còn trống đứng yên (không phạt oan)
  const frozen = new Set(room.players[1] ? [] : ROLES[room.players[0].role === 'tummy' ? 'heart' : 'tummy'].stats);
  while (left > 0) {
    const dt = Math.min(1, left); left -= dt;
    const i = room.sleeping ? 1 : 0;
    for (const k of Object.keys(DECAY)) if (!frozen.has(k)) s[k] -= DECAY[k][i] * dt;
    // cơ thể khó chịu thì tâm trạng tụt nhanh hơn
    if (!frozen.has('mood')) for (const k of ['satiety', 'water', 'hygiene']) if (s[k] < 20) s.mood -= 0.09 * dt;
    for (const k of Object.keys(s)) s[k] = clamp(s[k]);
    if (!room.sleeping && s.energy <= 0) { room.sleeping = true; room.forcedSleep = true; }
    if (room.sleeping && s.energy >= 100) { room.sleeping = false; room.forcedSleep = false; room.sleepStart = 0; }
    // tính cách: bỏ bê vai nào thì lệch về hướng đó
    const tBad = ['satiety', 'water', 'hygiene'].some(k => s[k] < 15), tGood = ['satiety', 'water', 'hygiene'].every(k => s[k] > 50);
    const hBad = ['mood', 'energy', 'affection'].some(k => s[k] < 15), hGood = ['mood', 'energy', 'affection'].every(k => s[k] > 50);
    const tr = room.trait;
    if (!frozen.has('satiety')) tr.tummy = clamp(tr.tummy + (tBad ? -0.7 : tGood ? 0.25 : 0) * dt, -100, 100);
    if (!frozen.has('mood')) tr.heart = clamp(tr.heart + (hBad ? -0.7 : hGood ? 0.25 : 0) * dt, -100, 100);
  }
}

function personality(tr) {
  const T = tr.tummy, H = tr.heart;
  if (Math.abs(T) < 25 && Math.abs(H) < 25) return { key: 'forming', title: 'Tính cách đang hình thành', icon: '🌱', desc: 'Bé còn nhỏ, cách hai bạn chăm sẽ định hình bé.' };
  if (T >= 25 && H >= 25) return { key: 'angel', title: 'Thiên thần ngoan ngoãn', icon: '😇', desc: 'No đủ, vui đủ — bé tin tưởng cả hai người.' };
  if (T >= 25 && H <= -25) return { key: 'noble', title: 'Quý tộc lạnh lùng', icon: '🧐', desc: 'Ăn sung mặc sướng nhưng thiếu tình cảm nên bé hơi kiêu kỳ.' };
  if (T <= -25 && H >= 25) return { key: 'glutton', title: 'Cậu ấm đòi ăn', icon: '🍪', desc: 'Được cưng chiều nhưng hay bị đói nên bé nhõng nhẽo, mè nheo.' };
  if (T <= -25 && H <= -25) return { key: 'wild', title: 'Nhóc hoang dã', icon: '🐾', desc: 'Bị bỏ bê cả hai mặt, bé tự lập... theo kiểu hơi dữ.' };
  if (T <= -25) return { key: 'scrappy', title: 'Ăn vụng gắt gỏng', icon: '😾', desc: 'Hay bị đói/khát/bẩn nên bé cục cằn, thấy gì cũng tha.' };
  if (T >= 25) return { key: 'neat', title: 'Sang chảnh sạch sẽ', icon: '✨', desc: 'Được chăm bụng và lông rất kỹ, bé khá điệu đà.' };
  if (H <= -25) return { key: 'gloomy', title: 'Ủ dột cô đơn', icon: '🌧️', desc: 'Thiếu người chơi cùng nên bé hay ngồi một góc.' };
  return { key: 'clingy', title: 'Bám người nhõng nhẽo', icon: '🥰', desc: 'Được chơi và ôm nhiều nên bé bám người lắm.' };
}

// biểu cảm + hiệu ứng nhìn thấy được (cả hai người đều thấy, nhưng KHÔNG thấy số của vai kia)
function look(room) {
  const s = room.stats, p = personality(room.trait);
  const fx = [], hints = [];
  if (room.sleeping) fx.push('zzz');
  if (s.hygiene < 25) { fx.push('stink'); hints.push({ role: 'tummy', text: 'Bé hơi bốc mùi… 💨' }); }
  if (s.satiety < 25) { fx.push('growl', 'drool'); hints.push({ role: 'tummy', text: 'Bụng bé kêu ọt ọt…' }); }
  if (s.water < 25) hints.push({ role: 'tummy', text: 'Bé liếm môi, khát nước lắm…' });
  if (s.mood < 25) { fx.push('tear'); hints.push({ role: 'heart', text: 'Bé buồn thiu, ai chơi với bé với…' }); }
  if (s.affection < 25) hints.push({ role: 'heart', text: 'Bé cứ nhìn quanh, muốn được ôm…' });
  if (s.energy < 20 && !room.sleeping) hints.push({ role: 'heart', text: 'Bé ngáp ngắn ngáp dài, buồn ngủ rồi…' });
  const min = Math.min(...Object.values(s)), avg = Object.values(s).reduce((a, b) => a + b, 0) / 6;
  let face = 'normal';
  if (room.sleeping) face = 'sleep';
  else if (min < 8) face = 'sick';
  else if (s.mood < 25) face = 'sad';
  else if (s.energy < 20) face = 'sleepy';
  else if ((p.key === 'wild' || p.key === 'scrappy') && min < 40) face = 'grumpy';
  else if (avg > 72 && s.mood > 60) face = 'happy';
  const speech = hints.length ? hints[0].text : (room.sleeping ? 'Khò… khò…' : avg > 72 ? 'Hôm nay vui ghê!' : 'Bé ổn, nhưng đừng quên bé nhé.');
  return { face, fx, speech, hints, personality: p };
}

/* ------------------------------------------------------------------ */
/* View (mỗi người chỉ thấy số liệu của vai mình)                      */
/* ------------------------------------------------------------------ */
function view(room, slot) {
  const me = room.players[slot], other = room.players[1 - slot];
  const t = now();
  const myStats = {};
  if (me) for (const k of ROLES[me.role].stats) myStats[k] = Math.round(room.stats[k] * 10) / 10;
  const cd = {};
  for (const [id, a] of Object.entries(ACTIONS)) if (me && a.role === me.role) cd[id] = Math.max(0, (room.cd[id] || 0) - t);
  const l = look(room);
  const online = (sl) => { const set = clients.get(room.code); return !!(set && [...set].some(c => c.slot === sl)); };
  return {
    code: room.code, serverNow: t, speed: SPEED,
    pet: room.pet, born: room.born, sleeping: room.sleeping, forcedSleep: !!room.forcedSleep,
    you: me ? { slot, name: me.name, role: me.role } : null,
    partner: other ? { name: other.name, role: other.role, online: online(1 - slot), lastSeen: other.lastSeen } : null,
    stats: myStats, rates: Object.fromEntries(Object.keys(myStats).map(k => [k, -DECAY[k][room.sleeping ? 1 : 0] * SPEED])), cooldowns: cd, ...l,
    bond: Math.floor(room.bond), bondLevel: bondLevel(room.bond), bondNext: bondNext(room.bond),
    log: room.log.slice(-40), chat: room.chat.slice(-60),
  };
}
const bondLevel = (b) => Math.floor(Math.sqrt(b / 8)) + 1;
const bondNext = (b) => { const L = bondLevel(b); return { from: Math.pow(L - 1, 2) * 8, to: Math.pow(L, 2) * 8 }; };

function pushLog(room, entry) { room.log.push({ t: now(), ...entry }); if (room.log.length > 200) room.log.splice(0, room.log.length - 200); }

function broadcast(room, extra) {
  advance(room, now());
  const set = clients.get(room.code); if (!set) return;
  for (const c of set) {
    const payload = Object.assign(view(room, c.slot), extra ? { event: extra } : {});
    c.res.write(`event: state\ndata: ${JSON.stringify(payload)}\n\n`);
  }
}

/* ------------------------------------------------------------------ */
/* Xử lý hành động                                                     */
/* ------------------------------------------------------------------ */
function doAction(room, slot, id) {
  const a = ACTIONS[id], me = room.players[slot];
  if (!a) return { error: 'Hành động không tồn tại.' };
  if (a.role !== me.role) return { error: `Việc này thuộc vai "${ROLES[a.role].name}" — hãy nhờ bạn đồng hành.` };
  const t = now(); advance(room, t);
  const s = room.stats, left = (room.cd[id] || 0) - t;
  if (left > 0) return { error: 'Chờ chút nhé, chưa dùng lại được.', wait: left };
  const sl = room.sleeping;
  let msg = '', anim = id, fxmsg = '';
  const needs = (k, v, text) => { if (s[k] >= v) { return text; } };
  switch (id) {
    case 'feed': {
      if (sl) return { error: 'Bé đang ngủ, đừng đánh thức! Nhờ bạn kia dỗ bé dậy trước.' };
      const full = needs('satiety', 96, 'Bé no căng rồi, không ăn nổi nữa!'); if (full) return { error: full };
      const over = s.satiety > 70; s.satiety += 32; s.hygiene -= 1; if (over) { s.mood -= 6; fxmsg = 'Bé ăn hơi nhiều, no quá…'; }
      msg = 'cho bé ăn'; break; }
    case 'treat': {
      if (sl) return { error: 'Bé đang ngủ mà…' };
      s.satiety += 10; s.mood += 12; s.hygiene -= 1; msg = 'cho bé bánh thưởng 🍪 (bé vui hẳn lên!)'; break; }
    case 'water': {
      if (sl) return { error: 'Bé đang ngủ mà…' };
      const full = needs('water', 96, 'Bé uống no nước rồi.'); if (full) return { error: full };
      s.water += 38; msg = 'cho bé uống nước'; break; }
    case 'bath': {
      if (sl) return { error: 'Bé đang ngủ, tắm bây giờ là bé quạu đó!' };
      if (s.hygiene > 85) return { error: 'Bé còn thơm tho lắm, chưa cần tắm.' };
      s.hygiene = clamp(s.hygiene + 55); s.mood -= 8; msg = 'tắm cho bé (bé hơi giận vì bị ướt 😤)'; break; }
    case 'brush': {
      if (sl) return { error: 'Bé đang ngủ mà…' };
      s.hygiene += 14; s.affection += 6; s.mood += 3; msg = 'chải lông cho bé'; break; }
    case 'play': {
      if (sl) return { error: 'Bé đang ngủ, chơi sau nhé!' };
      if (s.energy < 12) return { error: 'Bé kiệt sức rồi, cho bé ngủ đã!' };
      s.mood += 26; s.energy -= 12; s.satiety -= 5; s.water -= 7; msg = 'chơi đùa với bé'; break; }
    case 'cuddle': {
      if (sl) return { error: 'Bé đang ngủ, đừng làm ồn.' };
      s.affection += 22; s.mood += 6; msg = 'vuốt ve bé'; break; }
    case 'walk': {
      if (sl) return { error: 'Bé đang ngủ mà…' };
      if (s.energy < 30) return { error: 'Bé mệt quá, chưa đi dạo nổi.' };
      s.mood += 38; s.affection += 8; s.energy -= 22; s.water -= 14; s.satiety -= 9; s.hygiene -= 18;
      msg = 'dắt bé đi dạo (bé khát nước và dính đầy bụi 🌳)'; break; }
    case 'sleep': {
      if (room.sleeping) {
        if (s.energy < 55) { s.mood -= 10; fxmsg = 'Bé bị đánh thức sớm nên cáu ngủ…'; }
        room.sleeping = false; room.forcedSleep = false; msg = 'đánh thức bé dậy'; anim = 'wake';
      } else { room.sleeping = true; msg = 'ru bé đi ngủ 😴'; anim = 'sleep'; }
      break; }
  }
  for (const k of Object.keys(s)) s[k] = clamp(s[k]);
  room.cd[id] = t + a.cd;
  // phối hợp: cả hai cùng chăm trong 10 phút thì cộng điểm gắn kết
  room.lastAct[slot] = t;
  const bothRecent = room.lastAct[0] && room.lastAct[1] && Math.abs(room.lastAct[0] - room.lastAct[1]) < 10 * 60e3;
  room.bond += bothRecent ? 1.5 : 0.4;
  pushLog(room, { who: me.name, slot, role: me.role, action: id, text: `${me.name} ${msg}` });
  if (fxmsg) pushLog(room, { who: '', slot: -1, text: fxmsg, system: true });
  return { ok: true, anim };
}

/* ------------------------------------------------------------------ */
/* Kiểm tra dữ liệu đầu vào                                            */
/* ------------------------------------------------------------------ */
const HEX = /^#[0-9a-fA-F]{6}$/;
const PATTERNS = ['solid', 'tabby', 'spots', 'rosette', 'patches', 'points', 'bicolor', 'saddle'];
const ACCS = ['none', 'collar', 'bow', 'bandana', 'crown', 'flower', 'hat'];
function cleanPet(p) {
  p = p || {};
  const hex = (v, d) => (typeof v === 'string' && HEX.test(v) ? v.toLowerCase() : d);
  const str = (v, d, n = 40) => (typeof v === 'string' ? v.slice(0, n) : d);
  return {
    name: str(p.name, 'Bé Bông', 16).trim() || 'Bé Bông',
    form: p.form === 'dog' ? 'dog' : 'cat',
    breed: str(p.breed, 'meo-ta'), coat: str(p.coat, ''),
    base: hex(p.base, '#dca25f'), accent: hex(p.accent, '#a9692f'), accent2: hex(p.accent2, '#e58b3a'), light: hex(p.light, '#f6e4c6'), eye: hex(p.eye, '#6fb34a'),
    pattern: PATTERNS.includes(p.pattern) ? p.pattern : 'solid',
    accessory: ACCS.includes(p.accessory) ? p.accessory : 'none', accColor: hex(p.accColor, '#e0524d'),
  };
}
const cleanName = (n) => (typeof n === 'string' ? n.trim().slice(0, 14) : '') || 'Bạn';

/* ------------------------------------------------------------------ */
/* HTTP                                                                */
/* ------------------------------------------------------------------ */
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json', '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json' };
function json(res, code, obj) { res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(obj)); }
function body(req) {
  return new Promise((ok, no) => {
    let d = ''; req.on('data', c => { d += c; if (d.length > 30000) { no(new Error('Dữ liệu quá lớn')); req.destroy(); } });
    req.on('end', () => { try { ok(d ? JSON.parse(d) : {}); } catch (e) { no(e); } });
  });
}
function auth(room, token) { const i = room.players.findIndex(p => p && p.token === token); return i; }

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  try {
    if (req.method === 'GET' && url.pathname === '/api/events') {
      const room = rooms.get((url.searchParams.get('room') || '').toUpperCase());
      const slot = room ? auth(room, url.searchParams.get('token')) : -1;
      if (!room || slot < 0) { res.writeHead(401); return res.end('unauthorized'); }
      res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', Connection: 'keep-alive', 'X-Accel-Buffering': 'no' });
      res.write('retry: 2000\n\n');
      const c = { res, slot }; if (!clients.has(room.code)) clients.set(room.code, new Set()); clients.get(room.code).add(c);
      room.players[slot].lastSeen = now();
      advance(room, now());
      res.write(`event: state\ndata: ${JSON.stringify(view(room, slot))}\n\n`);
      broadcast(room); // báo cho người kia là mình vừa online
      req.on('close', () => { const set = clients.get(room.code); if (set) { set.delete(c); if (!set.size) clients.delete(room.code); } room.players[slot].lastSeen = now(); save(); broadcast(room); });
      return;
    }
    if (req.method === 'POST' && url.pathname === '/api/create') {
      const b = await body(req);
      const role = b.role === 'heart' ? 'heart' : 'tummy';
      const code = newCode(), t = now(), token = rid(12);
      const room = {
        code, born: t, t, pet: cleanPet(b.pet), sleeping: false, forcedSleep: false,
        stats: { satiety: 58, water: 62, hygiene: 85, mood: 62, energy: 85, affection: 55 },
        trait: { tummy: 0, heart: 0 }, bond: 0, cd: {}, lastAct: [0, 0], log: [], chat: [],
        players: [{ name: cleanName(b.name), role, token, lastSeen: t }, null],
      };
      pushLog(room, { who: '', slot: -1, system: true, text: `${room.pet.name} chào đời! 🎉` });
      rooms.set(code, room); save();
      return json(res, 200, { room: code, token, slot: 0 });
    }
    if (req.method === 'POST' && url.pathname === '/api/join') {
      const b = await body(req);
      const room = rooms.get(String(b.room || '').toUpperCase().trim());
      if (!room) return json(res, 404, { error: 'Không tìm thấy phòng này. Kiểm tra lại mã nhé.' });
      const name = cleanName(b.name);
      // vào lại: trùng tên với người đã có
      const idx = room.players.findIndex(p => p && p.name.toLowerCase() === name.toLowerCase());
      if (idx >= 0) return json(res, 200, { room: room.code, token: room.players[idx].token, slot: idx, rejoin: true });
      if (room.players[1]) return json(res, 409, { error: 'Phòng này đã đủ 2 người. Nếu bạn là một trong hai, hãy nhập đúng tên đã dùng.' });
      const role = room.players[0].role === 'tummy' ? 'heart' : 'tummy', token = rid(12);
      room.players[1] = { name, role, token, lastSeen: now() };
      pushLog(room, { who: '', slot: -1, system: true, text: `${name} đã vào nuôi chung với ${room.players[0].name} 💞` });
      save(); broadcast(room);
      return json(res, 200, { room: room.code, token, slot: 1 });
    }
    if (req.method === 'GET' && url.pathname === '/api/peek') { // xem thử phòng trước khi vào (chỉ lấy tên bé + vai còn trống)
      const room = rooms.get((url.searchParams.get('room') || '').toUpperCase().trim());
      if (!room) return json(res, 404, { error: 'Không tìm thấy phòng.' });
      return json(res, 200, { pet: room.pet, hostName: room.players[0].name, hostRole: room.players[0].role, full: !!room.players[1], playerNames: room.players.filter(Boolean).map(p => p.name) });
    }
    if (req.method === 'POST' && (url.pathname === '/api/action' || url.pathname === '/api/chat' || url.pathname === '/api/poke' || url.pathname === '/api/rename')) {
      const b = await body(req);
      const room = rooms.get(String(b.room || '').toUpperCase());
      const slot = room ? auth(room, b.token) : -1;
      if (!room || slot < 0) return json(res, 401, { error: 'Phiên đã hết hạn, hãy vào lại phòng.' });
      room.players[slot].lastSeen = now();
      if (url.pathname === '/api/action') {
        const r = doAction(room, slot, String(b.action));
        if (r.error) return json(res, 200, r);
        save(); broadcast(room, { type: 'action', slot, action: String(b.action), anim: r.anim });
        return json(res, 200, { ok: true });
      }
      if (url.pathname === '/api/chat') {
        const text = String(b.text || '').trim().slice(0, 200); if (!text) return json(res, 200, { ok: true });
        room.chat.push({ t: now(), slot, who: room.players[slot].name, text }); if (room.chat.length > 200) room.chat.shift();
        save(); broadcast(room, { type: 'chat', slot });
        return json(res, 200, { ok: true });
      }
      if (url.pathname === '/api/poke') {
        room.chat.push({ t: now(), slot, who: room.players[slot].name, text: String(b.text || '👋').slice(0, 80), poke: true }); if (room.chat.length > 200) room.chat.shift();
        save(); broadcast(room, { type: 'poke', slot, text: String(b.text || '').slice(0, 80) });
        return json(res, 200, { ok: true });
      }
      if (url.pathname === '/api/rename') {
        room.pet.name = cleanName(b.name).slice(0, 16); save(); broadcast(room);
        return json(res, 200, { ok: true });
      }
    }
    // file tĩnh
    if (req.method === 'GET' || req.method === 'HEAD') {
      let p = decodeURIComponent(url.pathname); if (p === '/') p = '/index.html';
      const f = path.normalize(path.join(PUBLIC, p));
      if (!f.startsWith(PUBLIC)) { res.writeHead(403); return res.end(); }
      fs.readFile(f, (e, d) => {
        if (e) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); return res.end('Không tìm thấy'); }
        res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
        res.end(req.method === 'HEAD' ? undefined : d);
      });
      return;
    }
    res.writeHead(404); res.end();
  } catch (e) {
    json(res, 400, { error: e.message || 'Lỗi' });
  }
});

// nhịp tim: đẩy trạng thái mới cho mọi người mỗi 15 giây + cộng điểm gắn kết khi cả hai cùng online
setInterval(() => {
  for (const [code, set] of clients) {
    const room = rooms.get(code); if (!room) continue;
    const slots = new Set([...set].map(c => c.slot));
    if (slots.size === 2) room.bond += 0.25;
    for (const c of set) c.res.write(': hb\n\n');
    broadcast(room);
  }
}, 15000);
// dọn phòng bị bỏ quên hơn 60 ngày
setInterval(() => { const lim = now() - 60 * 864e5; for (const [k, r] of rooms) if (Math.max(...r.players.filter(Boolean).map(p => p.lastSeen)) < lim) rooms.delete(k); save(); }, 6 * 3600e3);

load();
server.listen(PORT, '0.0.0.0', () => console.log(`Pet Duo chạy tại http://localhost:${PORT}  (tốc độ x${SPEED})`));
