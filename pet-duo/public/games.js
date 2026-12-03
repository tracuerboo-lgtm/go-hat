/* 3 mini game kiếm xu: Hứng bánh quy · Lật hình ghép đôi · Bắt chuột nghịch ngợm
   Có phông nền động + hiệu ứng ánh sáng + âm thanh (PDMusic.sfx). */
(function (root) {
  'use strict';
  const P = root.PETS, C = root.CATALOG, IC = root.ICON;
  const $ = (s, r) => (r || document).querySelector(s);
  let ov = null, raf = 0, timers = [], over = false;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const later = (f, ms) => { const t = setTimeout(f, ms); timers.push(t); return t; };
  const sfx = (n, a, b) => { if (root.PDMusic) root.PDMusic.sfx(n, a, b); };
  const headSvg = (cfg, cls) => P.renderPet(Object.assign({}, cfg, { growth: 1 }), { view: 'head', anim: false }).replace(/^<svg class="pet[^"]*"/, `<svg class="pet static ${cls || 'ex-happy'}"`);
  // đồ chơi sưu tầm: mỗi ván tối đa 1 món, xác suất p, chọn ngẫu nhiên trong các món chưa có
  let gotToy = null;
  const rollToy = (opt, p) => { gotToy = null; const L = opt.drops || []; return L.length && Math.random() < p ? L[Math.floor(Math.random() * L.length)] : null; };
  const toyIcon = (id) => (root.HOME && root.HOME.toySvg ? root.HOME.toySvg(id) : '');
  const toyName = (id) => (C.BY_ID[id] || {}).name || 'đồ chơi';
  const collect = (st, id, x, y) => { gotToy = id; sfx('win', 3); pop(st, x, y, 'Đồ chơi mới!', 'toy'); const f = document.createElement('div'); f.className = 'toyget'; f.innerHTML = toyIcon(id) + `<b>${toyName(id)}</b>`; st.appendChild(f); setTimeout(() => f.remove(), 1700); };
  const breedSize = (cfg) => (P.BREED_BY_ID[cfg.breed] || { size: 1 }).size;

  const META = {
    catch: { id: 'catch', icon: 'treat', name: 'Hứng bánh quy', how: 'Kéo ngang để bé hứng bánh quy. Tránh trái ớt cay nhé!', sec: 30, stars: [12, 22, 32] },
    memory: { id: 'memory', icon: 'game', name: 'Lật hình ghép đôi', how: 'Lật hai thẻ để tìm hai bé giống hệt nhau. Cặp nào đúng sẽ đổi màu. Càng nhanh, càng ít lật sai thì điểm càng cao.', sec: 0, stars: [45, 65, 80] },
    cook: { id: 'cook', icon: 'treat', name: 'Đầu bếp siêu cấp', how: 'Chọn nguyên liệu như khách gọi → bấm Xay → pate tự lên bếp, đợi chín rồi chạm nồi để lấy ra khay (đừng để cháy!). Chạm vào khách để phục vụ. Phục vụ nhanh và liên tiếp được tiền boa, giờ cao điểm xu nhân 1.5.', sec: 80, stars: [60, 110, 160] },
    squirrel: { id: 'squirrel', icon: 'play', name: 'Bắt sóc nghịch ngợm', how: 'Chạm vào sóc thật nhanh khi nó chui lên. Đừng đánh thức bé cún đang ngủ nhé!', sec: 30, stars: [10, 18, 26] },
    whack: { id: 'whack', icon: 'play', name: 'Bắt chuột nghịch ngợm', how: 'Chạm vào chuột thật nhanh khi nó chui lên. Đừng đánh thức bé mèo đang ngủ nhé!', sec: 30, stars: [10, 18, 26] },
  };

  function stop() { if (root.PDMusic) root.PDMusic.duck(false); cancelAnimationFrame(raf); timers.forEach(clearTimeout); timers = []; over = true; if (ov) { ov.remove(); ov = null; } document.body.classList.remove('modal-open'); }

  /* ánh sáng chung: tia nắng chéo, bụi sáng bay lên, quầng sáng + tối góc */
  const lights = (n) => `<div class="gfx"><i class="glow"></i><i class="shaft s1"></i><i class="shaft s2"></i><i class="shaft s3"></i>${Array.from({ length: n || 14 }, (_, i) => `<b style="--x:${rnd(4, 96).toFixed(0)}%;--d:${rnd(7, 15).toFixed(1)}s;--s:${rnd(3, 7).toFixed(1)}px;--w:${(-rnd(0, 12)).toFixed(1)}s"></b>`).join('')}<i class="vig"></i></div>`;

  function shell(meta, bg) {
    stop(); over = false; if (root.PDMusic) root.PDMusic.duck(true); document.body.classList.add('modal-open'); ov = document.createElement('div'); ov.className = 'gx';
    ov.innerHTML = `<div class="gx-card" data-g="${meta.id}">
      <div class="gx-ribbon"><span>${meta.name}</span></div><button class="gx-x" id="gQuit" aria-label="Thoát">✕</button>
      <div class="gx-hud"><span class="gx-pill">${IC.svg('star')}<i id="gScore">0</i></span><span class="gx-pill">${IC.svg('clock')}<i id="gTime">${meta.sec || 0}</i>s</span></div>
      <div class="gx-stage" id="gStage">${bg || ''}</div>
      <div class="gx-intro" id="gIntro"><div class="gx-bigicon">${IC.svg(meta.icon)}</div><h3>${meta.name}</h3><p>${meta.how}</p><button class="btn big" id="gGo">Chơi nào!</button></div></div>`;
    document.body.appendChild(ov); $('#gQuit', ov).onclick = () => stop();
    return { st: $('#gStage', ov), start: () => new Promise(res => { $('#gGo', ov).onclick = () => { sfx('go'); $('#gIntro', ov).remove(); res(); }; }) };
  }
  const setScore = (n) => { const e = $('#gScore', ov); if (e) { e.textContent = n; e.parentNode.classList.remove('bump'); void e.offsetWidth; e.parentNode.classList.add('bump'); } };
  function countdown(sec, onEnd) { let t = sec; const e = $('#gTime', ov); const tick = () => { if (!ov || over) return; if (e) e.textContent = t; if (t > 0 && t <= 3) { sfx('tick'); e && e.parentNode.classList.add('warn'); } if (t <= 0) { onEnd(); return; } t--; later(tick, 1000); }; tick(); }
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
      <div class="gx-reward">${IC.svg('coin')}<span>+${gain} xu</span></div>${gotToy ? `<div class="gx-toy"><span class="gx-toyi">${toyIcon(gotToy)}</span><span><small>Đồ chơi mới đã vào kho!</small><b>${toyName(gotToy)}</b></span></div>` : ''}<p class="gx-note">${note}</p>
      <button class="btn" id="gOk">Nhận xu</button></div>`;
    sfx('win', stars); for (let i = 0; i < Math.min(6, Math.ceil(gain / 6)); i++) later(() => sfx('coin'), 700 + i * 110);
    if (stars >= 2) { const cf = $('#gConf', ov); for (let i = 0; i < 26; i++) { const p = document.createElement('i'); p.style.cssText = `left:${rnd(4, 96)}%;background:${['#ffd24d', '#f4607e', '#5fb3e8', '#6cc57a', '#8a6fd6'][i % 5]};animation-delay:${rnd(0, .8)}s;animation-duration:${rnd(1.6, 2.6)}s`; cf.appendChild(p); } }
    $('#gOk', ov).onclick = () => { sfx('coin'); stop(); opt.onDone && opt.onDone(score, gotToy); };
  }

  /* ---------- phông nền ---------- */
  const SVG_BIRD = '<svg viewBox="0 0 40 20"><path d="M2 12 Q10 0 20 11 Q30 0 38 12" stroke="#4a2c2a" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const SVG_FLY = '<svg viewBox="0 0 40 34"><g class="wl"><path d="M20 17 Q4 0 4 14 Q4 26 20 19Z" fill="#ffb3c8" stroke="#4a2c2a" stroke-width="2.4" stroke-linejoin="round"/></g><g class="wr"><path d="M20 17 Q36 0 36 14 Q36 26 20 19Z" fill="#ffd24d" stroke="#4a2c2a" stroke-width="2.4" stroke-linejoin="round"/></g><path d="M20 12 V26" stroke="#4a2c2a" stroke-width="3" stroke-linecap="round"/></svg>';
  const tree = (c1, c2) => `<svg viewBox="0 0 60 80"><rect x="26" y="44" width="8" height="34" fill="#a56f4f" stroke="#4a2c2a" stroke-width="3"/><circle cx="30" cy="30" r="22" fill="${c1}" stroke="#4a2c2a" stroke-width="3.4"/><circle cx="18" cy="40" r="13" fill="${c2}" stroke="#4a2c2a" stroke-width="3"/><circle cx="43" cy="38" r="14" fill="${c2}" stroke="#4a2c2a" stroke-width="3"/></svg>`;
  const flower = (c) => `<svg viewBox="0 0 30 40"><path d="M15 38 V18" stroke="#4a2c2a" stroke-width="3" stroke-linecap="round"/><path d="M15 32 q-9 -2 -10 -10 q9 0 10 10Z" fill="#6cc57a" stroke="#4a2c2a" stroke-width="2"/>${[0, 72, 144, 216, 288].map(a => `<ellipse cx="15" cy="9" rx="5" ry="7" fill="${c}" stroke="#4a2c2a" stroke-width="2.2" transform="rotate(${a} 15 15)"/>`).join('')}<circle cx="15" cy="15" r="4.5" fill="#ffd24d" stroke="#4a2c2a" stroke-width="2.2"/></svg>`;
  const catchBg = () => `<div class="bg-sky"></div><div class="sunx"><i class="rays"></i><i class="disc"></i></div>
    <i class="cl c1"></i><i class="cl c2"></i><i class="cl c3"></i>
    <div class="hill h1"><svg viewBox="0 0 400 120" preserveAspectRatio="none"><path d="M0 120 V60 Q60 10 130 50 T260 40 T400 60 V120Z" fill="#9fdc8a" stroke="#4a2c2a" stroke-width="4"/></svg></div>
    <div class="hill h2"><svg viewBox="0 0 400 120" preserveAspectRatio="none"><path d="M0 120 V70 Q80 30 150 64 T300 58 T400 72 V120Z" fill="#7fcf7a" stroke="#4a2c2a" stroke-width="4"/></svg></div>
    <div class="tr t1">${tree('#5cc0a0', '#4bb08f')}</div><div class="tr t2">${tree('#8fd16a', '#6cb84e')}</div>
    <div class="bird b1">${SVG_BIRD}</div><div class="bird b2">${SVG_BIRD}</div><div class="fly f1">${SVG_FLY}</div>
    <div class="grass"><i class="tuft"></i><i class="tuft"></i><i class="tuft"></i><i class="tuft"></i><i class="tuft"></i><i class="tuft"></i></div>
    <div class="petals">${Array.from({ length: 8 }, (_, i) => `<i style="left:${rnd(0, 96).toFixed(0)}%;animation-delay:${(-rnd(0, 9)).toFixed(1)}s;animation-duration:${rnd(7, 12).toFixed(1)}s"></i>`).join('')}</div>${lights(14)}`;
const fenceSvg = () => { const O = '#5a6479', W = '#f7f9ff', S = '#d3dcf0'; let s = '<svg viewBox="0 0 405 64" preserveAspectRatio="none">';
  const post = x => `<path d="M${x} 62 V16 H${x + 16} V62Z" fill="${W}" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/><path d="M${x + 11} 62 V16 H${x + 16} V62Z" fill="${S}"/><path d="M${x - 2} 16 V11 L${x + 8} 1 L${x + 18} 11 V16Z" fill="${W}" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/><path d="M${x + 8} 1 L${x + 18} 11 V16 H${x + 8}Z" fill="${S}"/><path d="M${x + 4} 62 V20" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`;
  const posts = [4, 195, 385]; const px = [];
  for (let x = 24; x < 380; x += 17) if (!posts.some(p => x > p - 14 && x < p + 24)) px.push(x);
  px.forEach(x => { s += `<path d="M${x} 62 V25 L${x + 6.5} 17 L${x + 13} 25 V62Z" fill="${W}" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/><path d="M${x + 6.5} 62 V17 L${x + 13} 25 V62Z" fill="${S}"/><path d="M${x + 2.5} 60 V27" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>`; });
  [27, 46].forEach(y => { s += `<rect x="2" y="${y}" width="401" height="7.5" rx="2" fill="${W}" stroke="${O}" stroke-width="2.4"/><path d="M4 ${y + 5.2} H401" stroke="${S}" stroke-width="2.4"/>`; });
  posts.forEach(p => { s += post(p); });
  for (let k = 0; k < 10; k++) { const x = 30 + k * 40 + (k % 2) * 9; s += `<path d="M${x} 64 q-2 -9 4 -12 q2 7 -1 12Z M${x + 6} 64 q0 -11 7 -13 q1 8 -4 13Z" fill="#7fcf7a" stroke="#3f7a4a" stroke-width="1.6" stroke-linejoin="round"/>`; }
  return s + '</svg>'; };
  const whackBg = () => `<div class="bg-sky"></div><div class="sunx"><i class="rays"></i><i class="disc"></i></div><i class="cl c1"></i><i class="cl c2"></i>
    <div class="tr t1">${tree('#5cc0a0', '#4bb08f')}</div><div class="tr t2">${tree('#8fd16a', '#6cb84e')}</div><div class="tr t3">${tree('#5cc0a0', '#4bb08f')}</div><div class="fence">${fenceSvg()}</div>
    <div class="field"></div>
    <div class="fl fa">${flower('#f4a6b8')}</div><div class="fl fb">${flower('#ffd24d')}</div><div class="fl fc">${flower('#fff')}</div><div class="fl fd">${flower('#cdb8f0')}</div><div class="fl fe">${flower('#f4a6b8')}</div>
    <div class="fly f1">${SVG_FLY}</div><div class="fly f2">${SVG_FLY}</div><div class="bird b1">${SVG_BIRD}</div>${lights(12)}`;
  const memBg = () => `<div class="bg-warm"></div><div class="spot"></div>${Array.from({ length: 10 }, (_, i) => `<span class="pawf" style="left:${rnd(2, 92).toFixed(0)}%;animation-delay:${(-rnd(0, 14)).toFixed(1)}s;animation-duration:${rnd(11, 19).toFixed(1)}s;--sz:${rnd(18, 34).toFixed(0)}px">${IC.svg(i % 3 ? 'paw' : 'star')}</span>`).join('')}${lights(16)}`;

  /* ---- 1. Hứng bánh quy ---- */
  async function catchGame(opt) {
    const meta = META.catch, sh = shell(meta, catchBg()), st = sh.st; st.classList.add('g-catch');
    st.insertAdjacentHTML('beforeend', `<div class="catcher" id="cat"><div class="cface">${headSvg(opt.pet)}</div><svg class="basket" viewBox="0 0 90 40"><path d="M6 8 H84 L74 36 Q45 42 16 36Z" fill="#d9a56e" stroke="#4a2c2a" stroke-width="4" stroke-linejoin="round"/><path d="M14 18 H76 M18 27 H72" stroke="#a8704a" stroke-width="3" opacity=".7"/><rect x="2" y="4" width="86" height="9" rx="4.5" fill="#e8c28a" stroke="#4a2c2a" stroke-width="4"/></svg></div>`);
    await sh.start(); if (!ov) return;
    const cat = $('#cat', st); let x = .5, score = 0, combo = 0, items = [], spawn = 0, last = performance.now(), elapsed = 0; const toyId = rollToy(opt, .18), toyAt = rnd(5000, 21000); let toySent = false;
    const move = (e) => { const r = st.getBoundingClientRect(); x = Math.max(.1, Math.min(.9, ((e.touches ? e.touches[0].clientX : e.clientX) - r.left) / r.width)); };
    st.addEventListener('pointermove', move); st.addEventListener('pointerdown', move);
    countdown(meta.sec, () => finish(meta, score, opt));
    const loop = (now) => {
      if (!ov || over) return; const dt = Math.min(50, now - last); last = now; elapsed += dt; const Hh = st.clientHeight, W = st.clientWidth;
      cat.style.left = (x * 100) + '%'; spawn -= dt;
      if (toyId && !toySent && elapsed >= toyAt) { toySent = true; const el = document.createElement('span'); el.className = 'fall toyfall'; el.innerHTML = toyIcon(toyId); const fx = rnd(.2, .8); el.style.left = (fx * 100) + '%'; st.appendChild(el); items.push({ el, fx, y: -40, toy: true, v: .17 }); }
      if (spawn <= 0) { spawn = Math.max(380, 780 - elapsed / 60); const bad = Math.random() < .2, el = document.createElement('span'); el.className = 'fall'; el.innerHTML = IC.svg(bad ? 'chili' : 'treat'); const fx = rnd(.1, .9); el.style.left = (fx * 100) + '%'; st.appendChild(el); items.push({ el, fx, y: -40, bad, v: rnd(.16, .26) + elapsed / 90000 }); }
      items = items.filter(it => {
        it.y += it.v * dt; it.el.style.transform = `translate(-50%, ${it.y}px) rotate(${it.y * 1.1}deg)`;
        if (it.y > Hh - 96 && it.y < Hh - 34 && Math.abs(it.fx - x) < .14) {
          if (it.toy) { collect(st, toyId, it.fx * W, Hh - 120); it.el.remove(); cat.classList.add('yum'); return false; }
          if (it.bad) { combo = 0; sfx('ouch'); if (root.PDMusic) root.PDMusic.voice(opt.pet.form, 1, breedSize(opt.pet), 'ouch'); } else { combo++; sfx('yum', combo); }
          score = Math.max(0, score + (it.bad ? -2 : 1)); setScore(score); pop(st, it.fx * W, Hh - 110, it.bad ? '-2' : (combo >= 3 ? `+1 x${combo}` : '+1'), it.bad ? 'bad' : ''); it.el.remove(); cat.classList.remove('hit', 'yum'); void cat.offsetWidth; cat.classList.add(it.bad ? 'hit' : 'yum'); return false;
        }
        if (it.y > Hh) { if (!it.bad) combo = 0; it.el.remove(); return false; } return true;
      });
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
  }

  /* ---- 2. Lật hình ghép đôi: hai thẻ phải là CÙNG MỘT bé (cùng giống + cùng màu lông). Cặp đúng đổi sang màu riêng ---- */
  const PAIR_COL = ['#ffd24d', '#ff8fa8', '#6ec3ee', '#7fd68e', '#b79af0', '#ffa65c'];
  async function memoryGame(opt) {
    const meta = META.memory, sh = shell(meta, memBg()), st = sh.st; st.classList.add('g-memory');
    const pool = P.BREEDS.slice().sort(() => Math.random() - .5).slice(0, 6).map((b, k) => ({ pair: k, cfg: P.defaultConfig(b.id, Math.floor(Math.random() * b.coats.length)), name: b.name }));
    const cards = pool.concat(pool).map(c => Object.assign({}, c)).sort(() => Math.random() - .5);
    st.insertAdjacentHTML('beforeend', `<div class="mgrid">${cards.map((c, k) => `<button class="mcard" data-k="${k}" aria-label="Thẻ ${k + 1}"><span class="back">${IC.svg('paw')}<i class="shine"></i></span><span class="face">${headSvg(c.cfg)}</span></button>`).join('')}</div><div class="mstat"><span id="mMoves">0 lượt</span><span id="mPairs">0/6 đôi</span></div>`);
    await sh.start(); if (!ov) return;
    const toyId = rollToy(opt, .2), toyMatch = 1 + Math.floor(Math.random() * 6); let open = [], matched = 0, mistakes = 0, moves = 0, lock = false, done = false; const t0 = performance.now();
    const clock = setInterval(() => { if (!ov) clearInterval(clock); else { const e = $('#gTime', ov); if (e) e.textContent = Math.round((performance.now() - t0) / 1000); } }, 400); timers.push(clock);
    const end = () => { done = true; clearInterval(clock); const sec = (performance.now() - t0) / 1000, sc = Math.max(10, Math.round(100 - sec * 1.1 - mistakes * 3)); setScore(sc); later(() => finish(meta, sc, opt), 900); };
    $('.mgrid', st).addEventListener('click', e => {
      const b = e.target.closest('.mcard'); if (!b || lock || done || b.classList.contains('on') || b.classList.contains('ok')) return;
      b.classList.add('on'); sfx('flip'); open.push(b);
      if (open.length === 2) {
        lock = true; moves++; $('#mMoves', st).textContent = moves + ' lượt'; const [a, c] = open;
        if (cards[+a.dataset.k].pair === cards[+c.dataset.k].pair) {
          const col = PAIR_COL[matched % PAIR_COL.length]; later(() => { [a, c].forEach(el => { el.style.setProperty('--pc', col); el.classList.add('ok'); const sp = document.createElement('i'); sp.className = 'burst'; el.appendChild(sp); setTimeout(() => sp.remove(), 700); }); sfx('match', matched); }, 280);
          matched++; if (toyId && matched === toyMatch) { const rr = a.getBoundingClientRect(), sr = st.getBoundingClientRect(); later(() => collect(st, toyId, rr.left - sr.left + rr.width, rr.top - sr.top), 420); } open = []; later(() => { lock = false; }, 320); $('#mPairs', st).textContent = matched + '/6 đôi'; setScore(matched * 10); if (matched === 6) end();
        } else { mistakes++; later(() => { a.classList.add('no'); c.classList.add('no'); sfx('wrong'); }, 380); later(() => { a.classList.remove('on', 'no'); c.classList.remove('on', 'no'); open = []; lock = false; sfx('flip'); }, 1050); }
      }
    });
  }


  /* ---- 4. Bếp pate cho mèo (kiểu Cooking Fever): đủ nguyên liệu → xay → phục vụ khách trước khi hết kiên nhẫn ---- */
  const ING_CAT = {
    fish: { name: 'Cá', col: '#6ec3ee', svg: '<svg viewBox="0 0 48 36"><path d="M5 18 Q16 4 31 10 Q40 14 42 18 Q40 22 31 26 Q16 32 5 18Z" fill="#6ec3ee" stroke="#4a2c2a" stroke-width="3" stroke-linejoin="round"/><path d="M37 18 L47 8 V28Z" fill="#4aa3d8" stroke="#4a2c2a" stroke-width="3" stroke-linejoin="round"/><circle cx="14" cy="15" r="2.4" fill="#4a2c2a"/><path d="M22 10 Q26 18 22 26" stroke="#fff" stroke-width="2.4" fill="none" opacity=".7"/></svg>' },
    chicken: { name: 'Gà', col: '#f4b860', svg: '<svg viewBox="0 0 48 44"><path d="M10 14 Q8 4 20 5 Q34 6 36 18 Q38 28 28 32 L22 34 Q10 30 10 14Z" fill="#f4b860" stroke="#4a2c2a" stroke-width="3" stroke-linejoin="round"/><path d="M26 32 L34 40" stroke="#4a2c2a" stroke-width="9" stroke-linecap="round"/><path d="M26 32 L34 40" stroke="#fff6e0" stroke-width="4.5" stroke-linecap="round"/><path d="M16 12 Q22 8 28 12" stroke="#fff" stroke-width="2.6" fill="none" opacity=".7" stroke-linecap="round"/></svg>' },
    carrot: { name: 'Cà rốt', col: '#f28c3c', svg: '<svg viewBox="0 0 48 48"><path d="M10 12 L38 20 Q41 24 37 28 L15 42 Q7 40 7 30Z" fill="#f28c3c" stroke="#4a2c2a" stroke-width="3" stroke-linejoin="round"/><path d="M8 10 Q3 3 11 3 Q13 8 11 12Z M13 11 Q11 3 19 4 Q19 10 15 13Z" fill="#7fcf7a" stroke="#4a2c2a" stroke-width="2.6" stroke-linejoin="round"/><path d="M18 20 l6 2 M16 30 l8 -2 M26 32 l5 -3" stroke="#c0601c" stroke-width="2.2" stroke-linecap="round"/></svg>' },
    egg: { name: 'Trứng', col: '#ffe9a0', svg: '<svg viewBox="0 0 40 46"><path d="M20 4 Q34 6 34 28 Q34 42 20 42 Q6 42 6 28 Q6 6 20 4Z" fill="#fff6e0" stroke="#4a2c2a" stroke-width="3" stroke-linejoin="round"/><circle cx="20" cy="29" r="9" fill="#ffd24d" stroke="#4a2c2a" stroke-width="2.6"/><path d="M13 14 Q15 9 20 8" stroke="#fff" stroke-width="2.6" fill="none" opacity=".8" stroke-linecap="round"/></svg>' },
  };
  const ING_DOG = {
    meat: { name: 'Thịt bò', col: '#d9605a', svg: '<svg viewBox="0 0 48 44"><path d="M7 22 Q5 8 20 6 Q38 5 42 20 Q45 36 28 38 Q9 40 7 22Z" fill="#d9605a" stroke="#4a2c2a" stroke-width="3" stroke-linejoin="round"/><circle cx="25" cy="22" r="7" fill="#f6c6c0" stroke="#4a2c2a" stroke-width="2.6"/><path d="M13 14 Q16 10 21 9" stroke="#fff" stroke-width="2.6" fill="none" opacity=".8" stroke-linecap="round"/></svg>' },
    chicken: ING_CAT.chicken, carrot: ING_CAT.carrot,
    rice: { name: 'Cơm', col: '#fff3d6', svg: '<svg viewBox="0 0 48 44"><path d="M5 30 Q5 10 24 8 Q43 10 43 30 Q43 40 24 40 Q5 40 5 30Z" fill="#fff6e0" stroke="#4a2c2a" stroke-width="3" stroke-linejoin="round"/><g fill="#e8d9b8"><ellipse cx="17" cy="22" rx="3.2" ry="1.8" transform="rotate(-20 17 22)"/><ellipse cx="27" cy="19" rx="3.2" ry="1.8" transform="rotate(15 27 19)"/><ellipse cx="33" cy="28" rx="3.2" ry="1.8" transform="rotate(-10 33 28)"/><ellipse cx="21" cy="31" rx="3.2" ry="1.8" transform="rotate(20 21 31)"/></g></svg>' },
  };
  let ING = ING_CAT, ING_IDS = Object.keys(ING), DOGM = false;

  const mixCol = (arr) => { const c = arr.map(i => ING[i].col.slice(1)).map(h => [0, 2, 4].map(k => parseInt(h.substr(k, 2), 16))); const m = [0, 1, 2].map(k => Math.round(c.reduce((s, x) => s + x[k], 0) / c.length)); return `rgb(${m[0]},${m[1]},${m[2]})`; };
  const bowlDogSvg = (arr) => `<svg viewBox="0 0 64 70" class="can"><ellipse cx="32" cy="62" rx="24" ry="6" fill="rgba(74,44,42,.25)"/><path d="M6 34 H58 Q56 60 32 60 Q8 60 6 34Z" fill="#ef7f4f" stroke="#4a2c2a" stroke-width="3.5" stroke-linejoin="round"/><path d="M14 42 Q16 52 26 55" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".6"/><ellipse cx="32" cy="34" rx="26" ry="8" fill="#f6b08a" stroke="#4a2c2a" stroke-width="3.5"/><path d="M11 33 Q14 12 32 12 Q50 12 53 33 Q32 42 11 33Z" fill="${mixCol(arr)}" stroke="#4a2c2a" stroke-width="3.2" stroke-linejoin="round"/><path d="M20 22 Q24 16 31 15" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".6"/><circle cx="26" cy="28" r="2.2" fill="#8a5a2c"/><circle cx="39" cy="26" r="2.2" fill="#8a5a2c"/></svg>`;
  const canSvg = (arr) => DOGM ? bowlDogSvg(arr) : `<svg viewBox="0 0 64 70" class="can"><ellipse cx="32" cy="62" rx="22" ry="6" fill="rgba(74,44,42,.25)"/><path d="M12 18 V56 Q12 64 32 64 Q52 64 52 56 V18Z" fill="#e8ecf2" stroke="#4a2c2a" stroke-width="3.5" stroke-linejoin="round"/><ellipse cx="32" cy="18" rx="20" ry="7" fill="${mixCol(arr)}" stroke="#4a2c2a" stroke-width="3.5"/><path d="M12 32 H52 V48 H12Z" fill="${mixCol(arr)}" opacity=".85" stroke="#4a2c2a" stroke-width="2.4"/><path d="M18 24 V54" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/><circle cx="32" cy="40" r="5" fill="#fff6e0" stroke="#4a2c2a" stroke-width="2"/><path d="M29 40 q3 -4 6 0 q-3 4 -6 0Z" fill="#4a2c2a"/></svg>`;
  const cookBg = () => `<div class="bg-kitchen"></div><div class="kt-tiles"></div><div class="kt-win"><i></i></div><div class="kt-counter"></div>${lights(12)}`;

  async function cookGame(opt) {
    const dog = opt.pet.form === 'dog'; DOGM = dog; ING = dog ? ING_DOG : ING_CAT; ING_IDS = Object.keys(ING); const vf = dog ? 'dog' : 'cat';
    const meta = Object.assign({}, META.cook, dog ? { how: 'Chọn nguyên liệu như khách gọi → bấm Nấu → món ăn tự lên bếp, đợi chín rồi chạm nồi để lấy ra khay (đừng để cháy!). Chạm vào khách chó để phục vụ. Phục vụ nhanh và liên tiếp được tiền boa, giờ cao điểm xu nhân 1.5.' } : {}), sh = shell(meta, cookBg()), st = sh.st; st.classList.add('g-cook');
    const COOK = 3200, BURN = 5200, RUSH_AT = 45000, kitchen = [];
    st.insertAdjacentHTML('beforeend', `<div class="ck">
      <div class="ck-goal"><i class="gf" id="ckGF"></i>${meta.stars.map((v, i) => `<b style="left:${v / meta.stars[2] * 100}%">★</b>`).join('')}</div>
      <div class="ck-rush" id="ckR">🔥 Giờ cao điểm! Xu nhân 1.5</div>
      <div class="ck-cust" id="ckC">${[0, 1, 2].map(i => `<div class="ck-slot" data-i="${i}"></div>`).join('')}</div>
      <div class="ck-tray" id="ckTray"><small>Khay</small><div class="tslots" id="ckTS"></div><span class="combo" id="ckCombo"></span></div>
      <div class="ck-work">
        <div class="ck-blender" id="ckB"><div class="jar" id="ckJar"><div class="bowl" id="ckBowl"></div></div><div class="base"><button class="btn mini" id="ckGo">${dog ? 'Nấu!' : 'Xay!'}</button><span class="wait" id="ckWait"></span></div></div>
        <div class="ck-pots">${[0, 1].map(i => `<button class="pot" data-p="${i}"><span class="ring"></span><svg viewBox="0 0 64 56"><path d="M8 24 H56 V40 Q56 52 32 52 Q8 52 8 40Z" fill="#8f98a6" stroke="#4a2c2a" stroke-width="3.4" stroke-linejoin="round"/><rect x="4" y="19" width="56" height="8" rx="4" fill="#b8c0cc" stroke="#4a2c2a" stroke-width="3.2"/><path d="M14 30 V40" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".5"/></svg><i class="flame"></i><span class="pc"></span></button>`).join('')}</div>
        <button class="ck-trash" id="ckT" aria-label="Đổ bỏ"><svg viewBox="0 0 40 44"><path d="M8 12 H32 L30 40 H10Z" fill="#cfd6e0" stroke="#4a2c2a" stroke-width="3" stroke-linejoin="round"/><rect x="5" y="7" width="30" height="6" rx="3" fill="#aab4c4" stroke="#4a2c2a" stroke-width="3"/><path d="M16 16 V36 M24 16 V36" stroke="#4a2c2a" stroke-width="2.4" stroke-linecap="round" opacity=".5"/></svg></button>
      </div>
      <div class="ck-shelf" id="ckS">${ING_IDS.map(k => `<button class="ing" data-k="${k}">${ING[k].svg}<span>${ING[k].name}</span></button>`).join('')}</div></div>`);
    await sh.start(); if (!ov) return;
    const slotsEl = [...st.querySelectorAll('.ck-slot')], bowlEl = $('#ckBowl', st), jarEl = $('#ckJar', st), tsEl = $('#ckTS', st), goalEl = $('#ckGF', st), rushEl = $('#ckR', st), comboEl = $('#ckCombo', st), waitEl = $('#ckWait', st), blendEl = $('#ckB', st);
    const potEls = [...st.querySelectorAll('.pot')];
    const cats = (P.BREEDS.filter(b => b.form === vf).length ? P.BREEDS.filter(b => b.form === vf) : P.BREEDS);
    const toyId = rollToy(opt, .2), toyAt = 2 + Math.floor(Math.random() * 4);
    let bowl = [], blending = false, mixed = null, score = 0, streak = 0, done = 0, spawned = 0, vipDone = false, spawnT = 0, last = performance.now(), elapsed = 0, rush = false;
    const pots = [{ s: 'idle', t: 0, mix: null }, { s: 'idle', t: 0, mix: null }], tray = [], cust = [null, null, null]; const lockS = [false, false, false];
    const key = (a) => a.slice().sort().join('+');
    const shake = (el) => { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); };
    const addScore = (n) => { score = Math.max(0, score + n); setScore(score); goalEl.style.width = Math.min(100, score / meta.stars[2] * 100) + '%'; };
    const say = (txt, cls, el) => { const sr = st.getBoundingClientRect(), r = el.getBoundingClientRect(); pop(st, r.left - sr.left + r.width / 2, r.top - sr.top + 4, txt, cls); };
    const drawBowl = () => { bowlEl.innerHTML = bowl.map((k, i) => `<button class="bi" data-i="${i}">${ING[k].svg}</button>`).join('') + Array.from({ length: 3 - bowl.length }, () => '<i class="empty"></i>').join(''); };
    const drawTray = () => { tsEl.innerHTML = Array.from({ length: 3 }, (_, i) => tray[i] ? `<button class="tc" data-i="${i}">${canSvg(tray[i])}</button>` : '<i class="empty2"></i>').join(''); };
    const drawCombo = () => { comboEl.textContent = streak >= 2 ? `Liên tiếp x${streak}` : ''; comboEl.classList.toggle('on', streak >= 2); };
    const drawWait = () => { waitEl.innerHTML = mixed ? `<i>${canSvg(mixed)}</i>` : ''; };
    drawBowl(); drawTray(); drawCombo();
    const dishPts = (d) => (d.length >= 3 ? 14 : 10);
    const mult = (n) => Math.round(n * (rush ? 1.5 : 1));
    const dishHtml = (d, small) => `<span class="dish ${small ? 'sm' : ''}">${d.map(k => `<i>${ING[k].svg}</i>`).join('')}<u>✔</u></span>`;
    const spawn = () => {
      const free = cust.findIndex((c, i) => !c && !lockS[i]); if (free < 0) return;
      const nd = elapsed > 18000 && Math.random() < .38 ? 2 : 1, dishes = [];
      for (let i = 0; i < nd; i++) { const n = elapsed > 10000 && Math.random() < .36 ? 3 : 2; dishes.push({ need: ING_IDS.slice().sort(() => Math.random() - .5).slice(0, n), ok: false }); }
      if (nd === 2 && key(dishes[0].need) === key(dishes[1].need)) dishes[1].need = dishes[1].need.slice().reverse();
      const b = cats[Math.floor(Math.random() * cats.length)], cfg = P.defaultConfig(b.id, Math.floor(Math.random() * b.coats.length));
      spawned++; const vip = !!toyId && !vipDone && spawned >= toyAt; if (vip) vipDone = true;
      const max = (17000 + dishes.reduce((s, d) => s + (d.need.length === 3 ? 10000 : 7000), 0)) * (rush ? .85 : 1), el = slotsEl[free];
      el.innerHTML = `<div class="cm ${vip ? 'vip' : ''}">${headSvg(cfg, 'ex-happy')}${vip ? '<i class="gift">' + toyIcon(toyId) + '</i>' : ''}</div><div class="ord">${dishes.map(d => dishHtml(d.need, nd > 1)).join('')}</div><div class="pt"><i></i></div>`;
      el.classList.remove('out', 'bad', 'good', 'nope'); el.classList.add('in'); cust[free] = { el, dishes, max, t: max, vip, mood: 0 }; sfx('pop'); if (root.PDMusic) root.PDMusic.voice(vf, 1, 1, 'call');
    };
    const leave = (i, cls) => { const c = cust[i]; if (!c) return; cust[i] = null; lockS[i] = true; c.el.classList.add(cls, 'out'); later(() => { lockS[i] = false; if (cust[i]) return; c.el.innerHTML = ''; c.el.classList.remove('in', 'out', 'bad', 'good', 'nope'); }, 560); };   // ô khách chỉ được dùng lại sau khi dọn xong (trước đây khách mới bị xóa hình nhưng vẫn bấm được)
    const mood = (c, cls) => { const hs = c.el.querySelector('.pet'); hs && hs.setAttribute('class', 'pet static ' + cls); };
    $('#ckS', st).addEventListener('click', e => {
      const b = e.target.closest('.ing'); if (!b || over || blending) return; if (bowl.length >= 3) { sfx('wrong'); shake(jarEl); return; }
      bowl.push(b.dataset.k); drawBowl(); sfx('pop'); b.classList.remove('tap'); void b.offsetWidth; b.classList.add('tap');
    });
    bowlEl.addEventListener('click', e => { const b = e.target.closest('.bi'); if (!b || blending || over) return; bowl.splice(+b.dataset.i, 1); drawBowl(); sfx('flip'); });
    $('#ckT', st).onclick = () => { if (blending || over) return; if (bowl.length) bowl = []; else if (mixed) mixed = null; else return; drawBowl(); drawWait(); sfx('wrong'); };
    $('#ckGo', st).onclick = () => {
      if (over || blending) return; if (bowl.length < 2) { sfx('wrong'); shake(jarEl); return; }
      if (mixed) { sfx('wrong'); shake(blendEl); return; }
      blending = true; blendEl.classList.add('mix'); sfx('rumble'); later(() => sfx('rumble'), 420);
      later(() => { blending = false; blendEl.classList.remove('mix'); mixed = bowl.slice(); bowl = []; drawBowl(); drawWait(); sfx('boing'); }, 900);
    };
    st.querySelector('.ck-pots').addEventListener('click', e => {
      const pe = e.target.closest('.pot'); if (!pe || over) return; const p = pots[+pe.dataset.p];
      if (p.s === 'done') { if (tray.length >= 3) { sfx('wrong'); shake(tsEl); return; } tray.push(p.mix); p.s = 'idle'; p.mix = null; drawTray(); sfx('pop'); }
      else if (p.s === 'burnt') { p.s = 'idle'; p.mix = null; sfx('wrong'); }
      else if (p.s === 'idle' && mixed) { p.s = 'cook'; p.t = 0; p.mix = mixed; mixed = null; drawWait(); sfx('pop'); }
    });
    tsEl.addEventListener('click', e => { const b = e.target.closest('.tc'); if (!b || over) return; tray.splice(+b.dataset.i, 1); drawTray(); sfx('wrong'); });
    $('#ckC', st).addEventListener('click', e => {
      const sl = e.target.closest('.ck-slot'); if (!sl || over) return; const i = +sl.dataset.i, c = cust[i]; if (!c) return;
      let hit = -1, di = -1;
      c.dishes.some((d, k) => { if (d.ok) return false; const j = tray.findIndex(t => key(t) === key(d.need)); if (j >= 0) { hit = j; di = k; return true; } return false; });
      if (hit < 0) { sfx('wrong'); c.el.classList.remove('nope'); void c.el.offsetWidth; c.el.classList.add('nope'); if (root.PDMusic) root.PDMusic.voice(vf, 1, 1, 'ouch'); say(tray.length ? 'Sai món!' : (dog ? 'Chưa có món' : 'Chưa có pate'), 'bad', c.el); return; }
      const d = c.dishes[di]; tray.splice(hit, 1); d.ok = true; drawTray(); const pts = mult(dishPts(d.need)); addScore(pts); sfx('yum', 2); say(`+${pts}`, '', c.el);
      c.el.querySelectorAll('.dish')[di].classList.add('ok');
      if (c.dishes.every(x => x.ok)) {
        streak++; done++; const tip = mult(Math.round(6 * c.t / c.max) + Math.min(streak - 1, 5) * 2); if (tip > 0) later(() => { addScore(tip); say(`Boa +${tip}`, 'toy', c.el); sfx('coin'); }, 260);
        mood(c, 'ex-love'); if (root.PDMusic) root.PDMusic.voice(vf, 1, 1, 'touch'); drawCombo(); sfx('win', 1);
        if (c.vip && toyId && !gotToy) { const sr = st.getBoundingClientRect(), r = c.el.getBoundingClientRect(); collect(st, toyId, r.left - sr.left + r.width / 2, r.top - sr.top + r.height); }
        leave(i, 'good');
      }
    });
    countdown(meta.sec, () => finish(meta, score, opt));
    const loop = (now) => {
      if (!ov || over) return; const dt = Math.min(60, now - last); last = now; elapsed += dt; spawnT -= dt;
      if (!rush && elapsed >= RUSH_AT) { rush = true; rushEl.classList.add('on'); sfx('go'); later(() => rushEl.classList.remove('on'), 2600); st.classList.add('rush'); }
      if (spawnT <= 0 && cust.some(c => !c)) { spawn(); spawnT = Math.max(2800, rnd(5200, 7600) - elapsed / 28) * (rush ? .72 : 1); }
      pots.forEach((p, i) => {
        const el = potEls[i];
        if (p.s === 'idle' && mixed) { p.s = 'cook'; p.t = 0; p.mix = mixed; mixed = null; drawWait(); sfx('pop'); }
        if (p.s === 'cook') { p.t += dt; if (p.t >= COOK) { p.s = 'done'; p.t = 0; sfx('go'); el.querySelector('.pc').innerHTML = canSvg(p.mix); } }
        else if (p.s === 'done') { p.t += dt; if (p.t >= BURN) { p.s = 'burnt'; sfx('wrong'); say('Cháy rồi!', 'bad', el); } }
        el.className = 'pot ' + p.s; el.style.setProperty('--p', p.s === 'cook' ? (p.t / COOK * 360) + 'deg' : p.s === 'done' ? (360 - p.t / BURN * 360) + 'deg' : '0deg');
        if (p.s === 'burnt') el.querySelector('.pc').innerHTML = '<b class="char">💨</b>'; else if (p.s !== 'done') el.querySelector('.pc').innerHTML = '';
      });
      cust.forEach((c, i) => {
        if (!c) return; c.t -= dt; const f = Math.max(0, c.t / c.max), bar = c.el.querySelector('.pt i'); if (bar) { bar.style.width = (f * 100) + '%'; bar.className = f < .25 ? 'low' : f < .55 ? 'mid' : ''; }
        const m = f < .25 ? 2 : f < .55 ? 1 : 0; if (m !== c.mood) { c.mood = m; mood(c, m === 2 ? 'ex-sad' : m === 1 ? 'ex-normal' : 'ex-happy'); }
        if (c.t <= 0) { streak = 0; drawCombo(); addScore(-3); sfx('wrong'); say('-3', 'bad', c.el); mood(c, 'ex-sad'); leave(i, 'bad'); }
      });
      raf = requestAnimationFrame(loop);
    };
    spawn(); later(() => { spawn(); }, 1800); spawnT = 6500; raf = requestAnimationFrame(loop); drawWait();
  }

  /* ---- 3. Bắt chuột: chuột chui LÊN TỪ TRONG lỗ (bị mép lỗ phía trước che phần thân dưới) ---- */
  const SQUIRREL = `<svg class="mouse-s" viewBox="0 0 80 78"><g class="tail"><path d="M58 64 C84 62 82 30 66 28 C74 40 62 48 56 52Z" fill="#d9822b" stroke="#4a2c2a" stroke-width="4" stroke-linejoin="round"/><path d="M68 36 C72 42 66 48 62 52" stroke="#f4b860" stroke-width="3" fill="none" stroke-linecap="round"/></g><ellipse cx="38" cy="54" rx="26" ry="22" fill="#d9822b" stroke="#4a2c2a" stroke-width="4"/><g class="ear"><path d="M17 30 L13 12 L28 22Z" fill="#d9822b" stroke="#4a2c2a" stroke-width="4" stroke-linejoin="round"/><path d="M50 22 L65 12 L60 30Z" fill="#d9822b" stroke="#4a2c2a" stroke-width="4" stroke-linejoin="round"/></g><ellipse cx="38" cy="52" rx="20" ry="15" fill="#fbe3b8"/><g class="eyes"><circle cx="29" cy="46" r="3.8" fill="#2b1a1a"/><circle cx="47" cy="46" r="3.8" fill="#2b1a1a"/><circle cx="28" cy="44.6" r="1.3" fill="#fff"/><circle cx="46" cy="44.6" r="1.3" fill="#fff"/></g><ellipse cx="38" cy="53" rx="4" ry="3" fill="#4a2c2a"/><path d="M33 59 q5 5 10 0" stroke="#2b1a1a" stroke-width="2.6" fill="none" stroke-linecap="round"/><rect x="34" y="60" width="4" height="6" rx="1.5" fill="#fff" stroke="#4a2c2a" stroke-width="1.8"/><rect x="38.5" y="60" width="4" height="6" rx="1.5" fill="#fff" stroke="#4a2c2a" stroke-width="1.8"/></svg>`;
  const MOUSE = `<svg class="mouse-s" viewBox="0 0 80 78"><g class="tail"><path d="M60 62 q18 4 14 -14" stroke="#4a2c2a" stroke-width="4" fill="none" stroke-linecap="round"/></g><ellipse cx="40" cy="52" rx="28" ry="24" fill="#c9c1cc" stroke="#4a2c2a" stroke-width="4"/><g class="ear"><circle cx="20" cy="26" r="11" fill="#f4a6b8" stroke="#4a2c2a" stroke-width="4"/><circle cx="58" cy="26" r="11" fill="#f4a6b8" stroke="#4a2c2a" stroke-width="4"/></g><ellipse cx="40" cy="46" rx="22" ry="17" fill="#d8d1db"/><g class="eyes"><circle cx="31" cy="44" r="3.6" fill="#2b1a1a"/><circle cx="49" cy="44" r="3.6" fill="#2b1a1a"/><circle cx="30" cy="42.6" r="1.2" fill="#fff"/><circle cx="48" cy="42.6" r="1.2" fill="#fff"/></g><ellipse cx="40" cy="52" rx="4.6" ry="3.4" fill="#e8607a" stroke="#4a2c2a" stroke-width="2"/><path d="M34 58 q6 5 12 0" stroke="#2b1a1a" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M22 52 l-12 -3 M22 57 l-12 3 M58 52 l12 -3 M58 57 l12 3" stroke="#4a2c2a" stroke-width="2.4" stroke-linecap="round"/></svg>`;
  const STARS = '<span class="dz"><i></i><i></i><i></i></span>';
  const HAMMER = '<svg viewBox="0 0 60 70"><rect x="26" y="26" width="9" height="40" rx="4" fill="#c97f45" stroke="#4a2c2a" stroke-width="3.4"/><rect x="6" y="6" width="48" height="26" rx="9" fill="#e0524d" stroke="#4a2c2a" stroke-width="3.6"/><rect x="12" y="10" width="14" height="6" rx="3" fill="#fff" opacity=".5"/></svg>';
  async function whackGame(opt) {
    const dog = opt.pet.form === 'dog', meta = dog ? META.squirrel : META.whack, sh = shell(meta, whackBg()), st = sh.st; st.classList.add('g-whack');
    st.insertAdjacentHTML('beforeend', `<div class="holes">${Array.from({ length: 9 }, (_, i) => `<button class="hole" data-i="${i}" aria-label="Lỗ ${i + 1}"><span class="turf"><i></i><i></i><i></i></span><span class="mound"></span><span class="pit"></span><span class="who"><span class="rise"></span></span><span class="specks"><i></i><i></i><i></i><i></i><i></i><i></i></span></button>`).join('')}</div>`);
    await sh.start(); if (!ov) return;
    const toyId = rollToy(opt, .2), toyAt = Date.now() + rnd(5000, 21000); let toyOut = false; let score = 0, streak = 0; const holes = [...st.querySelectorAll('.hole')], form = opt.pet.form, sz = breedSize(opt.pet);
    countdown(meta.sec, () => finish(meta, score, opt));
    const popUp = () => {
      if (over || !ov) return; const h = holes[Math.floor(Math.random() * 9)];
      if (!h.classList.contains('up') && !h.classList.contains('warn')) {
        const isToy = toyId && !toyOut && Date.now() >= toyAt; if (isToy) toyOut = true; const nice = !isToy && Math.random() < .18; h.dataset.t = isToy ? 'toy' : nice ? 'cat' : 'mouse'; h.querySelector('.rise').innerHTML = (isToy ? `<div class="toypop">${toyIcon(toyId)}</div>` : nice ? `<div class="sleepy">${headSvg(opt.pet, 'ex-sleep fxs-zzz')}</div>` : (dog ? SQUIRREL : MOUSE)) + STARS; h.classList.toggle('istoy', !!isToy);
        const first = !h.classList.contains('dug'); h.classList.add('warn'); sfx('rumble'); if (first) { h.classList.add('dug', 'digging'); later(() => h.classList.remove('digging'), 650); }          // đất rung nhẹ trước khi chuột chui lên
        later(() => { h.classList.remove('warn'); h.classList.add('up'); sfx('boing'); if (!nice && Math.random() < .5) later(() => sfx('squeak'), 160); later(() => h.classList.remove('up'), isToy ? 1500 : rnd(760, 1150)); }, first ? 560 : 300);
      }
      later(popUp, rnd(380, 680));
    };
    popUp(); later(popUp, 400);
    st.addEventListener('pointerdown', e => {
      const sr = st.getBoundingClientRect(); const hm = document.createElement('div'); hm.className = 'hammer'; hm.innerHTML = HAMMER; hm.style.cssText = `left:${e.clientX - sr.left}px;top:${e.clientY - sr.top}px`; st.appendChild(hm); setTimeout(() => hm.remove(), 360);
      const h = e.target.closest('.hole'); if (!h || !h.classList.contains('up') || h.classList.contains('hit') || over) return;
      if (h.dataset.t === 'toy') { h.classList.add('hit'); sfx('bonk'); const r0 = h.getBoundingClientRect(); collect(st, toyId, r0.left - sr.left + r0.width / 2, r0.top - sr.top); later(() => h.classList.remove('up', 'hit', 'istoy'), 420); return; }
      const cat = h.dataset.t === 'cat'; sfx('bonk'); h.classList.add('hit');
      if (cat) { streak = 0; const sv = h.querySelector('.sleepy .pet'); sv && sv.setAttribute('class', 'pet static ex-sad'); if (root.PDMusic) root.PDMusic.voice(form, 1, sz, 'ouch'); } else { streak++; sfx('squeak'); }
      score = Math.max(0, score + (cat ? -3 : 1)); setScore(score); const r = h.getBoundingClientRect(); pop(st, r.left - sr.left + r.width / 2, r.top - sr.top + r.height * .1, cat ? '-3' : (streak >= 3 ? `+1 x${streak}` : '+1'), cat ? 'bad' : '');
      later(() => h.classList.remove('up', 'hit'), 420);
    });
  }

  root.Games = { start(id, opt) { ({ catch: catchGame, memory: memoryGame, whack: whackGame, squirrel: whackGame, cook: cookGame })[id](opt); }, stop };
})(typeof window !== 'undefined' ? window : globalThis);
