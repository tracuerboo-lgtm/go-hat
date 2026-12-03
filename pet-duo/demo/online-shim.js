/* Bản ONLINE cho artifact: hai người ở hai máy khác nhau nuôi chung một bé.
   - Giả lập /api/* và EventSource, dùng chung bộ luật public/core.js với server thật.
   - Trạng thái phòng nằm trong kho dữ liệu chung của artifact (capability `db`), mọi người xem thấy ngay.
   - Mỗi thao tác ghi đè qua "khóa ngắn" (acquire) để hai người bấm cùng lúc không mất lượt của nhau.
   Phải nạp SAU catalog.js + core.js và TRƯỚC app.js. */
(function () {
  'use strict';
  const Core = window.PetCore;
  const SPEED = 1;
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  const rid = () => Math.random().toString(36).slice(2, 8);
  const CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const newCode = () => Array.from({ length: 5 }, () => CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)]).join('');
  const claude = window.claude;
  let db = null, uid = null;
  const ready = (async () => {
    try { db = claude && claude.use ? await claude.use('db') : null; } catch (e) { db = null; }
    try { const u = claude && claude.use ? await claude.use('user') : null; uid = u && u.id ? await u.id() : null; } catch (e) { uid = null; }
    if (!uid) { try { uid = localStorage.getItem('petduo.uid'); if (!uid) { uid = 'g' + rid() + rid(); localStorage.setItem('petduo.uid', uid); } } catch (e) { uid = 'g' + rid() + rid(); } }
    return !!db;
  })();

  const cache = {};     // code -> {room, ev, live:{0:t,1:t}}
  const watching = {};  // code -> {unsub, unsubLive, beat}
  const subs = new Set();
  const lastEv = {};
  const NODB = { error: 'Chưa kết nối được kho dữ liệu chung. Hãy mở bằng tài khoản có quyền "Contributor" (dùng trang và ghi dữ liệu chung).' };
  const ctxFor = (code, slot) => ({ now: Date.now(), speed: SPEED, gspeed: SPEED, online: (sl) => sl === slot || ((cache[code] && cache[code].live[sl]) || 0) > Date.now() - 90e3 });
  const clone = (o) => JSON.parse(JSON.stringify(o));

  function viewFor(code, slot) {
    const c = cache[code]; if (!c || !c.room) return null;
    const room = clone(c.room); Core.advance(room, Date.now(), SPEED, SPEED);
    const v = Core.view(room, slot, ctxFor(code, slot));
    if (v.partner) { const t = c.live[1 - slot]; if (t) v.partner.lastSeen = t; }
    return v;
  }
  function emitAll(code, extra) { subs.forEach(s => { if (s.code === code) s.emit(extra); }); }

  function watch(code) {
    if (watching[code] || !db) return; const w = watching[code] = {};
    cache[code] = cache[code] || { room: null, ev: null, live: {} };
    w.unsub = db.doc('rooms/' + code).onSnapshot(snap => {
      if (!snap.exists) { cache[code].gone = true; emitAll(code); return; }
      const d = snap.data(); cache[code].room = JSON.parse(d.json); cache[code].gone = false;
      const ev = d.ev; let extra = null;
      if (ev && ev.id !== lastEv[code]) { const first = lastEv[code] === undefined; lastEv[code] = ev.id; if (!first && ev.by !== mySlot(code)) extra = ev.e; }
      emitAll(code, extra);
    }, () => { /* lỗi đã đóng luồng; bỏ qua */ });
    w.unsubLive = db.collection('rooms/' + code + '/live').onSnapshot(q => { const live = {}; q.docs.forEach(d => { const x = d.data(); if (x && x.t) live[d.id.replace('s', '')] = x.t; }); cache[code].live = live; emitAll(code); }, () => {});
  }
  const mine = {}; const mySlot = (code) => (mine[code] == null ? -1 : mine[code]);
  function beat(code, slot) {
    mine[code] = slot; const w = watching[code]; if (!w || w.beat) return;
    const ping = () => { if (db) db.doc('rooms/' + code + '/live/s' + slot).set({ t: Date.now() }).catch(() => {}); };
    ping(); w.beat = setInterval(ping, 30000);
  }

  /* ---------- EventSource giả ---------- */
  class FakeES {
    constructor(url) {
      const q = new URL(url, 'http://x').searchParams; this.code = (q.get('room') || '').toUpperCase(); this.token = q.get('token'); this.l = {}; subs.add(this); this.slot = -1;
      ready.then(ok => {
        if (!ok) return; watch(this.code);
        const c = cache[this.code]; const room = c && c.room; if (room) this.bind(room);
        setTimeout(() => { if (!(cache[this.code] && cache[this.code].room)) { try { sessionStorage.removeItem('petduo.session'); } catch (e) { /* bỏ qua */ } location.reload(); } }, 9000);
      });
    }
    bind(room) { this.slot = room.players.findIndex(p => p && p.token === this.token); if (this.slot >= 0) { beat(this.code, this.slot); this.emit(); } }
    addEventListener(t, f) { this.l[t] = f; } close() { subs.delete(this); }
    emit(extra) {
      const c = cache[this.code]; if (!c || !c.room || !this.l.state) return;
      if (this.slot < 0) { this.slot = c.room.players.findIndex(p => p && p.token === this.token); if (this.slot < 0) return; beat(this.code, this.slot); }
      const v = viewFor(this.code, this.slot); if (v) this.l.state({ data: JSON.stringify(Object.assign(v, extra ? { event: extra } : {})) });
    }
  }
  window.EventSource = FakeES;
  setInterval(() => subs.forEach(s => s.emit()), 15000);

  /* ---------- ghi trạng thái phòng có khóa ---------- */
  async function mutate(code, fn) {
    for (let i = 0; i < 12; i++) {
      const ref = db.doc('rooms/' + code);
      let lk; try { lk = await ref.acquire({ holder: uid + ':' + rid(), ttlMs: 1000 }); } catch (e) { return { json: { error: 'Không ghi được dữ liệu chung. Thử lại nhé.' } }; }
      if (!lk.acquired) { await sleep(160 + Math.random() * 200); continue; }
      const snap = await ref.get(); if (!snap.exists) return { json: { error: 'Phòng này không còn nữa.' } };
      const d = snap.data(), room = JSON.parse(d.json), res = fn(room, d);
      if (res && res.save) { const ev = res.event ? { id: Date.now() + '-' + rid(), by: res.by, e: res.event } : (d.ev || null); await ref.set({ json: JSON.stringify(room), ev }); if (cache[code]) { cache[code].room = clone(room); } }
      return res;
    }
    return { json: { error: 'Đang có người thao tác cùng lúc, thử lại nhé.' } };
  }

  /* ---------- fetch giả ---------- */
  const realFetch = window.fetch ? window.fetch.bind(window) : null;
  const reply = (o) => ({ ok: true, json: () => Promise.resolve(o) });
  const ROUTES = ['action', 'chat', 'poke', 'rename', 'buy', 'equip', 'home', 'claim', 'game'];
  const cleanName = (n) => (typeof n === 'string' ? n.trim().slice(0, 14) : '') || 'Bạn';
  async function api(path, opt) {
    const url = new URL(path, 'http://x'); let b = {}; try { b = opt && opt.body ? JSON.parse(opt.body) : {}; } catch (e) { b = {}; }
    const name = url.pathname.replace('/api/', ''); const ok = await ready; if (!ok) return reply(NODB);
    if (name === 'create') {
      let code; for (let i = 0; i < 6; i++) { code = newCode(); const s = await db.doc('rooms/' + code).get(); if (!s.exists) break; }
      const role = b.role === 'heart' ? 'heart' : 'tummy';
      const room = Core.newRoom({ code, pet: Core.cleanPet(b.pet), name: cleanName(b.name), role, token: uid, home: b.home, now: Date.now() });
      await db.doc('rooms/' + code).set({ json: JSON.stringify(room), ev: null }); return reply({ room: code, token: uid, slot: 0 });
    }
    if (name === 'peek') {
      const code = (url.searchParams.get('room') || '').toUpperCase().trim(); const s = await db.doc('rooms/' + code).get();
      if (!s.exists) return reply({ error: 'Không tìm thấy phòng.' }); const r = JSON.parse(s.data().json);
      return reply({ pet: Object.assign({}, r.pet, { wear: r.equip.wear }), hostName: r.players[0].name, hostRole: r.players[0].role, full: !!r.players[1], playerNames: r.players.filter(Boolean).map(p => p.name) });
    }
    if (name === 'join') {
      const code = String(b.room || '').toUpperCase().trim(), nm = cleanName(b.name); const s = await db.doc('rooms/' + code).get();
      if (!s.exists) return reply({ error: 'Không tìm thấy phòng này. Kiểm tra lại mã nhé.' });
      const res = await mutate(code, (room) => {
        const idx = room.players.findIndex(p => p && p.name.toLowerCase() === nm.toLowerCase());
        if (idx >= 0) { room.players[idx].token = uid; return { save: true, json: { room: code, token: uid, slot: idx, rejoin: true } }; }
        if (room.players[1]) return { json: { error: 'Phòng này đã đủ 2 người. Nếu bạn là một trong hai, hãy nhập đúng tên đã dùng.' } };
        room.players[1] = { name: nm, role: room.players[0].role === 'tummy' ? 'heart' : 'tummy', token: uid, lastSeen: Date.now() };
        Core.pushLog(room, Date.now(), { who: '', slot: -1, system: true, text: `${nm} đã vào nuôi chung với ${room.players[0].name} 💞` });
        return { save: true, by: 1, event: { type: 'join' }, json: { room: code, token: uid, slot: 1 } };
      });
      return reply(res.json);
    }
    if (ROUTES.includes(name)) {
      const code = String(b.room || '').toUpperCase();
      const res = await mutate(code, (room) => {
        const slot = room.players.findIndex(p => p && p.token === b.token); if (slot < 0) return { json: { error: 'Phiên đã hết hạn, hãy vào lại phòng.' } };
        const r = Core.handle(room, slot, name, b, ctxFor(code, slot)); r.by = slot; return r;
      });
      if (res && res.event && res.json && !res.json.error) setTimeout(() => emitAll(code, res.event), 0); // người thao tác thấy hiệu ứng ngay tại máy mình
      return reply(res.json);
    }
    return reply({ error: 'Không hỗ trợ.' });
  }
  window.fetch = function (input, opt) { const u = typeof input === 'string' ? input : (input && input.url) || ''; if (u.indexOf('/api/') === 0) return api(u, opt); return realFetch ? realFetch(input, opt) : Promise.reject(new Error('no fetch')); };
})();
