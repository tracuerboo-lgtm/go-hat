/* Cửa hàng · Tủ đồ · Chỉnh nhà · Nhiệm vụ · Mini game (giao diện) */
(function (root) {
  'use strict';
  const C = root.CATALOG, P = root.PETS, H = root.HOME;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const COIN = '<span class="coin"></span>';
  const COLORS = ['#e0524d', '#f28c3c', '#ffc94a', '#6cc57a', '#3b9bb5', '#8a6fd6', '#f4a6b8', '#ffffff', '#4a2c2a'];
  let S = null, PD = null, panel = null;
  const owned = (id) => { const it = C.BY_ID[id]; return !!it && (it.free || ((S.inv && S.inv[id]) || 0) > 0); };
  const count = (id) => (S.inv && S.inv[id]) || 0;
  const petCfg = (wear) => Object.assign({}, S.pet, { wear: wear || S.equip.wear });

  /* ---------- khung cửa sổ nổi ---------- */
  function openPanel(title, build, cls) {
    closePanel(); api.redraw = null;
    panel = document.createElement('div'); panel.className = 'modal';
    panel.innerHTML = `<div class="modal-card ${cls || ''}"><header><h2>${esc(title)}</h2><span class="wallet">${COIN}<b id="mCoins">${S.coins}</b></span><button class="icon-btn" id="mClose">✕</button></header><div class="modal-body" id="mBody"></div></div>`;
    document.body.appendChild(panel); $('#mClose', panel).onclick = closePanel; panel.addEventListener('pointerdown', e => { if (e.target === panel) closePanel(); });
    build($('#mBody', panel)); return panel;
  }
  function closePanel() { if (panel) { panel.remove(); panel = null; } if (api.onClose) api.onClose(); }
  const call = (route, body) => PD.call(route, body);
  async function act(route, body, okMsg) { const r = await call(route, body); if (r.error) PD.toast(r.error, 'bad'); else if (okMsg) PD.toast(okMsg, 'good'); return r; }

  /* ---------- xem trước ---------- */
  function wearPreview(slot, id, color) { const w = Object.assign({}, S.equip.wear); if (id) w[slot] = { id, c: color || '#e0524d' }; else delete w[slot]; return `<div class="thumb">${P.renderPet(petCfg(w), { view: (slot === 'body' || slot === 'back') ? 'full' : 'head', anim: false })}</div>`; }
  function itemArt(it) {
    if (it.cat === 'decor') return `<div class="thumb decor">${H.decorSvg(it.id)}</div>`;
    if (it.cat === 'wear') return wearPreview(it.slot, it.id, '#e0524d');
    if (it.cat === 'bowl') return `<div class="thumb">${H.bowlSvg(it.id, it.slot === 'water')}</div>`;
    if (it.cat === 'toy') return `<div class="thumb">${H.toySvg(it.id)}</div>`;
    return `<div class="thumb big">${{ pate: '🐟', snack_bone: '🦴', milk: '🥛' }[it.id] || '🎁'}</div>`;
  }

  /* ---------- CỬA HÀNG ---------- */
  const SHOP_TABS = [['decor', '🏠 Nhà'], ['wear', '👕 Quần áo'], ['bowl', '🥣 Bát'], ['toy', '🧸 Đồ chơi'], ['gift', '🎁 Quà']];
  function openShop(tab) {
    tab = tab || 'decor';
    openPanel('Cửa hàng', body => {
      const draw = () => {
        $('#mCoins', panel).textContent = S.coins;
        const items = C.items.filter(i => i.cat === tab && !i.drop);
        body.innerHTML = `<div class="tabs2">${SHOP_TABS.map(([k, n]) => `<button data-t="${k}" class="${k === tab ? 'on' : ''}">${n}</button>`).join('')}</div>
          <div class="grid-items">${items.map(it => {
            const have = owned(it.id), cons = it.consumable, afford = S.coins >= it.price;
            let btn;
            if (it.free) btn = `<button class="btn mini" disabled>Tặng sẵn</button>`;
            else if (have && !cons) btn = `<button class="btn mini alt" disabled>Đã có</button>`;
            else btn = `<button class="btn mini ${afford ? '' : 'poor'}" data-buy="${it.id}">${COIN}${it.price}</button>`;
            return `<div class="item">${itemArt(it)}<b>${esc(it.name)}</b>${it.desc ? `<small>${esc(it.desc)}</small>` : (it.slot && it.cat !== 'gift' ? `<small>${esc(slotName(it))}</small>` : '')}${cons ? `<small class="own">Đang có: ${count(it.id)}</small>` : ''}${btn}</div>`;
          }).join('')}</div>`;
        $$('[data-t]', body).forEach(b => b.onclick = () => { tab = b.dataset.t; draw(); });
        $$('[data-buy]', body).forEach(b => b.onclick = async () => { const r = await act('buy', { item: b.dataset.buy }, 'Đã mua! 🛍️'); if (!r.error) { PD.sfx && PD.sfx('buy'); } });
      };
      api.redraw = draw; draw();
    }, 'shop');
  }
  function slotName(it) { const f = (arr) => (arr.find(x => x[0] === it.slot) || [0, ''])[1]; return it.cat === 'decor' ? 'Ô: ' + f(C.DECOR_SLOTS) : it.cat === 'wear' ? 'Đeo: ' + f(C.WEAR_SLOTS) : it.cat === 'bowl' ? (it.slot === 'food' ? 'Bát ăn' : 'Bát nước') : ''; }

  /* ---------- TỦ ĐỒ ---------- */
  function openWardrobe(tab) {
    tab = tab || 'wear';
    let colors = {}; C.WEAR_SLOTS.forEach(([sl]) => { colors[sl] = (S.equip.wear[sl] && S.equip.wear[sl].c) || '#e0524d'; });
    openPanel('Tủ đồ của bé', body => {
      const draw = () => {
        $('#mCoins', panel).textContent = S.coins;
        const eq = S.equip;
        let inner = '';
        if (tab === 'wear') inner = C.WEAR_SLOTS.map(([sl, name]) => {
          const mine = C.items.filter(i => i.cat === 'wear' && i.slot === sl && owned(i.id)), cur = eq.wear[sl];
          return `<section><h4>${name}</h4><div class="row-items"><button class="chipi ${!cur ? 'on' : ''}" data-wear="${sl}" data-id="">Không</button>${mine.map(i => `<button class="chipi ${cur && cur.id === i.id ? 'on' : ''}" data-wear="${sl}" data-id="${i.id}">${wearPreview(sl, i.id, colors[sl])}<span>${esc(i.name)}</span></button>`).join('')}</div>
            <div class="swatches" data-sw="${sl}">${COLORS.map(c => `<i style="background:${c}" data-c="${c}" class="${colors[sl] === c ? 'on' : ''}"></i>`).join('')}</div></section>`;
        }).join('');
        else if (tab === 'bowl') inner = ['food', 'water'].map(k => `<section><h4>${k === 'food' ? 'Bát ăn' : 'Bát uống nước'}</h4><div class="row-items">${C.items.filter(i => i.cat === 'bowl' && i.slot === k && owned(i.id)).map(i => `<button class="chipi ${eq[k] === i.id ? 'on' : ''}" data-eq="${k}" data-id="${i.id}"><div class="thumb">${H.bowlSvg(i.id, k === 'water')}</div><span>${esc(i.name)}</span></button>`).join('')}</div></section>`).join('');
        else inner = `<section><h4>Đồ chơi đang dùng</h4><div class="row-items">${C.items.filter(i => i.cat === 'toy' && owned(i.id)).map(i => `<button class="chipi ${eq.toy === i.id ? 'on' : ''}" data-eq="toy" data-id="${i.id}"><div class="thumb">${H.toySvg(i.id)}</div><span>${esc(i.name)}${i.bonus ? ` (+${i.bonus} vui)` : ''}</span></button>`).join('')}</div></section>`;
        body.innerHTML = `<div class="wardrobe-top"><div class="prev">${P.renderPet(petCfg(), { anim: false })}</div></div>
          <div class="tabs2">${[['wear', '👕 Mặc đồ'], ['bowl', '🥣 Bát'], ['toy', '🧸 Đồ chơi']].map(([k, n]) => `<button data-t="${k}" class="${k === tab ? 'on' : ''}">${n}</button>`).join('')}</div>${inner}
          <p class="hint">Chưa có món? Ghé <a href="#" id="toShop">cửa hàng</a> nhé.</p>`;
        $$('[data-t]', body).forEach(b => b.onclick = () => { tab = b.dataset.t; draw(); });
        $$('[data-wear]', body).forEach(b => b.onclick = async () => { const sl = b.dataset.wear; await act('equip', { kind: 'wear', slot: sl, id: b.dataset.id || null, color: colors[sl] }); });
        $$('[data-sw] i', body).forEach(i => i.onclick = async () => { const sl = i.parentNode.dataset.sw; colors[sl] = i.dataset.c; const cur = S.equip.wear[sl]; if (cur) await act('equip', { kind: 'wear', slot: sl, id: cur.id, color: colors[sl] }); else draw(); });
        $$('[data-eq]', body).forEach(b => b.onclick = async () => { await act('equip', { kind: b.dataset.eq, id: b.dataset.id }); });
        const ts = $('#toShop', body); if (ts) ts.onclick = (e) => { e.preventDefault(); openShop(tab === 'bowl' ? 'bowl' : tab === 'toy' ? 'toy' : 'wear'); };
      };
      api.redraw = draw; draw();
    }, 'wardrobe');
  }

  /* ---------- CHỈNH NHÀ (dùng cả trước khi vào nuôi) ---------- */
  function homeEditor(opts) {
    // opts: {home, equip, ownedFn, pet, onChange}
    const h = JSON.parse(JSON.stringify(opts.home)), own = opts.ownedFn;
    const el = document.createElement('div'); el.className = 'home-editor';
    el.innerHTML = `<div class="hprev"><div class="scene" data-phase="day" id="hpScene"></div></div>
      <div class="hpopts">
      <section><h4>Chủ đề</h4><div class="theme-grid">${C.THEMES.map(t => `<button data-theme="${t.id}"><span class="tdots">${['fl1', 'base', 'curtain'].map(k => `<i style="background:${H.THEME[t.id][k]}"></i>`).join('')}</span><b>${esc(t.name)}</b><small>${esc(t.desc)}</small></button>`).join('')}</div></section>
      <section><h4>Màu tường</h4><div class="swatches" id="hpWall">${C.WALL_COLORS.map(c => `<i style="background:${c}" data-c="${c}"></i>`).join('')}</div></section>
      <section><h4>Sàn nhà</h4><div class="row-items" id="hpFloor">${C.FLOORS.map(([k, n]) => `<button class="chipi" data-fl="${k}">${n}</button>`).join('')}</div></section>
      <section><h4>Đồ trang trí</h4><div class="slots" id="hpSlots">${C.DECOR_SLOTS.map(([sl, name]) => `<label><span>${name}</span><select data-slot="${sl}"><option value="">Để trống</option>${C.items.filter(i => i.cat === 'decor' && i.slot === sl && own(i.id)).map(i => `<option value="${i.id}">${esc(i.name)}</option>`).join('')}</select></label>`).join('')}</div></section></div>`;
    const scene = $('#hpScene', el);
    const render = () => {
      if (!scene.dataset.m) { const r = H.mount(scene, h, opts.equip); scene.dataset.m = 1; r.art.innerHTML = P.renderPet(opts.pet, { anim: false }); r.art.querySelector('svg').setAttribute('class', 'pet static ex-happy'); const bub = scene.querySelector('#bubble'); bub && bub.remove(); const c = scene.querySelector('#conn'); c && c.remove(); }
      else H.refresh(scene, h, opts.equip);
      $$('[data-theme]', el).forEach(b => b.classList.toggle('on', b.dataset.theme === h.theme));
      $$('#hpWall i', el).forEach(i => i.classList.toggle('on', i.dataset.c === h.wall));
      $$('[data-fl]', el).forEach(b => b.classList.toggle('on', b.dataset.fl === h.floor));
      $$('[data-slot]', el).forEach(s => { s.value = h.slots[s.dataset.slot] || ''; });
      opts.onChange && opts.onChange(h);
    };
    $$('[data-theme]', el).forEach(b => b.onclick = () => { h.theme = b.dataset.theme; render(); });
    $$('#hpWall i', el).forEach(i => i.onclick = () => { h.wall = i.dataset.c; render(); });
    $$('[data-fl]', el).forEach(b => b.onclick = () => { h.floor = b.dataset.fl; render(); });
    $$('[data-slot]', el).forEach(s => s.onchange = () => { h.slots[s.dataset.slot] = s.value || null; render(); });
    render(); el.getHome = () => h; return el;
  }
  function openHome() {
    openPanel('Chỉnh nhà cho bé', body => {
      const ed = homeEditor({ home: S.home, equip: S.equip, ownedFn: owned, pet: petCfg() });
      body.appendChild(ed);
      const b = document.createElement('button'); b.className = 'btn big'; b.textContent = '💾 Lưu nhà mới'; b.onclick = async () => { const r = await act('home', { home: ed.getHome() }, 'Nhà mới xinh quá! 🏠'); if (!r.error) closePanel(); }; body.appendChild(b);
      const p = document.createElement('p'); p.className = 'hint'; p.innerHTML = 'Muốn thêm đồ? Ghé <a href="#">cửa hàng</a> nhé.'; p.querySelector('a').onclick = (e) => { e.preventDefault(); openShop('decor'); }; body.appendChild(p);
    }, 'homed');
  }

  /* ---------- NHIỆM VỤ ---------- */
  function openMissions(startTab) {
    let tab = startTab || 'day';
    openPanel('Nhiệm vụ', body => {
      const draw = () => {
        $('#mCoins', panel).textContent = S.coins;
        const claimN = (S.goals || []).filter(g => g.progress >= g.target && !g.claimed).length, dayN = S.missions.filter(m => m.progress >= m.target && !m.claimed).length;
        const tabs = `<div class="tabs2">${[['day', '📋 Hôm nay', dayN], ['goal', '🏆 Hành trình', claimN]].map(([k, n, c]) => `<button data-t="${k}" class="${k === tab ? 'on' : ''}">${n}${c ? ` <i class="dotn">${c}</i>` : ''}</button>`).join('')}</div>`;
        let inner;
        if (tab === 'day') {
          inner = `<p class="hint">Nhiệm vụ làm mới mỗi ngày. Hai người cùng làm, xu chung nhé!</p>` + S.missions.map(m => {
            const done = m.progress >= m.target, role = m.role === 'tummy' ? '🍖 Quản gia bụng' : m.role === 'heart' ? '💗 Bạn đồng hành' : '🤝 Cả hai';
            return `<div class="mission ${m.claimed ? 'claimed' : ''}"><div><b>${esc(m.label)}</b><small>${role}</small><div class="bar"><i style="width:${m.progress / m.target * 100}%"></i></div></div><div class="mr"><span>${m.progress}/${m.target}</span>${m.claimed ? '<em>Đã nhận ✔</em>' : `<button class="btn mini ${done ? '' : 'alt'}" ${done ? '' : 'disabled'} data-claim="${m.id}">${COIN}${m.reward}</button>`}</div></div>`;
          }).join('') + `<p class="hint">Xu từ mini game hôm nay: ${S.gameCoins}/${S.gameCap}</p>`;
        } else {
          const G = (S.goals || []).slice(), rank = g => (g.claimed ? 2 : g.progress >= g.target ? 0 : 1);
          G.sort((a, b) => rank(a) - rank(b));
          const doneN = G.filter(g => g.claimed).length;
          inner = `<p class="hint">Nhiệm vụ hành trình không reset: làm dần trong suốt quá trình nuôi bé. Đã xong <b>${doneN}/${G.length}</b>.</p>` + G.map(g => {
            const done = g.progress >= g.target;
            return `<div class="mission goal ${g.claimed ? 'claimed' : ''} ${done && !g.claimed ? 'ready' : ''}"><div><b>${esc(g.label)}</b>${g.toy ? '<small class="toytag">🧸 Thưởng thêm đồ chơi hiếm</small>' : ''}<div class="bar"><i style="width:${g.progress / g.target * 100}%"></i></div></div><div class="mr"><span>${g.progress}/${g.target}</span>${g.claimed ? '<em>Đã nhận ✔</em>' : `<button class="btn mini ${done ? '' : 'alt'}" ${done ? '' : 'disabled'} data-goal="${g.id}">${COIN}${g.reward}</button>`}</div></div>`;
          }).join('');
        }
        body.innerHTML = tabs + inner;
        $$('[data-t]', body).forEach(b => b.onclick = () => { tab = b.dataset.t; draw(); });
        $$('[data-claim]', body).forEach(b => b.onclick = async () => { const r = await act('claim', { mission: b.dataset.claim }); if (!r.error) PD.toast(`+${r.coins} xu! 🎯`, 'good'); });
        $$('[data-goal]', body).forEach(b => b.onclick = async () => { const r = await act('goal', { goal: b.dataset.goal }); if (!r.error) { PD.sfx && PD.sfx('coin'); PD.toast(`+${r.coins} xu! 🏆${r.toy ? ' Nhận thêm đồ chơi hiếm: ' + ((C.BY_ID[r.toy] || {}).name || '') + '!' : ''}`, 'good', 4200); } });
      };
      api.redraw = draw; draw();
    }, 'missions');
  }

  /* ---------- MINI GAME ---------- */
  function openGames() {
    openPanel('Mini game kiếm xu', body => {
      const left = S.gameCap - S.gameCoins;
      body.innerHTML = `<p class="hint">Xu mini game hôm nay: <b>${S.gameCoins}/${S.gameCap}</b>${left <= 0 ? ' — đã đủ cho hôm nay, vẫn chơi vui được nhé!' : ''}</p>` +
        Object.entries(C.GAMES).map(([id, g]) => `<button class="gamecard" data-g="${id}"><b>${{ catch: '🍪', memory: '🃏', whack: '🐭' }[id]} ${esc(g.name)}</b><small>${{ catch: 'Kéo ngang để bé hứng bánh quy rơi, tránh ớt cay. 30 giây.', memory: 'Lật thẻ tìm các đôi thú cưng giống nhau. Càng nhanh càng nhiều xu.', whack: 'Chạm vào chuột nghịch ngợm trước khi nó chạy mất. 30 giây.' }[id]}</small><span>Tối đa ${g.max} xu/ván</span></button>`).join('');
      $$('[data-g]', body).forEach(b => b.onclick = () => { const id = b.dataset.g; closePanel(); root.Games.start(id, { pet: petCfg(), drops: C.items.filter(i => i.drop && !owned(i.id)).map(i => i.id), left: Math.max(0, S.gameCap - S.gameCoins), onDone: async (score, toy) => { const r = await call('game', { game: id, score, toy }); if (r.error) PD.toast(r.error, 'bad'); else PD.toast(`Được ${score} điểm → +${r.coins} xu! 🎮${r.capped ? ' (đủ trần hôm nay)' : ''}${toy ? ' Có thêm đồ chơi mới trong kho!' : ''}`, 'good', 4200); } }); });
    }, 'games');
  }

  /* ---------- đồng bộ khi trạng thái đổi ---------- */
  function onState(st) { S = st; if (panel) { const c = $('#mCoins', panel); if (c) c.textContent = st.coins; if (api.redraw) api.redraw(); } }
  const api = { init(pd, st) { PD = pd; S = st; }, onState, openShop, openWardrobe, openHome, openMissions, openGames, closePanel, homeEditor, redraw: null, onClose: null };
  root.Shop = api;
})(typeof window !== 'undefined' ? window : globalThis);
