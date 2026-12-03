/* 3 mini game kiếm xu: Hứng bánh quy · Lật hình ghép đôi · Bắt chuột nghịch ngợm */
(function (root) {
  'use strict';
  const P = root.PETS, C = root.CATALOG, IC = root.ICON;
  const $ = (s, r) => (r || document).querySelector(s);
  let ov = null, raf = 0, timers = [], over = false;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const later = (f, ms) => { const t = setTimeout(f, ms); timers.push(t); return t; };
  const headSvg = (cfg, cls) => P.renderPet(Object.assign({}, cfg, { growth: 1 }), { view: 'head', anim: false }).replace(/^<svg class="pet[^"]*"/, `<svg class="pet static ${cls || 'ex-happy'}"`);

  const META = {
    catch: { id: 'catch', icon: 'treat', name: 'Hứng bánh quy', how: 'Kéo ngang để bé hứng bánh quy. Tránh trái ớt cay nhé!', sec: 30, stars: [12, 22, 32] },
    memory: { id: 'memory', icon: 'game', name: 'Lật hình ghép đôi', how: 'Lật hai thẻ để tìm hai bé giống hệt nhau. Càng nhanh, càng ít lật sai thì điểm càng cao.', sec: 0, stars: [45, 65, 80] },
    whack: { id: 'whack', icon: 'play', name: 'Bắt chuột nghịch ngợm', how: 'Chạm vào chuột thật nhanh. Đừng đánh thức bé mèo đang ngủ nhé!', sec: 30, stars: [10, 18, 26] },
  };

  function stop() { if (root.PDMusic) root.PDMusic.duck(false); cancelAnimationFrame(raf); timers.forEach(clearTimeout); timers = []; over = true; if (ov) { ov.remove(); ov = null; } }

  /* khung chung: dải tiêu đề, bảng điểm/giờ, sân chơi, màn mở đầu */
  function shell(meta) {
    stop(); over = false; if (root.PDMusic) root.PDMusic.duck(true); ov = document.createElement('div'); ov.className = 'gx';
    ov.innerHTML = `<div class="gx-card" data-g="${meta.id}">
      <div class="gx-ribbon"><span>${meta.name}</span></div><button class="gx-x" id="gQuit" aria-label="Thoát">✕</button>
      <div class="gx-hud"><span class="gx-pill">${IC.svg('star')}<i id="gScore">0</i></span><span class="gx-pill">${IC.svg('clock')}<i id="gTime">${meta.sec || 0}</i>s</span></div>
      <div class="gx-stage" id="gStage"></div>
      <div class="gx-intro" id="gIntro"><div class="gx-bigicon">${IC.svg(meta.icon)}</div><h3>${meta.name}</h3><p>${meta.how}</p><button class="btn big" id="gGo">Chơi nào!</button></div></div>`;
    document.body.appendChild(ov); $('#gQuit', ov).onclick = () => stop();
    return { st: $('#gStage', ov), start: () => new Promise(res => { $('#gGo', ov).onclick = () => { $('#gIntro', ov).remove(); res(); }; }) };
  }
  const setScore = (n) => { const e = $('#gScore', ov); if (e) e.textContent = n; };
  function countdown(sec, onEnd) { let t = sec; const e = $('#gTime', ov); const tick = () => { if (!ov || over) return; if (e) e.textContent = t; if (t <= 0) { onEnd(); return; } t--; later(tick, 1000); }; tick(); }
  const pop = (st, x, y, txt, cls) => { const d = document.createElement('span'); d.className = 'gx-pop ' + (cls || ''); d.textContent = txt; d.style.cssText = `left:${x}px;top:${y}px`; st.appendChild(d); setTimeout(() => d.remove(), 800); };

  /* màn kết quả */
  function finish(meta, score, opt) {
    cancelAnimationFrame(raf); timers.forEach(clearTimeout); timers = []; over = true; if (!ov) return;
    const g = C.GAMES[meta.id], raw = Math.min(g.max, Math.round(score * g.rate)), gain = Math.max(0, Math.min(raw, opt.left == null ? raw : opt.left));
    const stars = meta.stars.filter(t => score >= t).length;
    const note = gain < raw ? 'Hôm nay bé đã nhận gần đủ xu mini game rồi, mai chơi tiếp nhé!' : ['Cố lên, lần sau sẽ nhiều hơn!', 'Khá lắm! Gần được 3 sao rồi.', 'Giỏi quá, bé tự hào về bạn!', 'Tuyệt đỉnh! Ba sao trọn vẹn!'][stars];
    const card = $('.gx-card', ov); card.classList.add('done');
    card.innerHTML = `<div class="gx-conf" id="gConf"></div><div class="gx-res"><div class="gx-ribbon big"><span>Hết giờ!</span></div>
      <div class="gx-stars">${[0, 1, 2].map(i => `<span class="${i < stars ? 'on' : ''}" style="--i:${i}">${IC.svg('star')}</span>`).join('')}</div>
      <div class="gx-score"><small>Điểm của bạn</small><b>${score}</b></div>
      <div class="gx-reward">${IC.svg('coin')}<span>+${gain} xu</span></div><p class="gx-note">${note}</p>
      <button class="btn" id="gOk">Nhận xu</button></div>`;
    if (stars >= 2) { const cf = $('#gConf', ov); for (let i = 0; i < 26; i++) { const p = document.createElement('i'); p.style.cssText = `left:${rnd(4, 96)}%;background:${['#ffd24d', '#f4607e', '#5fb3e8', '#6cc57a', '#8a6fd6'][i % 5]};animation-delay:${rnd(0, .8)}s;animation-duration:${rnd(1.6, 2.6)}s`; cf.appendChild(p); } }
    $('#gOk', ov).onclick = () => { stop(); opt.onDone && opt.onDone(score); };
  }

  /* ---- 1. Hứng bánh quy ---- */
  async function catchGame(opt) {
    const meta = META.catch, sh = shell(meta), st = sh.st; st.classList.add('g-catch');
    st.innerHTML = `<i class="cl c1"></i><i class="cl c2"></i><i class="cl c3"></i><div class="grass"></div><div class="catcher" id="cat"><div class="cface">${headSvg(opt.pet)}</div><svg class="basket" viewBox="0 0 90 40"><path d="M6 8 H84 L74 36 Q45 42 16 36Z" fill="#d9a56e" stroke="#4a2c2a" stroke-width="4" stroke-linejoin="round"/><path d="M14 18 H76 M18 27 H72" stroke="#a8704a" stroke-width="3" opacity=".7"/><rect x="2" y="4" width="86" height="9" rx="4.5" fill="#e8c28a" stroke="#4a2c2a" stroke-width="4"/></svg></div>`;
    await sh.start(); if (!ov) return;
    const cat = $('#cat', st); let x = .5, score = 0, items = [], spawn = 0, last = performance.now(), elapsed = 0;
    const move = (e) => { const r = st.getBoundingClientRect(); x = Math.max(.1, Math.min(.9, ((e.touches ? e.touches[0].clientX : e.clientX) - r.left) / r.width)); };
    st.addEventListener('pointermove', move); st.addEventListener('pointerdown', move);
    countdown(meta.sec, () => finish(meta, score, opt));
    const loop = (now) => {
      if (!ov || over) return; const dt = Math.min(50, now - last); last = now; elapsed += dt; const Hh = st.clientHeight, W = st.clientWidth;
      cat.style.left = (x * 100) + '%'; spawn -= dt;
      if (spawn <= 0) { spawn = Math.max(380, 780 - elapsed / 60); const bad = Math.random() < .2, el = document.createElement('span'); el.className = 'fall'; el.innerHTML = IC.svg(bad ? 'chili' : 'treat'); const fx = rnd(.1, .9); el.style.left = (fx * 100) + '%'; st.appendChild(el); items.push({ el, fx, y: -40, bad, v: rnd(.16, .26) + elapsed / 90000 }); }
      items = items.filter(it => {
        it.y += it.v * dt; it.el.style.transform = `translate(-50%, ${it.y}px) rotate(${it.y * 1.1}deg)`;
        if (it.y > Hh - 96 && it.y < Hh - 34 && Math.abs(it.fx - x) < .14) { score = Math.max(0, score + (it.bad ? -2 : 1)); setScore(score); pop(st, it.fx * W, Hh - 110, it.bad ? '-2' : '+1', it.bad ? 'bad' : ''); it.el.remove(); cat.classList.remove('hit', 'yum'); void cat.offsetWidth; cat.classList.add(it.bad ? 'hit' : 'yum'); return false; }
        if (it.y > Hh) { it.el.remove(); return false; } return true;
      });
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
  }

  /* ---- 2. Lật hình ghép đôi: hai thẻ phải là CÙNG MỘT bé (cùng giống + cùng màu lông) ---- */
  async function memoryGame(opt) {
    const meta = META.memory, sh = shell(meta), st = sh.st; st.classList.add('g-memory');
    const pool = P.BREEDS.slice().sort(() => Math.random() - .5).slice(0, 6).map((b, k) => ({ pair: k, cfg: P.defaultConfig(b.id, Math.floor(Math.random() * b.coats.length)), name: b.name }));
    const cards = pool.concat(pool).map(c => Object.assign({}, c)).sort(() => Math.random() - .5);
    st.innerHTML = `<div class="mgrid">${cards.map((c, k) => `<button class="mcard" data-k="${k}" aria-label="Thẻ ${k + 1}"><span class="back">${IC.svg('paw')}</span><span class="face">${headSvg(c.cfg)}</span></button>`).join('')}</div><div class="mstat"><span id="mMoves">0 lượt</span><span id="mPairs">0/6 đôi</span></div>`;
    await sh.start(); if (!ov) return;
    let open = [], matched = 0, mistakes = 0, moves = 0, lock = false, done = false; const t0 = performance.now();
    const clock = setInterval(() => { if (!ov) clearInterval(clock); else { const e = $('#gTime', ov); if (e) e.textContent = Math.round((performance.now() - t0) / 1000); } }, 400); timers.push(clock);
    const end = () => { done = true; clearInterval(clock); const sec = (performance.now() - t0) / 1000, sc = Math.max(10, Math.round(100 - sec * 1.1 - mistakes * 3)); setScore(sc); later(() => finish(meta, sc, opt), 700); };
    $('.mgrid', st).addEventListener('click', e => {
      const b = e.target.closest('.mcard'); if (!b || lock || done || b.classList.contains('on') || b.classList.contains('ok')) return;
      b.classList.add('on'); open.push(b);
      if (open.length === 2) {
        lock = true; moves++; $('#mMoves', st).textContent = moves + ' lượt'; const [a, c] = open;
        if (cards[+a.dataset.k].pair === cards[+c.dataset.k].pair) { later(() => { a.classList.add('ok'); c.classList.add('ok'); }, 250); matched++; open = []; later(() => { lock = false; }, 300); $('#mPairs', st).textContent = matched + '/6 đôi'; setScore(matched * 10); if (matched === 6) end(); }
        else { mistakes++; later(() => { a.classList.add('no'); c.classList.add('no'); }, 350); later(() => { a.classList.remove('on', 'no'); c.classList.remove('on', 'no'); open = []; lock = false; }, 1000); }
      }
    });
  }

  /* ---- 3. Bắt chuột nghịch ngợm ---- */
  const MOUSE = `<svg class="mouse-s" viewBox="0 0 80 70"><path d="M60 52 q16 4 14 -12" stroke="#4a2c2a" stroke-width="4" fill="none" stroke-linecap="round"/><ellipse cx="40" cy="44" rx="28" ry="22" fill="#c9c1cc" stroke="#4a2c2a" stroke-width="4"/><circle cx="20" cy="22" r="11" fill="#f4a6b8" stroke="#4a2c2a" stroke-width="4"/><circle cx="58" cy="22" r="11" fill="#f4a6b8" stroke="#4a2c2a" stroke-width="4"/><ellipse cx="40" cy="38" rx="22" ry="17" fill="#d8d1db"/><circle cx="31" cy="36" r="3.4" fill="#2b1a1a"/><circle cx="49" cy="36" r="3.4" fill="#2b1a1a"/><ellipse cx="40" cy="44" rx="4.6" ry="3.4" fill="#e8607a" stroke="#4a2c2a" stroke-width="2"/><path d="M34 50 q6 5 12 0" stroke="#2b1a1a" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M22 44 l-12 -3 M22 49 l-12 3 M58 44 l12 -3 M58 49 l12 3" stroke="#4a2c2a" stroke-width="2.4" stroke-linecap="round"/></svg>`;
  async function whackGame(opt) {
    const meta = META.whack, sh = shell(meta), st = sh.st; st.classList.add('g-whack');
    st.innerHTML = `<div class="holes">${Array.from({ length: 9 }, (_, i) => `<button class="hole" data-i="${i}" aria-label="Lỗ ${i + 1}"><span class="who"></span><span class="mound"></span></button>`).join('')}</div>`;
    await sh.start(); if (!ov) return;
    let score = 0; const holes = [...st.querySelectorAll('.hole')];
    countdown(meta.sec, () => finish(meta, score, opt));
    const popUp = () => {
      if (over || !ov) return; const h = holes[Math.floor(Math.random() * 9)];
      if (!h.classList.contains('up')) { const nice = Math.random() < .18; h.dataset.t = nice ? 'cat' : 'mouse'; h.querySelector('.who').innerHTML = nice ? `<div class="sleepy">${headSvg(opt.pet, 'ex-sleep fxs-zzz')}</div>` : MOUSE; h.classList.add('up'); later(() => h.classList.remove('up'), rnd(720, 1150)); }
      later(popUp, rnd(340, 620));
    };
    popUp(); later(popUp, 300);
    st.addEventListener('pointerdown', e => {
      const h = e.target.closest('.hole'); if (!h || !h.classList.contains('up') || over) return; h.classList.remove('up');
      const cat = h.dataset.t === 'cat'; score = Math.max(0, score + (cat ? -3 : 1)); setScore(score); const r = h.getBoundingClientRect(), sr = st.getBoundingClientRect(); pop(st, r.left - sr.left + r.width / 2, r.top - sr.top, cat ? '-3' : '+1', cat ? 'bad' : '');
      h.classList.add('hit'); setTimeout(() => h.classList.remove('hit'), 220);
    });
  }

  root.Games = { start(id, opt) { ({ catch: catchGame, memory: memoryGame, whack: whackGame })[id](opt); }, stop };
})(typeof window !== 'undefined' ? window : globalThis);
