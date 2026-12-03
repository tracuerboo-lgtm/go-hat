/* Mở đầu: quyển sách "Chung Một Bé" — trang ảnh tĩnh, lật trang, chọn khu → chọn bé → hướng dẫn → bút viết tên → gập sách → chọn nhà */
(function (root) {
  'use strict';
  const PD = root.PD, P = root.PETS, C = root.CATALOG, H = root.HOME;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const INK = '#4a2c2a';

  /* ---------- âm thanh nhỏ ---------- */
  let actx = null, soundOn = PD.store.get('petduo.sound', true);
  function tone(f, dur, type, vol, when) {
    if (!soundOn) return; try { actx = actx || new (root.AudioContext || root.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume(); } catch (e) { return; }
    const t = actx.currentTime + (when || 0), o = actx.createOscillator(), g = actx.createGain(); o.type = type || 'sine'; o.frequency.value = f;
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol || .06, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + dur + .05);
  }
  const sfx = { flip() { tone(300, .08, 'triangle', .05); tone(220, .16, 'triangle', .04, .06); }, pop() { tone(520, .12, 'triangle', .07); tone(780, .14, 'triangle', .06, .06); }, yay() { [523, 659, 784, 1046].forEach((f, i) => tone(f, .25, 'triangle', .06, i * .09)); }, write() { tone(180 + Math.random() * 90, .05, 'sawtooth', .012); }, thump() { tone(90, .25, 'sine', .12); }, shut() { tone(130, .2, 'sine', .1); tone(80, .3, 'sine', .08, .08); } };
  root.PDsfx = sfx;

  const SCN = root.SCN;
  const hit = (x, y, w, h) => `left:${(x / 4.7).toFixed(2)}%;top:${(y / 7).toFixed(2)}%;width:${(w / 4.7).toFixed(2)}%;height:${(h / 7).toFixed(2)}%`;

  /* ---------- sổ sách: dữ liệu + trang ---------- */
  const NAMES = { cat: ['Bông', 'Mướp', 'Kem', 'Su Su', 'Mochi', 'Bơ', 'Xíu', 'Mít', 'Cốm', 'Nhím', 'Pudding', 'Tắc'], dog: ['Đậu', 'Gạo', 'Bánh Bao', 'Lu', 'Vàng', 'Cà Phê', 'Nâu', 'Bo', 'Heo', 'Sữa', 'Khoai', 'Mực'] };
  const lineups = {};
  const newLineup = (zone) => P.BREEDS.filter(b => b.form === zone).sort(() => Math.random() - .5).slice(0, 6).map(b => ({ breed: b.id, coatIdx: Math.floor(Math.random() * b.coats.length) }));
  const headSvg = (cfg, cls) => P.renderPet(cfg, { view: 'head', anim: false }).replace(/^<svg class="pet[^"]*"/, `<svg class="pet static ${cls || 'ex-happy'}"`);
  const fullSvg = (cfg, cls) => P.renderPet(cfg, { anim: false }).replace(/^<svg class="pet[^"]*"/, `<svg class="pet static ${cls || 'ex-happy'}"`);

  function makePages(st, mode) {
    const pg = (o) => o;
    const scn = (svg, cap, extra) => `<div class="scn">${svg}${extra || ''}</div>${cap ? `<div class="cap">${cap}</div>` : ''}`;
    const cfg = () => st.cfg || P.defaultConfig('meo-ta', 2);
    const story = [
      pg({ html: () => scn(SCN.S.street(), 'Chiều nay, thành phố yên ắng hơn thường lệ…'), next: true }),
      pg({ html: () => scn(SCN.S.think(), 'Bạn đã nghĩ về điều này suốt cả tháng nay: một người bạn nhỏ để cùng về nhà mỗi tối.'), next: true }),
      pg({ html: () => scn(SCN.S.shopfront(), 'Và rồi bạn dừng lại trước một tiệm thú cưng nhỏ xíu, ánh đèn vàng ấm áp. Leng keng! Bạn đẩy cửa bước vào.'), next: true }),
      pg({ html: () => scn(SCN.S.hall(), '<b>Tiệm Thú Cưng:</b> “Chào mừng bạn! Hôm nay bạn muốn làm quen với bạn nhỏ nào?”<br><small>Chạm vào cánh cửa để chọn khu.</small>', `<button class="hit" id="goDog" style="${hit(28, 250, 176, 380)}" aria-label="Khu Chó"></button><button class="hit" id="goCat" style="${hit(266, 250, 176, 380)}" aria-label="Khu Mèo"></button>`),
        mount(el, b) { $('#goDog', el).onclick = () => { st.zone = 'dog'; sfx.pop(); b.next(); }; $('#goCat', el).onclick = () => { st.zone = 'cat'; sfx.pop(); b.next(); }; } }),
      pg({ html: () => cagesHtml(st), mount: (el, b) => cagesMount(el, b, st) }),
    ];
    const how = [
      pg({ html: () => scn(SCN.S.how1(cfg()), 'Bé thú cưng này là của chung. Hai bạn cùng nuôi bé <b>trong thời gian thật</b>: tắt máy bé vẫn đói, vẫn buồn ngủ, và bé sẽ <b>lớn dần</b> từ sơ sinh đến trưởng thành.'), next: true }),
      pg({ html: () => scn(SCN.S.how2(cfg()), '<b>Quản gia bụng</b> lo ăn, uống, tắm. <b>Bạn đồng hành</b> lo chơi, ôm, ru ngủ. Mỗi người chỉ thấy số liệu của vai mình, hãy nhìn bé và nhắn tin cho nhau nhé.'), next: true }),
      pg({ html: () => scn(SCN.S.how3(cfg()), 'Chăm bé, làm nhiệm vụ và chơi mini game để <b>kiếm xu</b>. Dùng xu mua đồ trang trí nhà, quần áo, bát ăn, đồ chơi và quà cho bé!'), next: true }),
    ];
    const role = pg({ html: () => scn(SCN.S.role(cfg()), 'Bạn muốn giữ vai nào? Bạn của bạn sẽ nhận vai còn lại.', `<button class="rolebtn l" data-r="tummy" style="${hit(34, 120, 190, 150)}"><b>Quản gia bụng</b><small>ăn · uống · tắm rửa</small></button><button class="rolebtn r" data-r="heart" style="${hit(246, 120, 190, 150)}"><b>Bạn đồng hành</b><small>chơi · ôm · ru ngủ</small></button>`),
      mount(el, b) { const draw = () => $$('.rolebtn', el).forEach(x => x.classList.toggle('on', x.dataset.r === st.role)); $$('.rolebtn', el).forEach(x => x.onclick = () => { st.role = x.dataset.r; sfx.pop(); draw(); b.setNext(true); }); draw(); b.setNext(!!st.role); }, needs: () => !!st.role });
    const namePg = pg({ html: () => nameHtml(st), mount: (el, b) => nameMount(el, b, st) });
    const guestEnd = pg({ html: () => scn(SCN.S.how1(cfg()), 'Sẵn sàng rồi! Cùng chăm bé nào.', '<button class="btn big" id="gGo" style="position:absolute;left:10%;right:10%;bottom:24%;z-index:5">📕 Gập sách, vào nhà bé</button>'), mount: (el, b) => { $('#gGo', el).onclick = () => b.closeBook(); } });
    return mode === 'guest' ? how.concat([guestEnd]) : story.concat(how, [role, namePg]);
  }

  /* ----- trang chọn bé (6 lồng) ----- */
  function cagesHtml(st) {
    const zone = st.zone || 'cat'; if (!lineups[zone]) lineups[zone] = newLineup(zone);
    return `<div class="scn">${SCN.S.cages(zone)}<div class="cages" id="cages"></div><div class="rowb cagebtns"><button class="btn mini alt" id="cBack">‹ Về sảnh</button><button class="btn mini alt" id="cShuf">🔄 Lô khác</button></div><div class="cap">Các bạn nhỏ ở đây còn bé xíu. Bé sẽ <b>lớn dần theo thời gian thật</b>.</div></div><div class="pick-sheet" id="pickSheet" hidden></div>`;
  }
  function cagesMount(el, b, st) {
    const zone = st.zone, items = lineups[zone]; let chosen = -1;
    const grid = $('#cages', el), sheet = $('#pickSheet', el);
    const paint = () => {
      grid.innerHTML = items.map((it, i) => { const br = P.BREED_BY_ID[it.breed], cfg = Object.assign(P.defaultConfig(br.id, it.coatIdx), { growth: .08 }); return `<button class="cage ${i === chosen ? 'pick' : ''}" data-i="${i}"><div class="cin"><div class="cpet">${headSvg(cfg, i === chosen ? 'ex-happy' : 'ex-normal')}</div></div><div class="cbars"></div><span class="tag">${esc(br.name.replace(/\s*\(.*\)/, ''))}</span></button>`; }).join('');
      $$('.cage', grid).forEach(c => c.onclick = () => { chosen = +c.dataset.i; sfx.pop(); paint(); show(); });
    };
    const show = () => {
      if (chosen < 0) { sheet.hidden = true; return; } const it = items[chosen], br = P.BREED_BY_ID[it.breed], coat = br.coats[it.coatIdx];
      sheet.hidden = false; sheet.innerHTML = `<b>${esc(br.name)}</b><small>${esc(br.origin)} · lông ${esc(coat.name)}</small><p>${esc(br.blurb)}</p><div class="rowb"><button class="btn mini alt" id="pNo">Xem tiếp</button><button class="btn mini" id="pYes">💞 Chọn bé này</button></div>`;
      $('#pNo', sheet).onclick = () => { chosen = -1; paint(); show(); }; $('#pYes', sheet).onclick = () => { st.pick = { breed: it.breed, coatIdx: it.coatIdx }; st.cfg = P.defaultConfig(it.breed, it.coatIdx); st.cfg.growth = .08; st.cfg.wear = { neck: { id: 'collar', c: '#e0524d' } }; sfx.yay(); b.next(); };
    };
    $('#cBack', el).onclick = () => b.prev(); $('#cShuf', el).onclick = () => { sfx.pop(); lineups[zone] = newLineup(zone); items.length = 0; lineups[zone].forEach(x => items.push(x)); chosen = -1; paint(); show(); };
    paint();
  }

  /* ----- trang đặt tên + cây bút ----- */
  function nameHtml(st) {
    return `<div class="scn">${SCN.S.desk()}<div class="deskwrap"><h3 class="ph">Sổ nhận nuôi</h3><div class="cert"><div class="photo" id="photo">${fullSvg(st.cfg, 'ex-happy')}</div><p class="growhint">🍼 Bé còn nhỏ xíu, sẽ lớn dần theo thời gian thật.</p>
      <div class="lines"><label>Bé là:</label><div class="written-wrap"><input id="nName" maxlength="16" placeholder="Viết tên bé…" autocomplete="off"><div class="written" id="written"></div><svg class="penu" id="penu" viewBox="0 0 200 10" preserveAspectRatio="none"><path d="M2 6 Q50 1 100 6 T198 5" stroke="${INK}" stroke-width="2.6" fill="none" stroke-linecap="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/></svg><div class="pen" id="pen"><svg viewBox="0 0 40 90"><path d="M20 88 L10 62 L30 62Z" fill="#ffe0b0" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M20 88 L17 78 L23 78Z" fill="${INK}"/><rect x="10" y="10" width="20" height="54" rx="6" fill="#e0524d" stroke="${INK}" stroke-width="3.5"/><rect x="10" y="10" width="20" height="54" rx="6" fill="url(#dcOv)"/><rect x="13" y="2" width="14" height="12" rx="4" fill="#8a6fd6" stroke="${INK}" stroke-width="3"/></svg></div></div><button class="dice" id="nDice" title="Gợi ý tên">🎲</button></div>
      <div class="lines2"><label>Người nuôi:</label><span class="owner">${esc(PD.myName())}</span></div><div class="stampd" id="stamp"><svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="34" fill="none" stroke="#e0524d" stroke-width="5"/><g fill="#e0524d"><ellipse cx="40" cy="48" rx="13" ry="10"/><circle cx="25" cy="36" r="5.5"/><circle cx="34" cy="28" r="5.5"/><circle cx="46" cy="28" r="5.5"/><circle cx="55" cy="36" r="5.5"/></g></svg></div></div>
      <div class="chips" id="nCoats"></div>
      <div class="rowb"><button class="btn big" id="nWrite">✒️ Viết tên bé</button></div></div></div>`;
  }
  function nameMount(el, b, st) {
    const br = P.BREED_BY_ID[st.cfg.breed]; let coatIdx = st.pick.coatIdx, written = false;
    const draw = () => { $('#photo', el).innerHTML = fullSvg(st.cfg, 'ex-happy'); };
    const chips = () => { const box = $('#nCoats', el); box.innerHTML = br.coats.map((c, i) => `<button class="${i === coatIdx ? 'on' : ''}" data-i="${i}"><i style="background:${c.base}"></i>${esc(c.name)}</button>`).join(''); $$('button', box).forEach(x => x.onclick = () => { if (written) return; coatIdx = +x.dataset.i; st.cfg = Object.assign(P.defaultConfig(br.id, coatIdx), { wear: st.cfg.wear, growth: .08 }); chips(); draw(); }); };
    chips(); const input = $('#nName', el);
    $('#nDice', el).onclick = () => { if (written) return; sfx.pop(); input.value = NAMES[st.zone][Math.floor(Math.random() * NAMES[st.zone].length)]; };
    setTimeout(() => input.focus({ preventScroll: true }), 700);
    const btn = $('#nWrite', el); b.setNext(false);
    btn.onclick = async () => {
      if (written) { await b.closeBook(); return; }
      const n = input.value.trim(); if (!n) { PD.toast('Đặt tên cho bé trước nhé 🐾', 'bad'); input.focus(); return; }
      written = true; st.name = n; btn.disabled = true; input.blur();
      const w = $('#written', el), pen = $('#pen', el), wrap = input.parentNode, ul = $('#penu path', el);
      w.textContent = n; input.style.visibility = 'hidden'; w.style.display = 'block';
      const total = Math.min(3600, 1500 + n.length * 140), t0 = performance.now(); pen.classList.add('go');
      // chữ nằm giữa ô: đo đúng vị trí & bề rộng chữ để ngòi bút bám sát nét đang viết
      const tx = w.offsetLeft, tw = w.offsetWidth, base = w.offsetTop + w.offsetHeight * .82;
      await new Promise(done => { const step = (now) => { const p = Math.min(1, (now - t0) / total); w.style.clipPath = `inset(-10% ${100 - p * 100}% -10% 0)`; pen.style.left = (tx + p * tw - 4) + 'px'; pen.style.top = (base - 58 + Math.sin(p * 44) * 3) + 'px'; if (Math.random() < .35) sfx.write(); if (p < 1) requestAnimationFrame(step); else done(); }; requestAnimationFrame(step); });
      ul.style.transition = 'stroke-dashoffset .5s'; ul.style.strokeDashoffset = 0; await new Promise(r => setTimeout(r, 500));
      pen.classList.remove('go'); pen.classList.add('away'); const stamp = $('#stamp', el); stamp.classList.add('on'); sfx.thump(); await new Promise(r => setTimeout(r, 600));
      btn.disabled = false; btn.textContent = '📕 Gập sách lại'; btn.classList.add('alt');
    };
  }

  /* ---------- máy lật trang ---------- */
  function run(mode, startPet) {
    return new Promise((resolve) => {
      const st = { zone: null, pick: null, cfg: startPet || null, name: '', role: null };
      const root_ = $('#s-intro'); PD.show('intro');
      root_.innerHTML = `<div class="bk-desk"><button class="cine-btn exit" id="bkExit">‹ Thoát</button><button class="cine-btn snd" id="bkSnd">${soundOn ? '🔊' : '🔇'}</button>
        <div class="bk-book" id="bk"><div class="bk-shadow"></div><div class="bk-stack" id="stack"></div></div><div class="bk-hint" id="hint"></div></div>`;
      const bk = $('#bk'), stack = $('#stack'), hint = $('#hint'); let pages = makePages(st, mode), idx = -1, cur = null, busy = false, cancelled = false;
      // nhạc: 'intro' từ bìa đến hết chọn bé (5 trang đầu), 'name' từ lúc đã chọn bé đến khi đặt tên/chọn nhà
      const tuneFor = (n) => (mode === 'guest' || n >= 5 ? 'name' : 'intro'); root.PDMusic.play(tuneFor(mode === 'guest' ? 0 : 0));
      $('#bkExit').onclick = () => { cancelled = true; root.PDMusic.stop(); PD.show('home'); resolve(null); };
      $('#bkSnd').onclick = (e) => { soundOn = !soundOn; PD.store.set('petduo.sound', soundOn); root.PDMusic.setOn(soundOn); e.currentTarget.textContent = soundOn ? '🔊' : '🔇'; };
      const ctl = { next() { go(idx + 1, 1); }, prev() { go(idx - 1, -1); }, setNext(on) { const n = cur && $('.pnext', cur); if (n) n.disabled = !on; }, closeBook };

      const leaf = (html, cover) => { const l = document.createElement('div'); l.className = 'leaf' + (cover ? ' cover' : ''); l.innerHTML = `<div class="face front">${html}<i class="shade"></i></div><div class="face back"><i class="shade"></i></div>`; return l; };
      function pageEl(i) {
        const p = pages[i], l = leaf(`<div class="pgin">${p.html()}</div><footer class="pgnav">${i > 0 ? '<button class="pprev" aria-label="Trang trước">‹</button>' : '<span></span>'}<span class="pno">${i + 1}/${pages.length}</span>${i < pages.length - 1 ? `<button class="pnext" aria-label="Lật trang">›</button>` : '<span></span>'}</footer>`);
        const pn = $('.pnext', l), pv = $('.pprev', l); if (pn) pn.onclick = () => ctl.next(); if (pv) pv.onclick = () => ctl.prev();
        if (p.mount) { const was = cur; cur = l; try { p.mount($('.pgin', l), ctl); } catch (e) { console.error(e); } cur = was; }
        if (pn && !p.next && !p.needs) pn.disabled = true; if (pn && p.needs) pn.disabled = !p.needs();
        return l;
      }

      /* lật trang mượt: Web Animations (nhấc nhẹ ở giữa, nghiêng chút, bóng đổ chạy theo), chạm thẳng GPU, không phụ thuộc timeout */
      async function flip(l, dir) {
        const a = dir > 0 ? 0 : -180, b = dir > 0 ? -180 : 0, sk = dir > 0 ? -2.2 : 2.2;
        if (!l.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) { l.classList.toggle('flipped', dir > 0); await new Promise(r => setTimeout(r, 400)); return; }
        l.style.transition = 'none';
        const an = l.animate([
          { transform: `rotateY(${a}deg)`, easing: 'cubic-bezier(.45,0,.75,.55)' },
          { transform: `translateZ(46px) rotateY(-90deg) skewY(${sk}deg)`, offset: .5, easing: 'cubic-bezier(.25,.45,.55,1)' },
          { transform: `rotateY(${b}deg)` }], { duration: 1100, fill: 'forwards' });
        l.querySelectorAll('.shade').forEach(x => x.animate([{ opacity: 0 }, { opacity: .45, offset: .5 }, { opacity: 0 }], { duration: 1100, easing: 'ease-in-out' }));
        try { await an.finished; } catch (e) { }
        l.classList.toggle('flipped', dir > 0); an.cancel(); l.style.transition = '';
      }
      const frames = (k) => new Promise(r => { const f = (i) => (i <= 0 ? r() : requestAnimationFrame(() => f(i - 1))); f(k); });
      async function go(n, dir) {
        if (busy || n < 0 || n >= pages.length || cancelled) return; busy = true; sfx.flip(); hint.textContent = '';
        const nl = pageEl(n); const old = cur;
        if (dir > 0) {
          // trang mới nằm sẵn bên dưới và được vẽ xong TRƯỚC khi trang cũ bắt đầu lật (tránh nháy hình/chữ)
          nl.style.zIndex = 1; stack.appendChild(nl); old.style.zIndex = 2; await frames(3); await flip(old, 1);
        } else {
          nl.style.zIndex = 3; nl.classList.add('flipped'); stack.appendChild(nl); await frames(3); await flip(nl, -1);
        }
        old && old.remove(); cur = nl; idx = n; busy = false; root.PDMusic.play(tuneFor(n)); scrollIntoView();
      }
      const scrollIntoView = () => { window.scrollTo(0, 0); };
      async function closeBook() {
        busy = true; const cv = leaf(coverHtml(), true); cv.classList.add('flipped'); cv.style.zIndex = 5; stack.appendChild(cv); await frames(2); sfx.flip(); await flip(cv, -1);
        await new Promise(r => setTimeout(r, 150)); sfx.shut(); bk.classList.add('closed'); await new Promise(r => setTimeout(r, 800));
        if (cancelled) return; busy = false;
        if (mode === 'guest') { PD.store.set('petduo.guestTutorialSeen', true); root_.innerHTML = ''; resolve({ done: true }); return; }
        homePick();
      }
      function coverHtml() { return `<div class="cov"><div class="cov-in"><div class="cov-pets"><div>${headSvg(P.defaultConfig('meo-ta', 2))}</div><div>${headSvg(P.defaultConfig('shiba', 0))}</div></div><h1>Chung Một Bé</h1><p>Câu chuyện nuôi thú cưng của hai người</p></div><i class="clasp"></i></div>`; }

      /* bìa sách + vuốt để mở */
      if (mode === 'guest') { idx = 0; cur = pageEl(0); stack.appendChild(cur); hint.innerHTML = ''; return; }
      const first = pageEl(0); first.style.zIndex = 1; stack.appendChild(first); idx = 0;
      const cover = leaf(coverHtml(), true); cover.style.zIndex = 4; stack.appendChild(cover); cur = first;
      hint.innerHTML = `<div class="swipe"><svg viewBox="0 0 90 40"><path d="M80 20 H14 M30 8 L14 20 L30 32" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg><i></i></div><b>Vuốt sang trái để mở sách</b><small>(hoặc chạm vào bìa)</small>`;
      let opened = false, drag = null;
      const openNow = () => { if (opened) return; opened = true; hint.innerHTML = ''; sfx.flip(); cover.style.transition = ''; flip(cover, 1).then(() => { cover.remove(); bk.classList.add('opened'); }); };
      cover.addEventListener('pointerdown', e => { if (opened) return; drag = { x: e.clientX, moved: false }; cover.setPointerCapture(e.pointerId); cover.style.transition = 'none'; });
      cover.addEventListener('pointermove', e => { if (!drag || opened) return; const dx = e.clientX - drag.x; if (dx < -4) drag.moved = true; const p = Math.max(0, Math.min(1, -dx / (bk.clientWidth * .7))); cover.style.transform = `rotateY(${-180 * p}deg)`; drag.p = p; });
      cover.addEventListener('pointerup', e => { if (!drag || opened) return; const p = drag.p || 0, moved = drag.moved; drag = null; cover.style.transition = ''; if (p > .3 || !moved) openNow(); else cover.style.transform = ''; });
      document.addEventListener('keydown', function kd(e) { if (!document.body.contains(bk)) { document.removeEventListener('keydown', kd); return; } if (e.key === 'ArrowRight') { if (!opened) openNow(); else if (!busy && cur && !$('.pnext', cur)?.disabled) ctl.next(); } if (e.key === 'ArrowLeft' && opened) ctl.prev(); });
      // vuốt trái/phải để lật trang (sau khi sách đã mở)
      let sx = null; bk.addEventListener('pointerdown', e => { if (opened && !e.target.closest('button,input,select')) sx = e.clientX; });
      bk.addEventListener('pointerup', e => { if (sx == null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) < 60 || busy) return; if (dx < 0) { const n = cur && $('.pnext', cur); if (n && !n.disabled) ctl.next(); } else if (idx > 0) ctl.prev(); });

      /* sau khi gập sách: chọn nhà rồi đón bé về */
      function homePick() {
        const free = (id) => { const it = C.BY_ID[id]; return !!it && it.free; };
        const pet = Object.assign({}, st.cfg, { name: st.name });
        root_.innerHTML = `<div class="bk-desk hp"><div class="hp-card card"><h2>Chọn nơi ở cho ${esc(st.name)}</h2><p class="sub">Chọn chủ đề, màu tường, sàn nhà và vài món đồ trang trí tặng sẵn. Sau này mua thêm đồ ở cửa hàng nhé!</p><div id="hpEd"></div><button class="btn big" id="hpGo">🏠 Đưa ${esc(st.name)} về nhà</button><button class="mini-link" id="hpBack">‹ Quay lại sổ</button></div></div>`;
        const home = Object.assign({}, PDCore.defaultHome());
        const ed = root.Shop.homeEditor({ home, equip: { wear: pet.wear, food: 'bowl_red', water: 'water_blue', toy: 'toy_ball' }, ownedFn: free, pet, onChange: () => {} });
        $('#hpEd', root_).appendChild(ed);
        $('#hpGo', root_).onclick = async () => { const b2 = $('#hpGo', root_); b2.disabled = true; sfx.yay(); const r = await PD.createRoom(pet, st.role, ed.getHome()); if (r && r.error) { PD.toast(r.error, 'bad', 4500); b2.disabled = false; } else resolve({ done: true }); };
        $('#hpBack', root_).onclick = () => { run(mode, startPet).then(resolve); };
      }
    });
  }
  const PDCore = root.PetCore;
  root.PDBook = { start: () => run('story'), guest: async (pet) => { if (PD.store.get('petduo.guestTutorialSeen', false)) return; await run('guest', pet); } };
})(typeof window !== 'undefined' ? window : globalThis);
