/* Bản chơi thử chạy HOÀN TOÀN trong trình duyệt (không cần server):
   - giả lập /api/* và EventSource bằng bộ luật giống server.js
   - bạn đồng hành là bot "Bạn Mochi"
   - thời gian chạy nhanh x30 để thấy bé đói / mệt / buồn ngủ trong vài phút
   Đặt TRƯỚC pets.js / app.js. Luật chơi phải khớp server.js. */
(function () {
  'use strict';
  const SPEED = 30, KEY = 'petduo.demo.v1', BOT = 'Bạn Mochi';
  const ROLES = { tummy: { stats: ['satiety', 'water', 'hygiene'] }, heart: { stats: ['mood', 'energy', 'affection'] } };
  const DECAY = { satiety: [100 / 600, 100 / 1500], water: [100 / 480, 100 / 1200], hygiene: [100 / 2160, 0], mood: [100 / 540, 100 / 5000], energy: [100 / 840, -100 / 360], affection: [100 / 720, 0] };
  const ACTIONS = {
    feed: { role: 'tummy', cd: 60e3 }, treat: { role: 'tummy', cd: 180e3 }, water: { role: 'tummy', cd: 45e3 }, bath: { role: 'tummy', cd: 300e3 }, brush: { role: 'tummy', cd: 90e3 },
    play: { role: 'heart', cd: 60e3 }, cuddle: { role: 'heart', cd: 30e3 }, walk: { role: 'heart', cd: 600e3 }, sleep: { role: 'heart', cd: 20e3 },
  };
  const clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
  const now = () => Date.now();
  const bondLevel = (b) => Math.floor(Math.sqrt(b / 8)) + 1;
  const bondNext = (b) => { const L = bondLevel(b); return { from: Math.pow(L - 1, 2) * 8, to: Math.pow(L, 2) * 8 }; };

  let room = null;
  try { room = JSON.parse(localStorage.getItem(KEY)); } catch (e) { room = null; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(room)); } catch (e) { /* bỏ qua */ } }
  function pushLog(e) { room.log.push(Object.assign({ t: now() }, e)); if (room.log.length > 200) room.log.splice(0, room.log.length - 200); }

  function advance(t) {
    let mins = ((t - room.t) / 60000) * SPEED; if (mins <= 0) return; room.t = t; mins = Math.min(mins, 60 * 48);
    const s = room.stats; let left = mins;
    while (left > 0) {
      const dt = Math.min(1, left); left -= dt; const i = room.sleeping ? 1 : 0;
      for (const k of Object.keys(DECAY)) s[k] -= DECAY[k][i] * dt;
      for (const k of ['satiety', 'water', 'hygiene']) if (s[k] < 20) s.mood -= 0.09 * dt;
      for (const k of Object.keys(s)) s[k] = clamp(s[k]);
      if (!room.sleeping && s.energy <= 0) { room.sleeping = true; room.forcedSleep = true; }
      if (room.sleeping && s.energy >= 100) { room.sleeping = false; room.forcedSleep = false; }
      const tBad = ['satiety', 'water', 'hygiene'].some(k => s[k] < 15), tGood = ['satiety', 'water', 'hygiene'].every(k => s[k] > 50);
      const hBad = ['mood', 'energy', 'affection'].some(k => s[k] < 15), hGood = ['mood', 'energy', 'affection'].every(k => s[k] > 50);
      room.trait.tummy = clamp(room.trait.tummy + (tBad ? -0.7 : tGood ? 0.25 : 0) * dt, -100, 100);
      room.trait.heart = clamp(room.trait.heart + (hBad ? -0.7 : hGood ? 0.25 : 0) * dt, -100, 100);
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
  function look() {
    const s = room.stats, p = personality(room.trait), fx = [], hints = [];
    if (room.sleeping) fx.push('zzz');
    if (s.hygiene < 25) { fx.push('stink'); hints.push({ role: 'tummy', text: 'Bé hơi bốc mùi… 💨' }); }
    if (s.satiety < 25) { fx.push('growl', 'drool'); hints.push({ role: 'tummy', text: 'Bụng bé kêu ọt ọt…' }); }
    if (s.water < 25) hints.push({ role: 'tummy', text: 'Bé liếm môi, khát nước lắm…' });
    if (s.mood < 25) { fx.push('tear'); hints.push({ role: 'heart', text: 'Bé buồn thiu, ai chơi với bé với…' }); }
    if (s.affection < 25) hints.push({ role: 'heart', text: 'Bé cứ nhìn quanh, muốn được ôm…' });
    if (s.energy < 20 && !room.sleeping) hints.push({ role: 'heart', text: 'Bé ngáp ngắn ngáp dài, buồn ngủ rồi…' });
    const vals = Object.values(s), min = Math.min(...vals), avg = vals.reduce((a, b) => a + b, 0) / 6;
    let face = 'normal';
    if (room.sleeping) face = 'sleep'; else if (min < 8) face = 'sick'; else if (s.mood < 25) face = 'sad'; else if (s.energy < 20) face = 'sleepy';
    else if ((p.key === 'wild' || p.key === 'scrappy') && min < 40) face = 'grumpy'; else if (avg > 72 && s.mood > 60) face = 'happy';
    const speech = hints.length ? hints[0].text : (room.sleeping ? 'Khò… khò…' : avg > 72 ? 'Hôm nay vui ghê!' : 'Bé ổn, nhưng đừng quên bé nhé.');
    return { face, fx, speech, hints, personality: p };
  }
  function view(slot) {
    const me = room.players[slot], other = room.players[1 - slot], t = now(), myStats = {}, cd = {};
    for (const k of ROLES[me.role].stats) myStats[k] = Math.round(room.stats[k] * 10) / 10;
    for (const [id, a] of Object.entries(ACTIONS)) if (a.role === me.role) cd[id] = Math.max(0, (room.cd[id] || 0) - t);
    return Object.assign({
      code: room.code, serverNow: t, speed: SPEED, pet: room.pet, born: room.born, sleeping: room.sleeping, forcedSleep: !!room.forcedSleep,
      you: { slot, name: me.name, role: me.role }, partner: { name: other.name, role: other.role, online: true, lastSeen: t },
      stats: myStats, rates: Object.fromEntries(Object.keys(myStats).map(k => [k, -DECAY[k][room.sleeping ? 1 : 0] * SPEED])), cooldowns: cd,
      bond: Math.floor(room.bond), bondLevel: bondLevel(room.bond), bondNext: bondNext(room.bond), log: room.log.slice(-40), chat: room.chat.slice(-60),
    }, look());
  }
  function doAction(slot, id) {
    const a = ACTIONS[id], me = room.players[slot]; if (!a) return { error: 'Hành động không tồn tại.' };
    if (a.role !== me.role) return { error: 'Việc này thuộc vai kia — hãy nhờ bạn đồng hành.' };
    const t = now(); advance(t); const s = room.stats, left = (room.cd[id] || 0) - t;
    if (left > 0) return { error: 'Chờ chút nhé, chưa dùng lại được.', wait: left };
    const sl = room.sleeping; let msg = '', anim = id, fxmsg = '';
    switch (id) {
      case 'feed': if (sl) return { error: 'Bé đang ngủ, đừng đánh thức! Nhờ bạn kia dỗ bé dậy trước.' }; if (s.satiety >= 96) return { error: 'Bé no căng rồi, không ăn nổi nữa!' };
        if (s.satiety > 70) { s.mood -= 6; fxmsg = 'Bé ăn hơi nhiều, no quá…'; } s.satiety += 32; s.hygiene -= 1; msg = 'cho bé ăn'; break;
      case 'treat': if (sl) return { error: 'Bé đang ngủ mà…' }; s.satiety += 10; s.mood += 12; s.hygiene -= 1; msg = 'cho bé bánh thưởng 🍪 (bé vui hẳn lên!)'; break;
      case 'water': if (sl) return { error: 'Bé đang ngủ mà…' }; if (s.water >= 96) return { error: 'Bé uống no nước rồi.' }; s.water += 38; msg = 'cho bé uống nước'; break;
      case 'bath': if (sl) return { error: 'Bé đang ngủ, tắm bây giờ là bé quạu đó!' }; if (s.hygiene > 85) return { error: 'Bé còn thơm tho lắm, chưa cần tắm.' };
        s.hygiene = clamp(s.hygiene + 55); s.mood -= 8; msg = 'tắm cho bé (bé hơi giận vì bị ướt 😤)'; break;
      case 'brush': if (sl) return { error: 'Bé đang ngủ mà…' }; s.hygiene += 14; s.affection += 6; s.mood += 3; msg = 'chải lông cho bé'; break;
      case 'play': if (sl) return { error: 'Bé đang ngủ, chơi sau nhé!' }; if (s.energy < 12) return { error: 'Bé kiệt sức rồi, cho bé ngủ đã!' };
        s.mood += 26; s.energy -= 12; s.satiety -= 5; s.water -= 7; msg = 'chơi đùa với bé'; break;
      case 'cuddle': if (sl) return { error: 'Bé đang ngủ, đừng làm ồn.' }; s.affection += 22; s.mood += 6; msg = 'vuốt ve bé'; break;
      case 'walk': if (sl) return { error: 'Bé đang ngủ mà…' }; if (s.energy < 30) return { error: 'Bé mệt quá, chưa đi dạo nổi.' };
        s.mood += 38; s.affection += 8; s.energy -= 22; s.water -= 14; s.satiety -= 9; s.hygiene -= 18; msg = 'dắt bé đi dạo (bé khát nước và dính đầy bụi 🌳)'; break;
      case 'sleep': if (room.sleeping) { if (s.energy < 55) { s.mood -= 10; fxmsg = 'Bé bị đánh thức sớm nên cáu ngủ…'; } room.sleeping = false; room.forcedSleep = false; msg = 'đánh thức bé dậy'; anim = 'wake'; }
        else { room.sleeping = true; msg = 'ru bé đi ngủ 😴'; anim = 'sleep'; } break;
    }
    for (const k of Object.keys(s)) s[k] = clamp(s[k]);
    room.cd[id] = t + a.cd; room.lastAct[slot] = t;
    const both = room.lastAct[0] && room.lastAct[1] && Math.abs(room.lastAct[0] - room.lastAct[1]) < 10 * 60e3; room.bond += both ? 1.5 : 0.4;
    pushLog({ who: me.name, slot, role: me.role, action: id, text: `${me.name} ${msg}` }); if (fxmsg) pushLog({ who: '', slot: -1, text: fxmsg, system: true });
    return { ok: true, anim };
  }

  /* ---------- EventSource giả ---------- */
  const subs = new Set();
  function broadcast(extra) { if (!room) return; advance(now()); subs.forEach(s => s.emit(extra)); }
  class FakeES {
    constructor() { this.l = {}; subs.add(this); setTimeout(() => { if (!room) { try { sessionStorage.removeItem('petduo.session'); } catch (e) { /* bỏ qua */ } location.reload(); return; } this.emit(); }, 30); }
    addEventListener(t, f) { this.l[t] = f; } close() { subs.delete(this); }
    emit(extra) { if (!room || !this.l.state) return; this.l.state({ data: JSON.stringify(Object.assign(view(0), extra ? { event: extra } : {})) }); }
  }
  window.EventSource = FakeES;

  /* ---------- fetch giả ---------- */
  const realFetch = window.fetch ? window.fetch.bind(window) : null;
  const reply = (o) => Promise.resolve({ ok: true, json: () => Promise.resolve(o) });
  function cleanPet(p) { p = p || {}; const o = Object.assign({}, p); o.name = (typeof p.name === 'string' ? p.name.trim().slice(0, 16) : '') || 'Bé Bông'; return o; }
  function botSay(text, delay) { setTimeout(() => { if (!room) return; room.chat.push({ t: now(), slot: 1, who: BOT, text }); save(); broadcast({ type: 'chat', slot: 1 }); }, delay || 1400); }
  const REPLIES = ['Ok nha, mình lo phần của mình rồi!', 'Để mình xem bé thế nào…', 'Bé đáng yêu quá trời ✨', 'Được luôn! Cứ để mình.', 'Mình vừa nhìn bé, bé ổn đó 😄'];
  function api(path, opt) {
    const url = new URL(path, 'http://x'); let b = {}; try { b = opt && opt.body ? JSON.parse(opt.body) : {}; } catch (e) { b = {}; }
    switch (url.pathname) {
      case '/api/create': {
        const role = b.role === 'heart' ? 'heart' : 'tummy', t = now();
        room = { code: 'DEMO1', born: t, t, pet: cleanPet(b.pet), sleeping: false, forcedSleep: false, stats: { satiety: 58, water: 62, hygiene: 85, mood: 62, energy: 85, affection: 55 },
          trait: { tummy: 0, heart: 0 }, bond: 0, cd: {}, lastAct: [0, 0], log: [], chat: [],
          players: [{ name: String(b.name || 'Bạn').slice(0, 14), role, token: 'me', lastSeen: t }, { name: BOT, role: role === 'tummy' ? 'heart' : 'tummy', token: 'bot', lastSeen: t }] };
        pushLog({ who: '', slot: -1, system: true, text: `${room.pet.name} chào đời! 🎉` }); pushLog({ who: '', slot: -1, system: true, text: `${BOT} (bot của bản chơi thử) đã vào nuôi chung 💞` });
        room.chat.push({ t, slot: 1, who: BOT, text: 'Chào bạn! Mình là Bạn Mochi, bot đồng hành trong bản chơi thử 🤖 Mình sẽ lo phần của mình, bạn lo phần của bạn nhé.' });
        save(); return reply({ room: 'DEMO1', token: 'me', slot: 0 });
      }
      case '/api/join': {
        const n = String(b.name || '').trim().toLowerCase();
        if (room && String(b.room || '').toUpperCase() === 'DEMO1' && room.players[0].name.toLowerCase() === n) return reply({ room: 'DEMO1', token: 'me', slot: 0, rejoin: true });
        return reply({ error: 'Đây là bản chơi thử: chỉ có 1 phòng với bạn đồng hành là bot. Hãy bấm "Đến tiệm thú cưng" để tạo bé mới.' });
      }
      case '/api/peek': return reply({ error: 'Bản chơi thử không có phòng để vào. Hãy tạo bé mới nhé.' });
      case '/api/action': { if (!room) return reply({ error: 'Phiên đã hết hạn.' }); const r = doAction(0, String(b.action)); if (r.error) return reply(r); save(); broadcast({ type: 'action', slot: 0, action: String(b.action), anim: r.anim }); return reply({ ok: true }); }
      case '/api/chat': { if (!room) return reply({ ok: true }); const text = String(b.text || '').trim().slice(0, 200); if (text) { room.chat.push({ t: now(), slot: 0, who: room.players[0].name, text }); save(); broadcast({ type: 'chat', slot: 0 }); botSay(REPLIES[Math.floor(Math.random() * REPLIES.length)]); } return reply({ ok: true }); }
      case '/api/poke': { if (!room) return reply({ ok: true }); room.chat.push({ t: now(), slot: 0, who: room.players[0].name, text: String(b.text || '👋').slice(0, 80), poke: true }); save(); broadcast({ type: 'poke', slot: 0, text: String(b.text || '') }); botSay('Mình thấy rồi, đang lo đây! 👍', 1800); return reply({ ok: true }); }
      case '/api/rename': { if (room) { room.pet.name = String(b.name || '').trim().slice(0, 16) || room.pet.name; save(); broadcast(); } return reply({ ok: true }); }
    }
    return reply({ error: 'Không hỗ trợ trong bản chơi thử.' });
  }
  window.fetch = function (input, opt) { const u = typeof input === 'string' ? input : (input && input.url) || ''; if (u.indexOf('/api/') === 0) return api(u, opt); return realFetch ? realFetch(input, opt) : Promise.reject(new Error('no fetch')); };

  /* ---------- bot đồng hành ---------- */
  let lastPoke = 0;
  function botTick() {
    if (!room) return; advance(now()); const s = room.stats, r = room.players[1].role;
    const act = (id) => { const res = doAction(1, id); if (res.ok) { save(); broadcast({ type: 'action', slot: 1, action: id, anim: res.anim }); return true; } return false; };
    if (r === 'tummy') {
      if (!room.sleeping) { if (s.satiety < 45 && act('feed')) return; if (s.water < 45 && act('water')) return; if (s.hygiene < 35 && act('bath')) return; if (s.hygiene < 75 && Math.random() < .25) act('brush'); }
    } else if (room.sleeping) { if (s.energy >= 85) act('sleep'); }
    else { if (s.energy < 20 && act('sleep')) return; if (s.affection < 45 && act('cuddle')) return; if (s.mood < 45 && act('play')) return; }
    // nhắc người chơi khi phần của họ đang tệ
    const mine = ROLES[room.players[0].role].stats, low = mine.find(k => s[k] < 25);
    if (low && now() - lastPoke > 150e3) { lastPoke = now(); botSay(({ satiety: 'Bé đói lắm rồi đó, bạn cho bé ăn đi!', water: 'Bé khát nước kìa, bạn cho bé uống nhé!', hygiene: 'Bé bốc mùi rồi, tắm cho bé đi!', mood: 'Bé buồn lắm, bạn chơi với bé đi!', energy: 'Bé buồn ngủ rồi, ru bé ngủ giúp mình!', affection: 'Bé muốn được ôm đó!' })[low], 200); }
  }
  setInterval(botTick, 12000); setInterval(() => broadcast(), 15000);

  /* nhãn nhỏ báo đây là bản chơi thử */
  document.addEventListener('DOMContentLoaded', () => {
    const el = document.createElement('div'); el.className = 'demo-note'; el.textContent = '🧪 Bản chơi thử · thời gian chạy nhanh ×30 · bạn đồng hành là bot'; document.body.appendChild(el);
  });
})();
