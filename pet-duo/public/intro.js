/* Phim mở đầu: con phố → tiệm thú cưng → chọn khu → 6 lồng → đặt tên → hướng dẫn → vào game */
(function () {
  'use strict';
  const PD = window.PD, P = window.PETS;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------------- âm thanh nhỏ (tự tạo, không cần file) ---------------- */
  let actx = null, soundOn = PD.store.get('petduo.sound', true);
  function ac() { if (!actx) { try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { /* không có audio */ } } if (actx && actx.state === 'suspended') actx.resume(); return actx; }
  function tone(f, dur, type, vol, when) {
    if (!soundOn) return; const c = ac(); if (!c) return; const t = c.currentTime + (when || 0);
    const o = c.createOscillator(), g = c.createGain(); o.type = type || 'sine'; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol || .07, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + .05);
  }
  const sfx = {
    bell() { tone(1568, 1, 'sine', .07); tone(2093, 1, 'sine', .05, .12); tone(1319, 1.2, 'sine', .05, .3); },
    pop() { tone(520, .12, 'triangle', .08); tone(780, .14, 'triangle', .07, .06); },
    step() { tone(120, .05, 'square', .015); },
    yay() { [523, 659, 784, 1046].forEach((f, i) => tone(f, .25, 'triangle', .07, i * .09)); },
  };

  /* ---------------- điều khiển dòng thời gian ---------------- */
  let skip = false, running = false; const waiters = new Set();
  const wait = (ms) => new Promise(r => { if (skip) return r(); const t = setTimeout(() => { waiters.delete(f); r(); }, ms); const f = () => { clearTimeout(t); r(); }; waiters.add(f); });
  const releaseWaiters = () => { [...waiters].forEach(f => f()); waiters.clear(); };

  let frame, stage, cap, fade;
  function build() {
    const root = $('#s-intro');
    root.innerHTML = `<div class="cine"><div class="frame" id="frame">
      <div id="stage"></div><div class="bars top"></div><div class="bars bot"></div><div class="vig"></div><div class="grainfx"></div>
      <div class="caption" id="caption"></div><div class="fade" id="fade"></div>
      <button class="cine-btn exit" id="ciExit">‹ Thoát</button><button class="cine-btn skip" id="ciSkip">Bỏ qua ⏭</button><button class="cine-btn snd" id="ciSnd">${soundOn ? '🔊' : '🔇'}</button>
    </div></div>`;
    frame = $('#frame'); stage = $('#stage'); cap = $('#caption'); fade = $('#fade');
    $('#ciExit').onclick = cancel; $('#ciSkip').onclick = () => { skip = true; releaseWaiters(); };
    $('#ciSnd').onclick = (e) => { soundOn = !soundOn; PD.store.set('petduo.sound', soundOn); e.target.textContent = soundOn ? '🔊' : '🔇'; };
  }
  let cancelled = false;
  function cancel() { cancelled = true; skip = true; releaseWaiters(); stopAll(); PD.show('home'); }
  function stopAll() { running = false; actx && actx.suspend && actx.suspend(); }

  async function toScene(html, cls, letterbox) {
    fade.classList.add('on'); await waitReal(650);
    stage.innerHTML = `<div class="sc ${cls}">${html}</div>`; frame.classList.toggle('flat', !letterbox);
    hideCaption(); $('.dlg-box', frame) && $('.dlg-box', frame).remove();
    await waitReal(40); fade.classList.remove('on');
    return stage.firstElementChild;
  }
  const waitReal = (ms) => new Promise(r => setTimeout(r, ms));
  function hideCaption() { cap.classList.remove('show'); cap.textContent = ''; }

  // chữ chạy (typewriter); bấm vào để hiện hết
  async function say(text) {
    cap.classList.add('show'); cap.innerHTML = '<span></span>'; const sp = cap.firstChild; let done = false; cap.onclick = () => { done = true; };
    for (let i = 1; i <= text.length; i++) { if (done || skip) break; sp.textContent = text.slice(0, i); await waitReal(24); }
    sp.textContent = text; cap.onclick = null;
  }
  let dlgToken = 0;
  async function dialog(who, text) {
    const my = ++dlgToken; const old = $('.dlg-box', frame); old && old.remove();
    const box = document.createElement('div'); box.className = 'dlg-box'; box.innerHTML = `<b>${esc(who)}</b><span></span>`; frame.appendChild(box);
    const sp = box.querySelector('span'); let done = false; box.onclick = () => { done = true; };
    for (let i = 1; i <= text.length; i++) { if (done || my !== dlgToken) break; sp.textContent = text.slice(0, i); if (i % 3 === 0) tone(380 + Math.random() * 120, .04, 'square', .012); await waitReal(22); }
    sp.textContent = text; return box;
  }

  /* ---------------- hình vẽ nhân vật & cảnh ---------------- */
  const INK = '#4b2d29';
  const OWNER = `<svg viewBox="0 0 120 220" xmlns="http://www.w3.org/2000/svg"><ellipse cx="64" cy="204" rx="30" ry="7" fill="#000" opacity=".2"/>
    <g class="body">
      <g class="a2"><rect x="54" y="88" width="12" height="40" rx="6" fill="#d98a2b" stroke="${INK}" stroke-width="4"/></g>
      <g class="l2"><rect x="52" y="124" width="16" height="64" rx="8" fill="#39376e" stroke="${INK}" stroke-width="4"/><ellipse cx="62" cy="192" rx="15" ry="8" fill="#fff" stroke="${INK}" stroke-width="4"/></g>
      <rect x="22" y="86" width="28" height="46" rx="11" fill="#3fb8b0" stroke="${INK}" stroke-width="4"/><rect x="28" y="108" width="16" height="14" rx="5" fill="#2a8f89"/>
      <path d="M38 98 Q38 80 60 80 Q84 80 84 100 L84 138 Q60 146 38 138Z" fill="#f2a03d" stroke="${INK}" stroke-width="4"/><path d="M52 124 H72 V136 H52Z" fill="#e68f2a" opacity=".7"/>
      <g class="l1"><rect x="58" y="124" width="16" height="64" rx="8" fill="#4a4890" stroke="${INK}" stroke-width="4"/><ellipse cx="70" cy="192" rx="15" ry="8" fill="#fff" stroke="${INK}" stroke-width="4"/></g>
      <g class="a1"><rect x="56" y="90" width="12" height="40" rx="6" fill="#f2a03d" stroke="${INK}" stroke-width="4"/><circle cx="62" cy="132" r="7" fill="#ffd7b5" stroke="${INK}" stroke-width="2"/></g>
      <circle cx="64" cy="56" r="27" fill="#ffd7b5" stroke="${INK}" stroke-width="4"/>
      <path d="M36 56 Q34 26 66 25 Q94 27 92 56 Q82 40 64 41 Q46 41 36 56Z" fill="#3a2a3a" stroke="${INK}" stroke-width="4"/><circle cx="44" cy="28" r="10" fill="#3a2a3a" stroke="${INK}" stroke-width="4"/>
      <circle cx="56" cy="62" r="5" fill="#ffc8a0"/><ellipse cx="76" cy="60" rx="3.2" ry="4.2" fill="#231a1d"/><circle cx="77" cy="58.5" r="1.2" fill="#fff"/><ellipse cx="80" cy="69" rx="5" ry="3" fill="#ff8aa0" opacity=".55"/><path d="M72 70 Q78 76 85 69" stroke="#231a1d" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    </g></svg>`;
  const KEEPER = `<svg viewBox="0 0 140 190" xmlns="http://www.w3.org/2000/svg">
    <path d="M26 190 Q26 112 70 104 Q114 112 114 190Z" fill="#efe6f6" stroke="${INK}" stroke-width="4"/>
    <path d="M44 190 L48 122 Q70 132 92 122 L96 190Z" fill="#3fb8b0" stroke="${INK}" stroke-width="4"/><circle cx="70" cy="160" r="9" fill="#2a8f89"/><circle cx="64" cy="154" r="2.6" fill="#fff"/><circle cx="70" cy="152" r="2.6" fill="#fff"/><circle cx="76" cy="154" r="2.6" fill="#fff"/>
    <rect x="22" y="118" width="14" height="48" rx="7" fill="#efe6f6" stroke="${INK}" stroke-width="4"/><g class="wave"><rect x="104" y="98" width="14" height="48" rx="7" fill="#efe6f6" stroke="${INK}" stroke-width="4" transform="rotate(-12 111 126)"/><circle cx="108" cy="96" r="8" fill="#f3cba5" stroke="${INK}" stroke-width="3.5"/></g>
    <circle cx="70" cy="70" r="33" fill="#f3cba5" stroke="${INK}" stroke-width="4"/>
    <path d="M38 66 Q36 32 70 31 Q104 32 102 66 Q92 46 70 46 Q48 46 38 66Z" fill="#8a7a8a" stroke="${INK}" stroke-width="4"/><circle cx="70" cy="26" r="15" fill="#8a7a8a" stroke="${INK}" stroke-width="4"/>
    <circle cx="57" cy="73" r="10" fill="rgba(255,255,255,.55)" stroke="${INK}" stroke-width="3.5"/><circle cx="83" cy="73" r="10" fill="rgba(255,255,255,.55)" stroke="${INK}" stroke-width="3.5"/><path d="M67 73 H73" stroke="${INK}" stroke-width="3.5"/>
    <circle cx="57" cy="74" r="3" fill="#231a1d"/><circle cx="83" cy="74" r="3" fill="#231a1d"/><ellipse cx="46" cy="86" rx="6" ry="4" fill="#ff8aa0" opacity=".5"/><ellipse cx="94" cy="86" rx="6" ry="4" fill="#ff8aa0" opacity=".5"/><path d="M60 90 Q70 100 80 90" stroke="#231a1d" stroke-width="2.6" fill="none" stroke-linecap="round"/></svg>`;

  // thú thật (cùng nét vẽ với trong game) đặt vào SVG ngoài tiệm
  function nestedPet(breed, coatIdx, x, y, w, cls) {
    const svg = P.renderPet(P.defaultConfig(breed, coatIdx), { anim: true });
    return svg.replace(/^<svg class="pet [^"]*"/, `<svg class="pet ex-happy ${cls}" x="${x}" y="${y}" width="${w}" height="${f(w * 392 / 400)}"`);
  }
  const f = (n) => Math.round(n * 10) / 10;
  function shopWindow() {
    return `<rect x="40" y="146" width="150" height="116" rx="12" fill="#ffd98a" stroke="${INK}" stroke-width="4.5"/>
      <g clip-path="url(#winClip)">
        <g filter="url(#shopBlur)">
          <rect x="48" y="154" width="134" height="100" fill="url(#shopGlow)"/>
          <rect x="48" y="200" width="134" height="7" fill="#d9a05f"/><rect x="62" y="206" width="6" height="48" fill="#c98a55"/><rect x="162" y="206" width="6" height="48" fill="#c98a55"/>
          <circle cx="115" cy="161" r="9" fill="#fff9d6"/><path d="M115 154 V148" stroke="${INK}" stroke-width="2.5"/>
          <rect x="52" y="168" width="22" height="30" rx="3" fill="#8a6fd6" opacity=".55"/><rect x="156" y="170" width="22" height="28" rx="3" fill="#3b9bb5" opacity=".5"/>
          <rect x="48" y="248" width="134" height="8" fill="#eeb55a"/>
          <g class="walk w1"><g class="hop h1">${nestedPet('meo-ta', 2, 48, 170, 82, 'shop-hop')}</g></g>
          <g class="walk w2"><g class="hop h2">${nestedPet('shiba', 0, 98, 168, 86, 'shop-hop')}</g></g>
        </g>
        <rect x="48" y="154" width="134" height="100" fill="url(#fogG)"/>
        <path d="M58 154 L92 154 L66 254 L48 254 L48 232Z" fill="#fff" opacity=".2"/><path d="M104 154 L118 154 L92 254 L80 254Z" fill="#fff" opacity=".16"/>
      </g>
      <rect x="48" y="154" width="134" height="100" rx="8" fill="none" stroke="${INK}" stroke-width="3.5"/>
      <rect x="32" y="262" width="166" height="14" rx="5" fill="#9a6238" stroke="${INK}" stroke-width="4"/>
      <g stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"><path d="M44 262 h22 l-3 -14 h-16Z" fill="#e8734a"/><path d="M55 248 q-14 -4 -14 -18 q14 0 16 14 q2 -16 16 -18 q0 14 -14 22Z" fill="#6cc57a"/>
        <path d="M156 262 h22 l-3 -14 h-16Z" fill="#e8734a"/><path d="M167 248 q-14 -4 -14 -18 q14 0 16 14 q2 -16 16 -18 q0 14 -14 22Z" fill="#6cc57a"/></g>`;
  }
  function archPet(breed, coatIdx) { return P.renderPet(P.defaultConfig(breed, coatIdx), { anim: true }).replace(/^<svg class="pet [^"]*"/, '<svg class="pet ex-happy shop-hop"'); }
  function shopSvg() {
    let awn = ''; for (let i = 0; i < 8; i++) awn += `<path d="M${20 + i * 45} 94 h45 v32 q-22.5 14 -45 0Z" fill="${i % 2 ? '#fff6e6' : '#f2a03d'}" stroke="${INK}" stroke-width="4"/>`;
    return `<svg viewBox="0 0 400 380" xmlns="http://www.w3.org/2000/svg">
      <rect x="20" y="64" width="360" height="296" rx="10" fill="#f6dcc2" stroke="${INK}" stroke-width="4.5"/><rect x="20" y="300" width="360" height="60" fill="#d9906a" stroke="${INK}" stroke-width="4.5"/>
      <path d="M20 318h360M20 338h360M70 300v18M130 318v20M190 300v18M250 318v20M310 300v18M360 318v20" stroke="#b86e4c" stroke-width="4"/>
      <g class="signglow"><rect x="84" y="12" width="232" height="54" rx="14" fill="#7a5a9a" stroke="${INK}" stroke-width="4.5"/><text x="214" y="48" text-anchor="middle" font-family="Baloo 2, Nunito, sans-serif" font-weight="800" font-size="24" fill="#ffe9b8">TIỆM THÚ CƯNG</text><circle cx="108" cy="40" r="9" fill="#ffe9b8"/><circle cx="102" cy="29" r="3.4" fill="#ffe9b8"/><circle cx="110" cy="27" r="3.4" fill="#ffe9b8"/><circle cx="118" cy="30" r="3.4" fill="#ffe9b8"/></g>
      ${awn}
      ${shopWindow()}

      <rect x="226" y="138" width="112" height="196" rx="12" fill="#2a8f89" stroke="${INK}" stroke-width="4.5"/>
      <g class="glow"><rect x="236" y="148" width="92" height="186" rx="6" fill="url(#doorGlow)"/><g fill="#fff6e0" stroke="${INK}" stroke-width="4"><ellipse cx="282" cy="276" rx="21" ry="17"/><circle cx="256" cy="250" r="8.5"/><circle cx="272" cy="238" r="8.5"/><circle cx="292" cy="238" r="8.5"/><circle cx="308" cy="250" r="8.5"/></g></g>
      <g class="doorPanel"><rect x="236" y="148" width="92" height="186" rx="6" fill="#3fb8b0" stroke="${INK}" stroke-width="4.5"/><circle cx="282" cy="204" r="26" fill="#ffd98a" stroke="${INK}" stroke-width="4.5"/><rect x="246" y="250" width="72" height="70" rx="6" fill="#35a39b" stroke="${INK}" stroke-width="4"/><circle cx="312" cy="262" r="5" fill="#f6c844" stroke="${INK}" stroke-width="2"/></g>
      <rect x="338" y="196" width="40" height="24" rx="6" fill="#e8607a" stroke="${INK}" stroke-width="4"/><text x="358" y="213" text-anchor="middle" font-size="12" font-weight="800" fill="#fff" font-family="sans-serif">OPEN</text>
      <rect x="214" y="332" width="136" height="16" rx="5" fill="#b89ccf" stroke="${INK}" stroke-width="4"/>
      <defs><filter id="shopBlur" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="1.1"/></filter><clipPath id="winClip"><rect x="48" y="154" width="134" height="100" rx="8"/></clipPath><linearGradient id="fogG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".55" stop-color="#fff" stop-opacity=".18"/><stop offset="1" stop-color="#fff" stop-opacity=".3"/></linearGradient><linearGradient id="shopGlow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3c4"/><stop offset="1" stop-color="#ffb866"/></linearGradient><linearGradient id="doorGlow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3c4"/><stop offset="1" stop-color="#ff9f5a"/></linearGradient></defs></svg>`;
  }
  function skylineSvg(color, seed, h) {
    let s = '', x = 0, k = seed; const rnd = () => { k = (k * 9301 + 49297) % 233280; return k / 233280; };
    while (x < 700) { const w = 40 + rnd() * 50, hh = h * (.45 + rnd() * .55); s += `<rect x="${x}" y="${h - hh}" width="${w}" height="${hh}" fill="${color}"/>`; for (let i = 0; i < 6; i++) if (rnd() > .55) s += `<rect x="${x + 6 + rnd() * (w - 16)}" y="${h - hh + 8 + rnd() * (hh - 24)}" width="6" height="8" fill="#ffd98a" opacity=".85"/>`; x += w + 2; }
    return `<svg viewBox="0 0 700 ${h}" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:100%">${s}</svg>`;
  }
  const petalsHtml = () => '<div class="petals">' + Array.from({ length: 9 }, (_, i) => `<i style="left:${8 + i * 11}%;animation-delay:${-i * 1.1}s;animation-duration:${8 + (i % 4)}s"></i>`).join('') + '</div>';

  /* ================= CẢNH 1: con phố ================= */
  async function street() {
    const sc = await toScene(`<div class="cam" id="cam">
        <div class="sky"></div><div class="sun"></div><div class="cloud c1"></div><div class="cloud c2"></div>
        <div class="far paint" id="stFar">${skylineSvg('#6a4c9a', 7, 150)}</div>
        <div class="mid paint" id="stMid">${skylineSvg('#4a3578', 21, 200)}</div>
        <div class="shop paint" id="stShop">${shopSvg()}</div>
        <div class="ground" id="stGround"></div>
        <div class="walker" id="walker">${OWNER}</div>
        ${petalsHtml()}
      </div>`, 'street', true);
    const $a = (id) => $('#' + id);
    await waitReal(80);
    ['stFar', 'stMid', 'stShop', 'stGround'].forEach(i => $a(i).classList.add('go')); $a('walker').classList.add('go');
    const steps = setInterval(() => sfx.step(), 520);
    await say('Chiều nay, thành phố yên ắng hơn thường lệ…'); await wait(1200);
    await say('Bạn đã nghĩ về điều này suốt cả tháng nay: một người bạn nhỏ để cùng về nhà mỗi tối.'); await wait(1700);
    await say('Và rồi bạn dừng lại trước một tiệm thú cưng nhỏ xíu, ánh đèn vàng ấm áp.');
    await wait(skip ? 0 : 1400); clearInterval(steps); $a('walker').classList.add('stop');
    if (skip) return;
    await say('Bạn hít một hơi thật sâu… rồi đẩy cửa bước vào.'); await wait(900);
    $a('stShop').classList.add('opened'); await wait(900);
    $a('cam').classList.add('zoom'); $a('walker').classList.add('in'); sfx.bell(); hideCaption(); await wait(2500);
  }

  /* ================= CẢNH 2: sảnh tiệm, chọn khu ================= */
  async function hall(first) {
    skip = false;
    const sc = await toScene(`<div class="hwall paint"></div><div class="wainscot paint"></div><div class="hfloor paint"></div>
      <div class="sign paint">Tiệm Thú Cưng · Bé Nhỏ</div>
      <span class="deco-e" style="left:42%;top:28%">🪴</span><span class="deco-e" style="left:8%;top:22%">🐟</span><span class="deco-e" style="right:8%;top:22%">🧶</span><span class="deco-e" style="left:20%;top:30%;font-size:26px">🦴</span><span class="deco-e" style="right:20%;top:31%;font-size:26px">🎾</span>
      <div class="keeper paint">${KEEPER}</div><div class="counter paint"></div>
      <button class="arch l" id="goDog"><div class="door paint"><div class="archpet">${archPet('shiba', 0)}</div></div><span class="lbl">Khu Chó</span></button>
      <button class="arch r" id="goCat"><div class="door paint"><div class="archpet">${archPet('meo-ta', 2)}</div></div><span class="lbl">Khu Mèo</span></button>
      <div class="hlamp"></div>`, 'hall', false);
    if (first) sfx.bell();
    const choice = new Promise(res => { $('#goDog').onclick = () => res('dog'); $('#goCat').onclick = () => res('cat'); });
    dialog('Cô chủ tiệm', first ? 'Chào mừng bạn đến Tiệm Thú Cưng Bé Nhỏ! Hôm nay bạn muốn làm quen với bạn nhỏ nào? Khu Chó ở bên trái, khu Mèo ở bên phải nhé!' : 'Bạn muốn xem lại khu nào nữa nào? Khu Chó bên trái, khu Mèo bên phải nhé!');
    const z = await choice; dlgToken++; sfx.pop();
    const box = $('.dlg-box', frame); box && box.remove();
    return z;
  }

  /* ================= CẢNH 3: 6 chiếc lồng ================= */
  const lineups = {};
  function newLineup(zone) {
    const pool = P.BREEDS.filter(b => b.form === zone).sort(() => Math.random() - .5).slice(0, 6);
    return pool.map(b => ({ breed: b.id, coatIdx: Math.floor(Math.random() * b.coats.length) }));
  }
  async function cages(zone) {
    if (!lineups[zone]) lineups[zone] = newLineup(zone);
    const cat = zone === 'cat';
    const sc = await toScene(`<div class="zwall"></div><div class="zfloor paint"></div>
      <span class="deco-e" style="left:5%;top:11%">${cat ? '🐟' : '🦴'}</span><span class="deco-e" style="right:5%;top:11%">${cat ? '🧶' : '🎾'}</span>
      <h2 class="paint" style="color:#fff">${cat ? 'Khu Mèo' : 'Khu Chó'}<small>Chạm vào một chiếc lồng để làm quen với bé</small></h2>
      <div class="cages" id="cages"></div>
      <div class="zbtns"><button class="cine-btn" id="zBack">‹ Về sảnh</button><button class="cine-btn" id="zShuf">🔄 Xem lô thú khác</button></div>`, 'zone ' + zone, false);
    const grid = $('#cages'); let chosen = -1, sheet = null;
    const items = lineups[zone];
    function paint() {
      grid.innerHTML = '';
      items.forEach((it, i) => {
        const b = P.BREED_BY_ID[it.breed], cfg = P.defaultConfig(b.id, it.coatIdx);
        const el = document.createElement('button'); el.className = 'cage' + (i === chosen ? ' pick' : '');
        el.innerHTML = `<div class="cin"><div class="cpet">${PD.petSvg(cfg, { lite: true })}</div></div><div class="cbars"></div><span class="tag">${esc(b.name.replace(/^(Mèo|Chó) /, ''))}</span>`;
        const svg = $('.pet', el); svg.setAttribute('class', 'pet lite ex-normal');
        el.onmouseenter = () => svg.setAttribute('class', 'pet lite ex-happy'); el.onmouseleave = () => svg.setAttribute('class', 'pet lite ex-normal');
        el.onclick = () => { chosen = i; sfx.pop(); paint(); showSheet(i); };
        grid.appendChild(el);
      });
    }
    function showSheet(i) {
      sheet && sheet.remove(); const it = items[i], b = P.BREED_BY_ID[it.breed], coat = b.coats[it.coatIdx];
      sheet = document.createElement('div'); sheet.className = 'sheet';
      sheet.innerHTML = `<h3>${esc(b.name)}</h3><p>${esc(b.origin)} · lông ${esc(coat.name)}<br>${esc(b.blurb)}</p><div class="row"><button class="btn alt" id="shNo">Xem tiếp</button><button class="btn" id="shYes">💞 Chọn bé này</button></div>`;
      frame.appendChild(sheet);
      const svg = $$('.cage', grid)[i].querySelector('.pet'); svg && svg.setAttribute('class', 'pet ex-happy act-play');
      $('#shNo').onclick = () => { sheet.remove(); sheet = null; chosen = -1; paint(); };
      $('#shYes').onclick = () => { sfx.yay(); done({ breed: b.id, coatIdx: it.coatIdx }); };
    }
    paint();
    let done; const result = new Promise(r => { done = r; });
    $('#zBack').onclick = () => { sheet && sheet.remove(); done('back'); };
    $('#zShuf').onclick = () => { sfx.pop(); lineups[zone] = newLineup(zone); items.length = 0; lineups[zone].forEach(x => items.push(x)); chosen = -1; sheet && sheet.remove(); sheet = null; paint(); };
    const r = await result; sheet && sheet.remove(); return r;
  }

  /* ================= CẢNH 4: đặt tên ================= */
  const NAMES_CAT = ['Bông', 'Mướp', 'Kem', 'Su Su', 'Mochi', 'Bơ', 'Xíu', 'Mít', 'Cốm', 'Nhím', 'Pudding', 'Tắc'];
  const NAMES_DOG = ['Đậu', 'Gạo', 'Bánh Bao', 'Lu', 'Vàng', 'Cà Phê', 'Nâu', 'Bo', 'Heo', 'Sữa', 'Khoai', 'Mực'];
  async function naming(pick) {
    const b = P.BREED_BY_ID[pick.breed]; let coatIdx = pick.coatIdx, cfg = Object.assign(P.defaultConfig(b.id, coatIdx), { accessory: 'collar', accColor: '#e0524d' });
    const names = b.form === 'cat' ? NAMES_CAT : NAMES_DOG;
    const sc = await toScene(`<div class="hwall paint" style="opacity:.55"></div><div class="hlamp"></div><div class="basket paint"></div><div class="npet" id="nPet"></div>
      <div class="sheet" id="nSheet">
        <h3>Bé tên là gì nhỉ?</h3><p>Hãy đặt cho ${b.form === 'cat' ? 'em mèo' : 'em chó'} một cái tên thật đáng yêu.</p>
        <div class="name-row"><input id="nName" maxlength="16" placeholder="Nhập tên bé…" autocomplete="off"><button id="nDice" title="Gợi ý tên">🎲</button></div>
        <h3 style="font-size:14px;margin:10px 0 2px">Dòng màu lông</h3><div class="chips" id="nCoats"></div>
        <div class="row" style="margin-top:8px"><select id="nAcc" style="flex:1"></select><label class="mini">Màu<input type="color" id="nAccC"></label></div>
        <div class="row" style="margin-top:12px"><button class="btn alt" id="nBack">‹ Chọn lại</button><button class="btn" id="nNext">Tiếp tục ›</button></div>
      </div>`, 'naming', false);
    const draw = () => { $('#nPet').innerHTML = PD.petSvg(cfg); const s = $('#nPet .pet'); s && s.setAttribute('class', 'pet ex-happy'); };
    $('#nAcc').innerHTML = P.ACCESSORIES.map(([v, n]) => `<option value="${v}">${n}</option>`).join(''); $('#nAcc').value = cfg.accessory; $('#nAccC').value = cfg.accColor;
    const chips = () => { const box = $('#nCoats'); box.innerHTML = ''; b.coats.forEach((c, i) => { const bt = document.createElement('button'); bt.className = i === coatIdx ? 'on' : ''; bt.innerHTML = `<i style="background:${c.base}"></i>${esc(c.name)}`; bt.onclick = () => { coatIdx = i; cfg = Object.assign(P.defaultConfig(b.id, i), { accessory: cfg.accessory, accColor: cfg.accColor }); chips(); draw(); }; box.appendChild(bt); }); };
    chips(); draw();
    $('#nAcc').onchange = e => { cfg.accessory = e.target.value; draw(); }; $('#nAccC').oninput = e => { cfg.accColor = e.target.value; draw(); };
    $('#nDice').onclick = () => { sfx.pop(); $('#nName').value = names[Math.floor(Math.random() * names.length)]; };
    setTimeout(() => $('#nName') && $('#nName').focus({ preventScroll: true }), 300);
    return new Promise(res => {
      $('#nBack').onclick = () => res('back');
      const next = () => { const n = $('#nName').value.trim(); if (!n) { PD.toast('Đặt tên cho bé trước nhé 🐾', 'bad'); $('#nName').focus(); return; } sfx.pop(); res({ cfg, name: n }); };
      $('#nNext').onclick = next; $('#nName').addEventListener('keydown', e => { if (e.key === 'Enter') next(); });
    });
  }

  /* ================= CẢNH 5: hướng dẫn chơi ================= */
  function faceVis(cfg) {
    const faces = [['ex-happy', 'Vui'], ['ex-sad fxs-tear', 'Buồn'], ['ex-sleepy fxs-zzz', 'Buồn ngủ'], ['ex-grumpy fxs-stink', 'Bốc mùi']];
    return '<div class="faces">' + faces.map(([c, t]) => `<div><div class="pet-box">${PD.petSvg(cfg, { view: 'head', anim: false, lite: true }).replace(/class="pet [^"]*"/, 'class="pet lite static ' + c + '"')}</div>${t}</div>`).join('') + '</div>';
  }
  async function tutorial(opt) {
    const cfg = opt.pet;
    const slides = [
      { vis: `<div class="duo"><span class="big-e">🧑</span><div class="pet-box">${PD.petSvg(cfg, { lite: true }).replace(/class="pet [^"]*"/, 'class="pet lite ex-happy"')}</div><span class="big-e">🧑‍🎤</span></div>`, h: 'Hai người, một bé', t: '<p>Bé thú cưng này là của chung. Bạn và một người bạn đồng hành cùng nuôi bé <b>trong thời gian thật</b>.</p><p>Kể cả lúc bạn tắt máy, bé vẫn đói, vẫn buồn ngủ và vẫn nhớ hai bạn.</p>' },
      { vis: '<div class="duo"><span class="big-e">🍖</span><span class="big-e">💞</span><span class="big-e">💗</span></div>', h: 'Mỗi người một vai', t: '<ul><li><b>🍖 Quản gia bụng:</b> cho ăn, cho uống, tắm rửa, chải lông.</li><li><b>💗 Bạn đồng hành:</b> chơi đùa, vuốt ve, dắt đi dạo, ru ngủ.</li></ul><p style="margin-top:8px">Mỗi người chỉ thấy <b>số liệu của vai mình</b>. Hai vai phụ thuộc nhau: đi dạo xong bé sẽ khát và bẩn đó!</p>' },
      { vis: faceVis(cfg), h: 'Đọc tín hiệu của bé', t: '<p>Bạn không thấy số của người kia, nhưng bé sẽ cho bạn biết: bụng kêu ọt ọt, bốc mùi, rơi nước mắt, ngáp ngắn ngáp dài…</p><p>Hãy <b>nhắn tin</b> hoặc bấm <b>“Nhắc”</b> để rủ bạn đồng hành cùng lo cho bé.</p>' },
      { vis: '<div class="duo"><span class="big-e">😇</span><span class="big-e">🧐</span><span class="big-e">🐾</span></div>', h: 'Bé lớn lên theo cách bạn chăm', t: '<p>Bỏ bê phần của ai, bé sẽ lệch tính cách về hướng đó: <b>Thiên thần</b>, <b>Quý tộc lạnh lùng</b>, <b>Cậu ấm đòi ăn</b>, <b>Nhóc hoang dã</b>…</p><p>Hai người chăm phối hợp ăn ý thì điểm <b>💞 Gắn kết</b> sẽ tăng lên.</p>' },
    ];
    let role = 'tummy';
    if (opt.choose) slides.push({ vis: '<div class="duo"><span class="big-e">🍖</span><span class="big-e">⚖️</span><span class="big-e">💗</span></div>', h: 'Bạn muốn giữ vai nào?', role: true, t: '' });
    const sc = await toScene(`<div class="card" id="tCard"></div><div class="nav"><button class="btn ghost" id="tPrev">‹</button><div class="dots" id="tDots" style="flex:1"></div><button class="btn" id="tNext">Tiếp ›</button></div>`, 'tut', false);
    let i = 0;
    return new Promise(res => {
      function draw() {
        const s = slides[i], last = i === slides.length - 1;
        $('#tCard').innerHTML = `<div class="vis">${s.vis}</div><h3>${s.h}</h3>` + (s.role ? `<p style="margin:0 0 8px">Bạn của bạn sẽ nhận vai còn lại. Sau khi bé về nhà, bạn sẽ có <b>mã phòng</b> để mời họ vào.</p><div class="role-cards" id="rCards"><button data-r="tummy"><b>🍖 Quản gia bụng</b><small>Ăn, uống, tắm rửa. Bạn kia lo tâm trạng &amp; giấc ngủ.</small></button><button data-r="heart"><b>💗 Bạn đồng hành</b><small>Chơi, ôm, dỗ ngủ. Bạn kia lo ăn uống &amp; sạch sẽ.</small></button></div>` : s.t);
        $$('#rCards button').forEach(b => { b.classList.toggle('on', b.dataset.r === role); b.onclick = () => { role = b.dataset.r; sfx.pop(); draw(); }; });
        $('#tDots').innerHTML = slides.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('');
        $('#tNext').textContent = last ? (opt.choose ? '🏠 Đón bé về nhà' : '🎉 Bắt đầu') : 'Tiếp ›';
      }
      draw();
      $('#tPrev').onclick = () => { if (i === 0) { if (opt.choose) res('back'); return; } i--; sfx.pop(); draw(); };
      $('#tNext').onclick = () => { if (i < slides.length - 1) { i++; sfx.pop(); draw(); } else { sfx.yay(); res(opt.choose ? role : 'done'); } };
    });
  }

  /* ================= dòng chảy chính ================= */
  async function start() {
    if (running) return; running = true; cancelled = false; skip = false;
    build(); PD.show('intro'); ac();
    const seen = PD.store.get('petduo.introSeen', false);
    try {
      await street(); if (cancelled) return; PD.store.set('petduo.introSeen', true);
      let step = 'hall', zone = null, pick = null, named = null, first = true;
      while (!cancelled) {
        if (step === 'hall') { zone = await hall(first); first = false; step = 'cages'; }
        else if (step === 'cages') { const r = await cages(zone); if (cancelled) return; if (r === 'back') step = 'hall'; else { pick = r; step = 'naming'; } }
        else if (step === 'naming') { const r = await naming(pick); if (cancelled) return; if (r === 'back') step = 'cages'; else { named = r; step = 'tutorial'; } }
        else if (step === 'tutorial') {
          const role = await tutorial({ choose: true, pet: Object.assign({}, named.cfg, { name: named.name }) }); if (cancelled) return;
          if (role === 'back') { step = 'naming'; continue; }
          const pet = Object.assign({}, named.cfg, { name: named.name });
          const r = await PD.createRoom(pet, role);
          if (r && r.error) { PD.toast(r.error, 'bad', 4500); step = 'tutorial'; continue; }
          running = false; return;
        }
      }
    } finally { running = false; }
  }

  // hướng dẫn riêng cho người được mời vào phòng (chỉ hiện 1 lần trên máy này)
  async function guest(pet) {
    if (PD.store.get('petduo.guestTutorialSeen', false)) return;
    build(); PD.show('intro'); ac(); skip = false; cancelled = false;
    await tutorial({ choose: false, pet });
    PD.store.set('petduo.guestTutorialSeen', true);
  }

  window.PDIntro = { start, guest };
})();
