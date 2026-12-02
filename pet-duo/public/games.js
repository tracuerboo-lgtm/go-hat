/* 3 mini game kiếm xu: Hứng bánh quy · Lật hình ghép đôi · Bắt chuột nghịch ngợm */
(function (root) {
  'use strict';
  const P = root.PETS;
  const $ = (s, r) => (r || document).querySelector(s);
  let ov = null, raf = 0, timers = [];
  const rnd = (a, b) => a + Math.random() * (b - a);
  const later = (f, ms) => { const t = setTimeout(f, ms); timers.push(t); return t; };

  function shell(title, hint) {
    stop(); ov = document.createElement('div'); ov.className = 'game-overlay';
    ov.innerHTML = `<div class="game-card"><header><b>${title}</b><span class="gscore">Điểm: <i id="gScore">0</i></span><span class="gtime">⏱ <i id="gTime">30</i>s</span><button class="icon-btn" id="gQuit">✕</button></header><div class="gstage" id="gStage"></div><div class="ghint">${hint}</div></div>`;
    document.body.appendChild(ov); $('#gQuit', ov).onclick = () => finish(null); return $('#gStage', ov);
  }
  function stop() { cancelAnimationFrame(raf); timers.forEach(clearTimeout); timers = []; if (ov) { ov.remove(); ov = null; } }
  let doneCb = null;
  function finish(score) {
    cancelAnimationFrame(raf); timers.forEach(clearTimeout); timers = [];
    const cb = doneCb; doneCb = null;
    if (score == null || !ov) { stop(); return; }
    const card = ov.querySelector('.game-card');
    card.innerHTML = `<div class="gresult"><h2>Hết giờ!</h2><div class="big">${score}</div><p>điểm</p><button class="btn big" id="gOk">Nhận xu 🪙</button></div>`;
    $('#gOk', ov).onclick = () => { stop(); cb && cb(score); };
  }
  const setScore = (n) => { const e = $('#gScore', ov); if (e) e.textContent = n; };
  function countdown(sec, onEnd) { let t = sec; const e = $('#gTime', ov); const tick = () => { if (!ov) return; if (e) e.textContent = t; if (t <= 0) { onEnd(); return; } t--; later(tick, 1000); }; tick(); }
  const head = (pet, cls) => P.renderPet(pet, { view: 'head', anim: false }).replace(/^<svg class="pet[^"]*"/, `<svg class="pet static ${cls || 'ex-happy'}"`);

  /* ---- 1. Hứng bánh quy ---- */
  function catchGame(opt) {
    const st = shell('Hứng bánh quy', 'Kéo ngang để bé hứng bánh 🍪, tránh ớt 🌶️'); st.classList.add('g-catch');
    st.innerHTML = `<div class="catcher" id="cat">${head(opt.pet)}</div>`;
    const cat = $('#cat', st); let x = .5, score = 0, items = [], spawn = 0, last = performance.now(), over = false, elapsed = 0;
    const move = (e) => { const r = st.getBoundingClientRect(); x = Math.max(.08, Math.min(.92, ((e.touches ? e.touches[0].clientX : e.clientX) - r.left) / r.width)); };
    st.addEventListener('pointermove', move); st.addEventListener('pointerdown', move);
    countdown(30, () => { over = true; finish(Math.max(0, score)); });
    const loop = (now) => {
      if (!ov || over) return; const dt = Math.min(50, now - last); last = now; elapsed += dt; const W = st.clientWidth, Hh = st.clientHeight;
      cat.style.left = (x * 100) + '%'; spawn -= dt;
      if (spawn <= 0) { spawn = Math.max(380, 800 - elapsed / 60); const bad = Math.random() < .2, el = document.createElement('span'); el.className = 'fall'; el.textContent = bad ? '🌶️' : '🍪'; const fx = rnd(.08, .92); el.style.left = (fx * 100) + '%'; st.appendChild(el); items.push({ el, fx, y: -30, bad, v: rnd(.16, .26) + elapsed / 90000 }); }
      items = items.filter(it => {
        it.y += it.v * dt; it.el.style.transform = `translate(-50%, ${it.y}px) rotate(${it.y * 1.2}deg)`;
        if (it.y > Hh - 78 && it.y < Hh - 20 && Math.abs(it.fx - x) < .13) { score += it.bad ? -2 : 1; setScore(Math.max(0, score)); it.el.remove(); cat.classList.remove('hit'); void cat.offsetWidth; if (it.bad) cat.classList.add('hit'); return false; }
        if (it.y > Hh) { it.el.remove(); return false; } return true;
      });
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
  }

  /* ---- 2. Lật hình ghép đôi ---- */
  function memoryGame() {
    const st = shell('Lật hình ghép đôi', 'Tìm các đôi bé giống nhau. Càng nhanh, càng ít lật sai càng nhiều điểm.'); st.classList.add('g-memory');
    const pool = P.BREEDS.slice().sort(() => Math.random() - .5).slice(0, 6), cards = pool.concat(pool).map((b, i) => ({ b, i })).sort(() => Math.random() - .5);
    st.innerHTML = `<div class="mgrid">${cards.map((c, k) => `<button class="mcard" data-k="${k}"><span class="back">?</span><span class="face">${head(P.defaultConfig(c.b.id, Math.floor(Math.random() * c.b.coats.length)))}</span></button>`).join('')}</div>`;
    let open = [], matched = 0, mistakes = 0, t = 0, lock = false, done = false; const t0 = performance.now();
    const tm = setInterval(() => { if (!ov) clearInterval(tm); else { t = Math.round((performance.now() - t0) / 1000); const e = $('#gTime', ov); if (e) e.textContent = t; } }, 500); timers.push(tm);
    const end = () => { done = true; clearInterval(tm); const sec = (performance.now() - t0) / 1000; const sc = Math.max(10, Math.round(100 - sec * 1.1 - mistakes * 3)); setScore(sc); later(() => finish(sc), 500); };
    $('.mgrid', st).addEventListener('click', e => {
      const b = e.target.closest('.mcard'); if (!b || lock || done || b.classList.contains('on') || b.classList.contains('ok')) return;
      b.classList.add('on'); open.push(b);
      if (open.length === 2) { lock = true; const [a, c] = open; if (cards[+a.dataset.k].b.id === cards[+c.dataset.k].b.id) { a.classList.add('ok'); c.classList.add('ok'); matched++; open = []; lock = false; setScore(matched * 10); if (matched === 6) end(); } else { mistakes++; later(() => { a.classList.remove('on'); c.classList.remove('on'); open = []; lock = false; }, 650); } }
    });
  }

  /* ---- 3. Bắt chuột nghịch ngợm ---- */
  function whackGame(opt) {
    const st = shell('Bắt chuột nghịch ngợm', 'Chạm vào chuột 🐭 thật nhanh, đừng chạm vào bé mèo ngủ gật!'); st.classList.add('g-whack');
    st.innerHTML = `<div class="holes">${Array.from({ length: 9 }, (_, i) => `<button class="hole" data-i="${i}"><span class="mound"></span><span class="mouse"></span></button>`).join('')}</div>`;
    let score = 0, over = false; const holes = [...st.querySelectorAll('.hole')];
    countdown(30, () => { over = true; finish(score); });
    const pop = () => {
      if (over || !ov) return; const h = holes[Math.floor(Math.random() * 9)];
      if (!h.classList.contains('up')) { const nice = Math.random() < .18; h.dataset.t = nice ? 'cat' : 'mouse'; h.querySelector('.mouse').innerHTML = nice ? head(opt.pet, 'ex-sleep') : '🐭'; h.classList.add('up'); later(() => h.classList.remove('up'), rnd(700, 1100)); }
      later(pop, rnd(350, 650));
    };
    pop(); later(pop, 300);
    st.addEventListener('pointerdown', e => { const h = e.target.closest('.hole'); if (!h || !h.classList.contains('up') || over) return; h.classList.remove('up'); score += h.dataset.t === 'cat' ? -3 : 1; if (score < 0) score = 0; setScore(score); h.classList.add('hit'); setTimeout(() => h.classList.remove('hit'), 200); });
  }

  root.Games = { start(id, opt) { doneCb = opt.onDone; ({ catch: catchGame, memory: memoryGame, whack: whackGame })[id](opt); }, stop };
})(typeof window !== 'undefined' ? window : globalThis);
