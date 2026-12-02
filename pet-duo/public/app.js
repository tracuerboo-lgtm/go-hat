/* Chung Một Bé — client */
(function () {
  'use strict';
  const P = window.PETS;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* bỏ qua */ } },
  };
  const sess = {
    get() { try { return JSON.parse(sessionStorage.getItem('petduo.session')); } catch (e) { return null; } },
    set(v) { try { sessionStorage.setItem('petduo.session', JSON.stringify(v)); } catch (e) { /* bỏ qua */ } },
    clear() { try { sessionStorage.removeItem('petduo.session'); } catch (e) { /* bỏ qua */ } },
  };
  const api = (p, body) => fetch('/api/' + p, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(r => r.json()).catch(() => ({ error: 'Không kết nối được máy chủ.' }));
  const get = (p) => fetch('/api/' + p).then(r => r.json()).catch(() => ({ error: 'Không kết nối được máy chủ.' }));
  const esc = (s) => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const lite = false;
  function petSvg(cfg, opt) { return P.renderPet(cfg, opt).replace('<svg class="pet ', '<svg class="pet ' + (lite || (opt && opt.lite) ? 'lite ' : '')); }

  /* ---------------- chuyển màn hình ---------------- */
  function show(id) {
    $$('.screen').forEach(s => s.classList.toggle('active', s.id === 's-' + id));
    $('#app').classList.toggle('wide', id === 'make');
    window.scrollTo(0, 0);
    if (id !== 'game') document.title = 'Chung Một Bé';
  }
  $$('[data-go]').forEach(b => b.addEventListener('click', () => { leaveGame(true); show(b.dataset.go); if (b.dataset.go === 'home') renderHome(); }));

  function toast(text, kind, ms) {
    const el = document.createElement('div'); el.className = 'toast ' + (kind || ''); el.textContent = text; $('#toasts').appendChild(el);
    setTimeout(() => { el.style.transition = 'opacity .4s'; el.style.opacity = '0'; setTimeout(() => el.remove(), 400); }, ms || 3200);
  }

  /* ---------------- TRANG CHỦ ---------------- */
  const nameIn = $('#myName');
  nameIn.value = store.get('petduo.name', '');
  function myName() { const n = nameIn.value.trim(); if (n) store.set('petduo.name', n); return n; }
  function renderHome() {
    const hp = $('#homePets');
    const a = P.defaultConfig('meo-ta', 2), b = P.defaultConfig('shiba', 0);
    hp.innerHTML = '<div class="pet-box">' + petSvg(a, { view: 'head', anim: false, lite: true }) + '</div><div class="pet-box">' + petSvg(b, { view: 'head', anim: false, lite: true }) + '</div>';
    const rec = store.get('petduo.recent', []);
    const box = $('#recent'); box.innerHTML = '';
    rec.slice(0, 4).forEach(r => {
      const btn = document.createElement('button');
      btn.innerHTML = '<span class="pet-box">' + petSvg(r.cfg, { view: 'head', anim: false, lite: true }) + '</span><span>' + esc(r.petName) + ' <small style="margin:0">· bạn là ' + esc(r.me) + '</small></span><small>' + esc(r.room) + '</small>';
      btn.onclick = () => joinRoom(r.room, r.me, true);
      box.appendChild(btn);
    });
    $('#homeErr').textContent = '';
  }
  $('#btnNew').onclick = () => { if (!myName()) { $('#homeErr').textContent = 'Nhập tên của bạn trước nhé.'; nameIn.focus(); return; } window.PDIntro.start(); };
  $('#linkQuick').onclick = () => { if (!myName()) { $('#homeErr').textContent = 'Nhập tên của bạn trước nhé.'; nameIn.focus(); return; } startMake(); };
  $('#btnJoin').onclick = async () => {
    const code = $('#joinCode').value.trim().toUpperCase();
    if (!myName()) { $('#homeErr').textContent = 'Nhập tên của bạn trước nhé.'; nameIn.focus(); return; }
    if (code.length < 4) { $('#homeErr').textContent = 'Nhập mã phòng (5 ký tự).'; return; }
    const r = await get('peek?room=' + encodeURIComponent(code));
    if (r.error) { $('#homeErr').textContent = r.error; return; }
    const mine = r.playerNames.find(n => n.toLowerCase() === myName().toLowerCase());
    if (mine || !r.full) { showJoinPreview(code, r, !!mine); } else $('#homeErr').textContent = 'Phòng này đã đủ 2 người. Nếu bạn là một trong hai, hãy nhập đúng tên đã dùng.';
  };
  $('#joinCode').addEventListener('keydown', e => { if (e.key === 'Enter') $('#btnJoin').click(); });

  /* ---------------- TẠO THÚ CƯNG ---------------- */
  let cfg = null, role = 'tummy';
  const form = { cur: 'cat' };
  function startMake() {
    form.cur = 'cat'; role = 'tummy';
    cfg = P.defaultConfig('meo-ta', 0);
    $('#mkName').value = 'Bé Bông'; $('#mkErr').textContent = '';
    buildMakeStatic(); buildBreeds(); refreshMake(true); show('make');
  }
  function buildMakeStatic() {
    $('#mkPattern').innerHTML = P.PATTERNS.map(([v, n]) => `<option value="${v}">${n}</option>`).join('');
    $('#mkAcc').innerHTML = P.ACCESSORIES.map(([v, n]) => `<option value="${v}">${n}</option>`).join('');
  }
  function buildBreeds() {
    const box = $('#mkBreeds'); box.innerHTML = '';
    P.BREEDS.filter(b => b.form === form.cur).forEach(b => {
      const btn = document.createElement('button'); btn.dataset.id = b.id;
      btn.innerHTML = '<div class="pet-box">' + petSvg(P.defaultConfig(b.id, 0), { view: 'head', anim: false, lite: true }) + '</div>' + esc(b.name.replace(/^(Mèo|Chó) /, ''));
      btn.onclick = () => { cfg = P.defaultConfig(b.id, 0); refreshMake(true); };
      box.appendChild(btn);
    });
    $$('#mkForm button').forEach(x => x.classList.toggle('on', x.dataset.form === form.cur));
  }
  $$('#mkForm button').forEach(b => b.onclick = () => { form.cur = b.dataset.form; const first = P.BREEDS.find(x => x.form === form.cur); cfg = P.defaultConfig(first.id, 0); buildBreeds(); refreshMake(true); });
  $$('#mkRole button').forEach(b => b.onclick = () => { role = b.dataset.role; $$('#mkRole button').forEach(x => x.classList.toggle('on', x === b)); });
  function refreshMake(full) {
    const b = P.BREED_BY_ID[cfg.breed];
    $$('#mkBreeds button').forEach(x => x.classList.toggle('on', x.dataset.id === cfg.breed));
    if (full) {
      const chips = $('#mkCoats'); chips.innerHTML = '';
      b.coats.forEach((c, i) => {
        const btn = document.createElement('button'); btn.className = c.id === cfg.coat ? 'on' : '';
        btn.innerHTML = `<i style="background:${c.base}"></i>${esc(c.name)}`;
        btn.onclick = () => { const keep = { accessory: cfg.accessory, accColor: cfg.accColor }; cfg = Object.assign(P.defaultConfig(b.id, i), keep); refreshMake(true); };
        chips.appendChild(btn);
      });
      $('#mkBreedInfo').innerHTML = `<b>${esc(b.name)}</b> · ${esc(b.origin)}<br>${esc(b.blurb)}`;
    }
    $('#cBase').value = cfg.base; $('#cAccent').value = cfg.accent; $('#cAccent2').value = cfg.accent2; $('#cLight').value = cfg.light; $('#cEye').value = cfg.eye; $('#cAcc').value = cfg.accColor;
    $('#mkPattern').value = cfg.pattern; $('#mkAcc').value = cfg.accessory;
    $('#mkPet').innerHTML = petSvg(cfg);
  }
  [['cBase', 'base'], ['cAccent', 'accent'], ['cAccent2', 'accent2'], ['cLight', 'light'], ['cEye', 'eye'], ['cAcc', 'accColor']].forEach(([id, k]) => $('#' + id).addEventListener('input', e => { cfg[k] = e.target.value; refreshMake(false); }));
  $('#mkPattern').onchange = e => { cfg.pattern = e.target.value; refreshMake(false); };
  $('#mkAcc').onchange = e => { cfg.accessory = e.target.value; refreshMake(false); };
  $('#btnRandom').onclick = () => {
    const list = P.BREEDS.filter(b => b.form === form.cur), b = list[Math.floor(Math.random() * list.length)];
    cfg = P.defaultConfig(b.id, Math.floor(Math.random() * b.coats.length));
    cfg.accessory = P.ACCESSORIES[1 + Math.floor(Math.random() * (P.ACCESSORIES.length - 1))][0];
    cfg.accColor = ['#e0524d', '#3fb8b0', '#8a6fd6', '#f2a03d', '#e8607a'][Math.floor(Math.random() * 5)];
    refreshMake(true);
  };
  async function createRoom(pet, role) {
    const r = await api('create', { pet, name: myName(), role });
    if (r.error) return r;
    enterGame({ room: r.room, token: r.token, slot: r.slot, name: myName() });
    toast('Bé đã về nhà! Gửi mã phòng ' + r.room + ' cho bạn đồng hành nhé 💌', 'good', 5000);
    return { ok: true };
  }
  $('#btnCreate').onclick = async () => {
    const btn = $('#btnCreate'); btn.disabled = true;
    const r = await createRoom(Object.assign({}, cfg, { name: $('#mkName').value.trim() || 'Bé Bông' }), role);
    btn.disabled = false; if (r.error) $('#mkErr').textContent = r.error;
  };

  /* ---------------- VÀO PHÒNG ---------------- */
  let joinTarget = null;
  function showJoinPreview(code, info, rejoin) {
    joinTarget = { code, rejoin, pet: info.pet };
    $('#jnPet').innerHTML = petSvg(info.pet);
    $('#jnTitle').textContent = info.pet.name;
    const otherRole = info.hostRole === 'tummy' ? 'heart' : 'tummy';
    $('#jnRole').innerHTML = rejoin ? 'Bạn đã ở trong phòng này. Vào lại thôi!' : `${esc(info.hostName)} đang nuôi bé với vai <b>${info.hostRole === 'tummy' ? '🍖 Quản gia bụng' : '💗 Bạn đồng hành'}</b>.<br>Bạn sẽ giữ vai <b>${otherRole === 'tummy' ? '🍖 Quản gia bụng' : '💗 Bạn đồng hành'}</b>.`;
    $('#jnName').value = myName(); $('#jnErr').textContent = '';
    show('join');
  }
  $('#btnJoinGo').onclick = async () => {
    const n = $('#jnName').value.trim(); if (!n) { $('#jnErr').textContent = 'Nhập tên nhé.'; return; }
    store.set('petduo.name', n); nameIn.value = n;
    const err = await joinRoom(joinTarget.code, n);
    if (err) $('#jnErr').textContent = err;
  };
  async function joinRoom(code, name, silent) {
    const r = await api('join', { room: code, name });
    if (r.error) { if (silent) { toast(r.error, 'bad'); return r.error; } return r.error; }
    if (!r.rejoin && !silent && joinTarget && joinTarget.pet && window.PDIntro) await window.PDIntro.guest(joinTarget.pet);
    enterGame({ room: r.room, token: r.token, slot: r.slot, name });
    return null;
  }

  /* ---------------- TRONG GAME ---------------- */
  let S = null, es = null, me = null, recvAt = 0, petKey = '', actState = null, unread = 0, tab = 'log';
  const scene = $('#scene');

  function enterGame(m) {
    me = m; sess.set(m); S = null; petKey = ''; unread = 0; tab = 'log';
    show('game'); connect(); setTab('log');
  }
  function leaveGame(quiet) {
    if (es) { es.close(); es = null; }
    me = null; sess.clear(); S = null;
  }
  $('#btnLeave').onclick = () => { leaveGame(); show('home'); renderHome(); };
  $('#btnCode').onclick = () => {
    const url = location.origin + location.pathname + '#' + (S ? S.code : '');
    const text = `Vào nuôi ${S ? S.pet.name : 'bé'} cùng mình nhé! Mã phòng: ${S ? S.code : ''}\n${url}`;
    (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(() => toast('Đã chép mã phòng + link, gửi cho bạn đồng hành nhé!', 'good')).catch(() => toast('Mã phòng: ' + (S ? S.code : ''), 'good'));
  };

  function connect() {
    if (es) es.close();
    es = new EventSource(`/api/events?room=${me.room}&token=${me.token}`);
    es.addEventListener('state', ev => {
      scene.classList.remove('offline');
      const st = JSON.parse(ev.data), evt = st.event; S = st; recvAt = performance.now();
      if (!me.saved) { me.saved = true; rememberRoom(st); }
      render();
      if (evt) onEvent(evt);
    });
    es.onerror = () => { scene.classList.add('offline'); };
  }

  function rememberRoom(st) {
    const rec = store.get('petduo.recent', []).filter(r => r.room !== st.code);
    rec.unshift({ room: st.code, me: st.you.name, petName: st.pet.name, cfg: st.pet }); store.set('petduo.recent', rec.slice(0, 6));
  }
  function onEvent(evt) {
    if (evt.type === 'action') {
      playAnim(evt.anim);
      if (evt.slot !== me.slot && S.log.length) { const l = S.log[S.log.length - 1]; toast(l.text, ''); }
    } else if (evt.type === 'poke' && evt.slot !== me.slot) {
      toast(`💌 ${S.partner ? S.partner.name : 'Bạn ấy'}: ${evt.text}`, 'good', 5000);
      if (navigator.vibrate) navigator.vibrate([120, 60, 120]);
      if (document.hidden) { unread++; document.title = `(${unread}) Chung Một Bé`; }
    } else if (evt.type === 'chat' && evt.slot !== me.slot) {
      if (tab !== 'chat') $('#unread').hidden = false;
      if (document.hidden) { unread++; document.title = `(${unread}) Chung Một Bé`; }
    }
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { unread = 0; document.title = 'Chung Một Bé'; } });

  /* ----- giờ thật của máy: sáng / chiều / tối ----- */
  function phase() { const h = new Date().getHours() + new Date().getMinutes() / 60; return h >= 6 && h < 17 ? 'day' : h >= 17 && h < 19 ? 'dusk' : h >= 19 || h < 5 ? 'night' : 'dusk'; }

  /* ----- hoạt ảnh hành động ----- */
  const ANIM = {
    feed: { cls: 'act-eat', ex: 'eat', ms: 2800, p: ['🍖', '🥩', '🍗'] }, treat: { cls: 'act-eat', ex: 'eat', ms: 2400, p: ['🍪', '💛'] },
    water: { cls: 'act-drink', ex: 'eat', ms: 2200, p: ['💧', '💦'] }, bath: { cls: 'act-bath', ex: 'sad', ms: 2800, p: ['🫧', '🫧', '🛁'] },
    brush: { cls: 'act-pet', ex: 'love', ms: 2200, p: ['✨', '💫'] }, play: { cls: 'act-play', ex: 'happy', ms: 3000, p: ['⚽', '⭐', '🎵'] },
    cuddle: { cls: 'act-pet', ex: 'love', ms: 2600, p: ['💗', '💕', '💖'] }, walk: { cls: 'act-walk', ex: 'happy', ms: 3200, p: ['🌳', '🍃', '☀️'] },
    sleep: { cls: '', ex: '', ms: 0, p: ['💤'] }, wake: { cls: '', ex: '', ms: 0, p: ['☀️'] },
  };
  let animTimer = null;
  function playAnim(name) {
    const a = ANIM[name]; if (!a) return;
    spawn(a.p);
    if (a.ms) { actState = a; applyPetClasses(); clearTimeout(animTimer); animTimer = setTimeout(() => { actState = null; applyPetClasses(); }, a.ms); }
  }
  function spawn(list) {
    const box = $('#particles');
    for (let i = 0; i < 5; i++) {
      const el = document.createElement('span'); el.className = 'ptc'; el.textContent = list[i % list.length];
      el.style.setProperty('--dx', (Math.random() * 120 - 60) + 'px'); el.style.setProperty('--rot', (Math.random() * 50 - 25) + 'deg'); el.style.animationDelay = (i * 0.12) + 's';
      box.appendChild(el); setTimeout(() => el.remove(), 2400);
    }
  }
  function applyPetClasses() {
    const svg = $('#petSvg svg'); if (!svg || !S) return;
    const base = ['pet'];
    if (lite) base.push('lite');
    base.push('ex-' + (actState && actState.ex ? actState.ex : S.face));
    if (actState && actState.cls) base.push(actState.cls);
    if (!(actState && actState.ex === 'eat')) for (const f of S.fx) base.push('fxs-' + f);
    else for (const f of S.fx) if (f !== 'drool') base.push('fxs-' + f);
    svg.setAttribute('class', base.join(' '));
  }

  /* ----- vẽ giao diện ----- */
  const STATS = {
    satiety: ['🍖', 'No bụng'], water: ['💧', 'Nước uống'], hygiene: ['🫧', 'Sạch sẽ'],
    mood: ['😊', 'Vui vẻ'], energy: ['⚡', 'Năng lượng'], affection: ['💗', 'Được yêu'],
  };
  const ROLE = { tummy: { name: 'Quản gia bụng', icon: '🍖', stats: ['satiety', 'water', 'hygiene'] }, heart: { name: 'Bạn đồng hành', icon: '💗', stats: ['mood', 'energy', 'affection'] } };
  const ACTS = {
    tummy: [['feed', '🍖', 'Cho ăn'], ['treat', '🍪', 'Bánh thưởng'], ['water', '💧', 'Uống nước'], ['bath', '🛁', 'Tắm'], ['brush', '🪮', 'Chải lông']],
    heart: [['play', '🎾', 'Chơi đùa'], ['cuddle', '🤗', 'Vuốt ve'], ['walk', '🌳', 'Đi dạo'], ['sleep', '😴', 'Ru ngủ']],
  };
  const POKES = {
    tummy: ['🍖 Bé đói rồi nè!', '💧 Cho bé uống nước giúp mình', '🛁 Bé bốc mùi, tắm giúp mình nha', '🍪 Thưởng bé miếng bánh đi'],
    heart: ['🎾 Chơi với bé đi!', '🤗 Bé cần được ôm kìa', '😴 Cho bé ngủ đi, bé ngáp rồi', '🌳 Dắt bé đi dạo nhé'],
  };
  const ago = (t) => { const s = Math.max(0, (Date.now() - t) / 1000); if (s < 45) return 'vừa xong'; if (s < 3600) return Math.round(s / 60) + ' phút trước'; if (s < 86400) return Math.round(s / 3600) + ' giờ trước'; return Math.round(s / 86400) + ' ngày trước'; };
  const clamp = (v) => Math.max(0, Math.min(100, v));

  function render() {
    if (!S) return;
    // thú cưng (chỉ vẽ lại khi cấu hình đổi)
    const key = JSON.stringify(S.pet) + lite;
    if (key !== petKey) { petKey = key; $('#petSvg').innerHTML = petSvg(S.pet); }
    applyPetClasses();
    scene.dataset.phase = phase(); scene.classList.toggle('sleeping', S.sleeping);
    $('#roomCode').textContent = S.code;
    $('#petHead').innerHTML = `<b id="petNameB">${esc(S.pet.name)}</b><small id="persBadge">${S.personality.icon} ${esc(S.personality.title)}</small>`;
    $('#petNameB').onclick = renamePet; $('#persBadge').onclick = () => toast(S.personality.icon + ' ' + S.personality.desc);
    $('#bubble').textContent = S.speech;
    // chip
    const pc = $('#partnerChip');
    pc.innerHTML = S.partner ? `<span class="dot ${S.partner.online ? 'on' : ''}"></span>${esc(S.partner.name)} ${S.partner.online ? 'đang online' : 'offline · ' + ago(S.partner.lastSeen)}` : '<span class="dot"></span>Đang chờ bạn đồng hành… gửi mã ' + S.code;
    const b = S.bondNext, pct = clamp(((S.bond - b.from) / (b.to - b.from)) * 100);
    $('#bondChip').innerHTML = `💞 Gắn kết Lv.${S.bondLevel}<i style="width:${pct}%"></i>`;
    renderMine(); renderOther(); renderLog(); renderChat(); renderAge();
  }
  function renderAge() {
    if (!S) return; const ms = Date.now() - S.born, d = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5) % 24, m = Math.floor(ms / 6e4) % 60;
    $('#ageChip').textContent = '🎂 ' + (d ? d + ' ngày ' : '') + h + 'g ' + m + 'p tuổi';
  }

  function renderMine() {
    const r = S.you.role, R = ROLE[r], card = $('#mineCard');
    if (!card.dataset.role || card.dataset.role !== r) {
      card.dataset.role = r;
      card.innerHTML = `<h3>${R.icon} Vai của bạn: ${R.name}<small>chỉ bạn thấy số này</small></h3><div id="stats"></div><div class="actions" id="acts"></div>`;
      const acts = $('#acts');
      ACTS[r].forEach(([id, icon, label]) => {
        const b = document.createElement('button'); b.className = 'act'; b.dataset.id = id;
        b.innerHTML = `<em>${icon}</em><span>${label}</span><div class="cd"></div>`;
        b.onclick = () => doAct(id); acts.appendChild(b);
      });
    }
    const box = $('#stats');
    if (!box.children.length) R.stats.forEach(k => { const row = document.createElement('div'); row.className = 'stat'; row.innerHTML = `<span>${STATS[k][0]}</span><span>${STATS[k][1]}</span><div class="bar"><i></i></div><output></output>`; row.dataset.k = k; box.appendChild(row); });
    updateBars();
    $$('.act', card).forEach(b => {
      const id = b.dataset.id; b.dataset.ready = String(performance.now() + (S.cooldowns[id] || 0));
      if (id === 'sleep') b.querySelector('span').textContent = S.sleeping ? 'Đánh thức' : 'Ru ngủ', b.querySelector('em').textContent = S.sleeping ? '☀️' : '😴';
    });
    tickCooldowns();
  }
  function updateBars() {
    if (!S) return; const dt = (performance.now() - recvAt) / 60000;
    $$('#stats .stat').forEach(row => {
      const k = row.dataset.k, v = clamp(S.stats[k] + (S.rates ? S.rates[k] : 0) * dt * 1), bar = row.querySelector('.bar');
      row.querySelector('i').style.width = v + '%'; row.querySelector('output').textContent = Math.round(v);
      bar.className = 'bar ' + (v < 25 ? 'low' : v < 50 ? 'mid' : '');
    });
  }
  function tickCooldowns() {
    const t = performance.now();
    $$('#mineCard .act').forEach(b => {
      const left = Math.max(0, +b.dataset.ready - t);
      b.classList.toggle('wait', left > 0); b.querySelector('.cd').textContent = left > 0 ? (left > 59000 ? Math.ceil(left / 60000) + 'p' : Math.ceil(left / 1000) + 's') : '';
    });
  }
  setInterval(() => { if (S) { updateBars(); tickCooldowns(); renderAge(); } }, 1000);
  setInterval(() => { if (S) scene.dataset.phase = phase(); }, 60000);

  async function doAct(id) {
    const r = await api('action', { room: me.room, token: me.token, action: id });
    if (r.error) toast(r.error, 'bad');
  }
  function renderOther() {
    const card = $('#otherCard');
    if (!S.partner) { card.innerHTML = `<h3>💌 Chưa có bạn đồng hành</h3><p class="sub" style="margin:0">Gửi mã phòng <b>${S.code}</b> hoặc bấm 🔑 để chép link. Khi bạn ấy vào, hai người sẽ cùng chăm bé!</p>`; return; }
    const pr = S.partner.role, hints = S.hints.filter(h => h.role === pr);
    card.innerHTML = `<h3>${ROLE[pr].icon} Phần của ${esc(S.partner.name)}: ${ROLE[pr].name}<small>không thấy số</small></h3>
      <div class="hintbox">${hints.length ? hints.map(h => '👀 ' + esc(h.text)).join('<br>') : '👀 Bé có vẻ ổn ở phần này.'}</div>
      <div class="pokes">${POKES[pr].map((t, i) => `<button data-i="${i}">${esc(t)}</button>`).join('')}</div>`;
    $$('.pokes button', card).forEach(b => b.onclick = async () => { await api('poke', { room: me.room, token: me.token, text: POKES[pr][+b.dataset.i] }); toast('Đã nhắc ' + S.partner.name + ' 📣', 'good', 1800); b.disabled = true; setTimeout(() => b.disabled = false, 8000); });
  }
  function renderLog() {
    const l = $('#tabLog'); l.innerHTML = S.log.slice().reverse().map(e => `<div class="log-i ${e.system ? 'sys' : ''}"><span>${e.system ? '✨' : ROLE[e.role] ? ROLE[e.role].icon : '•'}</span><span>${esc(e.text)}</span><time>${ago(e.t)}</time></div>`).join('') || '<p class="sub">Chưa có gì.</p>';
  }
  function renderChat() {
    const c = $('#chatList'), stick = c.parentElement.scrollTop + c.parentElement.clientHeight >= c.parentElement.scrollHeight - 40;
    c.innerHTML = S.chat.map(m => `<div class="msg ${m.slot === me.slot ? 'me' : ''} ${m.poke ? 'poke' : ''}"><small>${esc(m.who)} · ${ago(m.t)}</small>${esc(m.text)}</div>`).join('') || '<p class="sub">Nhắn cho bạn đồng hành để phối hợp chăm bé nhé.</p>';
    if (stick) c.parentElement.scrollTop = c.parentElement.scrollHeight;
  }
  function setTab(t) {
    tab = t; $$('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === t));
    $('#tabLog').hidden = t !== 'log'; $('#tabChat').hidden = t !== 'chat';
    if (t === 'chat') { $('#unread').hidden = true; const f = $('#tabChat'); f.scrollTop = f.scrollHeight; }
  }
  $$('.tabs button').forEach(b => b.onclick = () => setTab(b.dataset.tab));
  $('#chatForm').addEventListener('submit', async e => { e.preventDefault(); const t = $('#chatIn').value.trim(); if (!t) return; $('#chatIn').value = ''; await api('chat', { room: me.room, token: me.token, text: t }); });
  async function renamePet() { const n = prompt('Đổi tên bé:', S.pet.name); if (n && n.trim()) await api('rename', { room: me.room, token: me.token, name: n.trim() }); }

  /* ----- hiệu ứng thị sai nhẹ (parallax) ----- */
  scene.addEventListener('pointermove', e => { const r = scene.getBoundingClientRect(); scene.style.setProperty('--px', ((e.clientX - r.left) / r.width - .5) * 2); scene.style.setProperty('--py', ((e.clientY - r.top) / r.height - .5) * 2); });
  scene.addEventListener('pointerleave', () => { scene.style.setProperty('--px', 0); scene.style.setProperty('--py', 0); });
  window.addEventListener('deviceorientation', e => { if (e.gamma == null) return; scene.style.setProperty('--px', Math.max(-1, Math.min(1, e.gamma / 25))); scene.style.setProperty('--py', Math.max(-1, Math.min(1, ((e.beta || 45) - 45) / 25))); });
  // bấm vào bé = vuốt nhẹ (hiệu ứng thôi, không tính điểm)
  $('#petSvg').addEventListener('click', () => { spawn(['💗']); });

  window.PD = { store, show, toast, petSvg, createRoom };

  /* ----- khởi động ----- */
  renderHome();
  const hash = location.hash.replace('#', '').toUpperCase();
  const saved = sess.get();
  if (saved && saved.room) enterGame(saved);
  else if (/^[A-Z0-9]{4,6}$/.test(hash)) { $('#joinCode').value = hash; if (nameIn.value) $('#btnJoin').click(); }
})();
