/* Tranh toàn trang cho quyển sách mở đầu — phong cách sách vải/giấy thủ công:
   cảnh phẳng pastel, viền mảnh tối màu, nhân vật là hình dán cắt rời (viền trắng + bóng nhẹ), biển tên cắm cọc. */
(function (root) {
  'use strict';
  const P = root.PETS;
  const O = '#35303f';
  const L = (w) => `stroke="${O}" stroke-width="${w || 2.4}" stroke-linejoin="round" stroke-linecap="round"`;
  const FONT = 'font-family="Baloo 2, Nunito, Segoe UI, sans-serif" font-weight="800"';
  const DEFS = `<filter id="stk" x="-15%" y="-15%" width="130%" height="130%"><feMorphology in="SourceAlpha" operator="dilate" radius="3.4" result="d"/><feFlood flood-color="#fff"/><feComposite in2="d" operator="in" result="w"/><feDropShadow in="w" dx="0" dy="3" stdDeviation="2.2" flood-color="#3a1f3a" flood-opacity=".38" result="sh"/><feMerge><feMergeNode in="sh"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
  const wrap = (inner) => `<svg class="scn-svg" viewBox="0 0 470 700" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"><defs>${DEFS}</defs>${inner}</svg>`;
  const stk = (inner) => `<g filter="url(#stk)">${inner}</g>`;
  const f1 = (n) => Math.round(n * 10) / 10;

  /* ---- nhân vật (hình dán) ---- */
  const OWNER = `<svg viewBox="0 0 120 220" xmlns="http://www.w3.org/2000/svg"><ellipse cx="64" cy="206" rx="34" ry="8" fill="#3a1f3a" opacity=".25"/>
    <rect x="52" y="124" width="16" height="64" rx="8" fill="#39376e" ${L(3.5)}/><ellipse cx="60" cy="194" rx="16" ry="8" fill="#fff" ${L(3.5)}/>
    <rect x="22" y="86" width="28" height="46" rx="11" fill="#3fb8b0" ${L(3.5)}/>
    <path d="M38 98 Q38 80 60 80 Q84 80 84 100 L84 138 Q60 146 38 138Z" fill="#f2a03d" ${L(3.5)}/>
    <rect x="58" y="124" width="16" height="64" rx="8" fill="#4a4890" ${L(3.5)}/><ellipse cx="68" cy="194" rx="16" ry="8" fill="#fff" ${L(3.5)}/>
    <rect x="56" y="90" width="12" height="40" rx="6" fill="#f2a03d" ${L(3.5)}/><circle cx="62" cy="132" r="7" fill="#ffd7b5" ${L(3)}/>
    <circle cx="64" cy="56" r="27" fill="#ffd7b5" ${L(3.5)}/><path d="M36 56 Q34 26 66 25 Q94 27 92 56 Q82 40 64 41 Q46 41 36 56Z" fill="#3a2a3a" ${L(3.5)}/><circle cx="44" cy="28" r="10" fill="#3a2a3a" ${L(3.5)}/>
    <ellipse cx="76" cy="60" rx="3.2" ry="4.2" fill="#231a1d"/><circle cx="77" cy="58.5" r="1.2" fill="#fff"/><ellipse cx="80" cy="69" rx="5" ry="3" fill="#ff8aa0" opacity=".55"/><path d="M72 70 Q78 76 85 69" stroke="#231a1d" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`;
  const KEEPER = `<svg viewBox="0 0 140 190" xmlns="http://www.w3.org/2000/svg">
    <path d="M26 190 Q26 112 70 104 Q114 112 114 190Z" fill="#efe6f6" ${L(3.5)}/><path d="M44 190 L48 122 Q70 132 92 122 L96 190Z" fill="#3fb8b0" ${L(3.5)}/><circle cx="70" cy="160" r="9" fill="#2a8f89"/><circle cx="64" cy="154" r="2.6" fill="#fff"/><circle cx="70" cy="152" r="2.6" fill="#fff"/><circle cx="76" cy="154" r="2.6" fill="#fff"/>
    <rect x="22" y="118" width="14" height="48" rx="7" fill="#efe6f6" ${L(3.5)}/><rect x="104" y="98" width="14" height="48" rx="7" fill="#efe6f6" ${L(3.5)} transform="rotate(-12 111 126)"/><circle cx="108" cy="96" r="8" fill="#f3cba5" ${L(3)}/>
    <circle cx="70" cy="70" r="33" fill="#f3cba5" ${L(3.5)}/><path d="M38 66 Q36 32 70 31 Q104 32 102 66 Q92 46 70 46 Q48 46 38 66Z" fill="#8a7a8a" ${L(3.5)}/><circle cx="70" cy="26" r="15" fill="#8a7a8a" ${L(3.5)}/>
    <circle cx="57" cy="73" r="10" fill="rgba(255,255,255,.55)" ${L(3)}/><circle cx="83" cy="73" r="10" fill="rgba(255,255,255,.55)" ${L(3)}/><path d="M67 73 H73" ${L(3)}/><circle cx="57" cy="74" r="3" fill="#231a1d"/><circle cx="83" cy="74" r="3" fill="#231a1d"/>
    <ellipse cx="46" cy="86" rx="6" ry="4" fill="#ff8aa0" opacity=".5"/><ellipse cx="94" cy="86" rx="6" ry="4" fill="#ff8aa0" opacity=".5"/><path d="M60 90 Q70 100 80 90" stroke="#231a1d" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`;
  const person = (str, x, y, w, aspect) => stk(str.replace(/^<svg /, `<svg x="${x}" y="${y}" width="${w}" height="${f1(w * aspect)}" `));
  const owner = (x, y, w, recolor) => person(recolor ? OWNER.replace('#f2a03d', recolor) : OWNER, x, y, w, 220 / 120);
  const keeper = (x, y, w) => person(KEEPER, x, y, w, 190 / 140);
  const pet = (breed, ci, x, y, w, ex, wear) => { const cfg = P.defaultConfig(breed, ci); if (wear) cfg.wear = wear; return stk(P.renderPet(cfg, { anim: false }).replace(/^<svg class="pet[^"]*"/, `<svg class="pet static ${ex || 'ex-happy'}" x="${x}" y="${y}" width="${w}" height="${f1(w * .8)}"`)); };
  const petC = (cfg, x, y, w, ex) => stk(P.renderPet(cfg, { anim: false }).replace(/^<svg class="pet[^"]*"/, `<svg class="pet static ${ex || 'ex-happy'}" x="${x}" y="${y}" width="${w}" height="${f1(w * .8)}"`));
  const head = (breed, ci, x, y, w) => stk(P.renderPet(P.defaultConfig(breed, ci), { view: 'head', anim: false }).replace(/^<svg class="pet[^"]*"/, `<svg class="pet static ex-happy" x="${x}" y="${y}" width="${w}" height="${f1(w * .76)}"`));

  /* ---- đồ vật cảnh ---- */
  const cloud = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 34 Q-6 12 18 12 Q24 -10 50 2 Q70 -8 78 16 Q100 14 98 34Z" fill="#fff" ${L()}/></g>`;
  const palm = (x, y, s, flip) => `<g transform="translate(${x} ${y}) scale(${(flip ? -1 : 1) * s} ${s})"><path d="M-7 130 Q0 66 5 0 L14 0 Q12 66 17 130Z" fill="#a56f4f" ${L()}/>${[[-85, '#2d8a92'], [-50, '#3aa59c'], [-15, '#2d8a92'], [22, '#3aa59c'], [58, '#2d8a92'], [92, '#3aa59c']].map(([a, f]) => `<path transform="rotate(${a} 9 2)" d="M9 2 C32 -30 86 -36 124 -6 C88 -12 56 -2 9 2Z" fill="${f}" ${L()}/>`).join('')}</g>`;
  const bush = (x, y, s, f) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 40 Q-4 14 20 16 Q24 -6 48 4 Q70 -4 76 20 Q98 16 96 40Z" fill="${f || '#4bb08f'}" ${L()}/><path d="M26 34 q4 -10 12 -8 M56 34 q4 -10 12 -8" stroke="${O}" stroke-width="2" fill="none" opacity=".35"/></g>`;
  const tree = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-6" y="40" width="12" height="46" fill="#a56f4f" ${L()}/><circle cx="0" cy="22" r="34" fill="#5cc0a0" ${L()}/><circle cx="-18" cy="34" r="20" fill="#4bb08f" ${L()}/><circle cx="16" cy="30" r="22" fill="#4bb08f" ${L()}/></g>`;
  const building = (x, y, w, h, f) => { let wins = ''; for (let r = 0; r < Math.floor((h - 30) / 44); r++) for (let c = 0; c < Math.floor((w - 12) / 34); c++) wins += `<rect x="${x + 12 + c * 34}" y="${y + 18 + r * 44}" width="20" height="28" rx="3" fill="#fff6d8" ${L(2)}/>`; return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${L()}/>${wins}`; };
  const sign = (x, y, w, h, t, fs, post) => `<g><rect x="${x + w / 2 - 5}" y="${y + h - 2}" width="10" height="${post == null ? 26 : post}" fill="#a56f4f" ${L()}/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="#fffaf0" ${L(3)}/><rect x="${x + 4}" y="${y + 4}" width="${w - 8}" height="${h - 8}" rx="6" fill="none" ${L(1.5)} opacity=".5"/><text x="${x + w / 2}" y="${f1(y + h / 2 + fs * .36)}" text-anchor="middle" ${FONT} font-size="${fs}" fill="${O}">${t}</text></g>`;
  const flowers = (x, y) => [[0, '#f4a6b8'], [20, '#ffd24d'], [40, '#fff']].map(([dx, f], i) => `<g transform="translate(${x + dx} ${y - (i % 2) * 6})"><path d="M0 0 V18" ${L(2)}/>${[0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-6" rx="4.5" ry="6" fill="${f}" ${L(1.6)} transform="rotate(${a})"/>`).join('')}<circle r="3.4" fill="#ffd24d" ${L(1.4)}/></g>`).join('');
  const grass = (y, h, f1c, f2c) => `<rect x="0" y="${y}" width="470" height="${h}" fill="${f1c}" ${L()}/><path d="M0 ${y + 40} Q120 ${y + 20} 240 ${y + 44} T470 ${y + 30}" fill="none" stroke="${f2c}" stroke-width="3" opacity=".5"/>`;
  const shopBuilding = (x, y, w) => { const k = w / 220; return `<g transform="translate(${x} ${y}) scale(${k})"><rect x="0" y="36" width="220" height="190" fill="#fff3dc" ${L()}/><rect x="0" y="170" width="220" height="56" fill="#e8b890" ${L()}/>${[0, 55, 110, 165].map(i => `<path d="M${i} 36 h55 v34 q-27.5 14 -55 0Z" fill="${(i / 55) % 2 ? '#fff' : '#2f8f9b'}" ${L(2.4)}/>`).join('')}<rect x="14" y="92" width="86" height="64" rx="8" fill="#ffe6a8" ${L()}/>${'' /* cửa sổ: hình thú dán bên trong */}<rect x="130" y="84" width="66" height="142" rx="8" fill="#2f8f9b" ${L()}/><rect x="138" y="92" width="50" height="134" rx="5" fill="#3aa59c" ${L(2)}/><circle cx="163" cy="122" r="14" fill="#ffe6a8" ${L(2.4)}/><circle cx="184" cy="170" r="4" fill="#ffd24d" ${L(2)}/><rect x="6" y="156" width="98" height="10" rx="3" fill="#a56f4f" ${L()}/><rect x="40" y="0" width="140" height="36" rx="9" fill="#7a5a9a" ${L()}/><text x="110" y="25" text-anchor="middle" ${FONT} font-size="17" fill="#fff3c4">TIỆM THÚ CƯNG</text></g>`; };

  /* ================== CÁC TRANG ================== */
  const S = {};
  S.street = () => wrap(`<rect width="470" height="700" fill="#d6ecf3"/><circle cx="388" cy="96" r="34" fill="#ffe7a0" ${L()}/>${cloud(34, 66, 1)}${cloud(196, 138, .8)}${cloud(318, 34, .7)}
    <path d="M0 330 Q90 262 180 316 T360 306 T470 290 V420 H0Z" fill="#c9e8d6" ${L()}/>${building(8, 196, 112, 170, '#f6cdd6')}${building(126, 164, 100, 202, '#fbe5a6')}${building(232, 222, 100, 144, '#d9cff0')}${tree(430, 300, 1)}${tree(358, 316, .8)}
    <rect y="366" width="470" height="334" fill="#f3e7d1" ${L()}/><path d="M-20 700 C60 600 190 650 220 548 S320 470 350 452 L420 462 C360 530 310 570 300 630 C284 690 130 728 0 724Z" fill="#fff7e6" ${L()}/>
    ${shopBuilding(250, 214, 210)}${stk(head('meo-ta', 2, 276, 330, 70))}${stk(head('shiba', 0, 330, 328, 76))}${palm(60, 424, 1.1)}${bush(200, 380, .9)}${bush(30, 560, 1.1, '#5cc0a0')}${flowers(380, 520)}${flowers(80, 660)}
    <g fill="#e8d8bc" ${L(1.6)}><ellipse cx="150" cy="620" rx="9" ry="6"/><ellipse cx="176" cy="600" rx="9" ry="6"/><ellipse cx="206" cy="584" rx="9" ry="6"/><ellipse cx="232" cy="566" rx="9" ry="6"/></g>${owner(86, 452, 96)}`);
  S.think = () => wrap(`<rect width="470" height="700" fill="#f7e0d0"/><g fill="#fff" opacity=".6">${Array.from({ length: 80 }, (_, i) => `<circle cx="${(i % 10) * 50 + 18 + (Math.floor(i / 10) % 2) * 22}" cy="${Math.floor(i / 10) * 50 + 14}" r="3"/>`).join('')}</g>
    <rect y="500" width="470" height="200" fill="#e8c58a" ${L()}/><path d="M0 560 H470 M0 620 H470 M0 680 H470" stroke="#a56f4f" stroke-width="2" opacity=".35"/>
    <g transform="translate(290 90)"><rect x="0" y="0" width="150" height="190" rx="10" fill="#e8a95e" ${L()}/><rect x="10" y="10" width="130" height="170" fill="#bfe3f0" ${L()}/><rect x="70" y="10" width="10" height="170" fill="#e8a95e" ${L()}/><rect x="10" y="85" width="130" height="10" fill="#e8a95e" ${L()}/><circle cx="108" cy="46" r="16" fill="#ffe7a0" ${L()}/>${cloud(24, 30, .5)}</g>
    <path d="M280 90 H470 V300 H280Z" fill="none"/><path d="M270 80 H300 Q292 180 304 290 H270Z M470 80 H440 Q448 180 436 290 H470Z" fill="#f4a6b8" ${L()}/>
    <ellipse cx="170" cy="640" rx="130" ry="30" fill="#f2a64d" ${L()}/><ellipse cx="170" cy="640" rx="100" ry="20" fill="#ffe9a8" ${L(1.6)}/>${owner(100, 390, 130)}
    <g><circle cx="150" cy="360" r="9" fill="#fff" ${L()}/><circle cx="130" cy="336" r="14" fill="#fff" ${L()}/><path d="M18 150 Q10 70 80 60 Q100 20 170 32 Q250 10 280 60 Q344 80 330 150 Q340 230 270 250 Q240 290 180 280 Q110 300 70 250 Q8 240 18 150Z" fill="#fff" ${L(3)}/></g>
    ${pet('meo-ta', 2, 40, 100, 120)}${pet('shiba', 0, 170, 110, 130)}${bush(370, 560, 1.2, '#5cc0a0')}`);
  S.shopfront = () => wrap(`<rect width="470" height="700" fill="#d6ecf3"/>${cloud(40, 40, 1)}${cloud(300, 80, .8)}<path d="M0 330 Q100 260 200 320 T400 300 L470 300 V420 H0Z" fill="#c9e8d6" ${L()}/>
    <rect y="470" width="470" height="230" fill="#f3e7d1" ${L()}/><path d="M60 700 C110 640 170 600 200 560 L330 560 C320 620 290 660 300 700Z" fill="#fff7e6" ${L()}/>
    ${shopBuilding(20, 120, 430)}
    <g clip-path="url(#wc)"><clipPath id="wc"><rect x="48" y="304" width="172" height="130" rx="10"/></clipPath></g>
    ${pet('meo-ta', 2, 52, 322, 98)}${pet('shiba', 0, 126, 320, 98)}<rect x="48" y="304" width="172" height="130" rx="10" fill="#fff" opacity=".28"/><path d="M60 304 L110 304 L70 434 L48 434 L48 380Z" fill="#fff" opacity=".28"/>
    ${palm(442, 400, 1.2, true)}${bush(10, 470, 1.1, '#5cc0a0')}${flowers(60, 570)}${owner(310, 440, 120)}
    <g transform="translate(246 346)"><path d="M0 0 q20 -14 40 0 v18 h-40Z" fill="#ffd24d" ${L()}/><circle cx="20" cy="22" r="5" fill="#ffd24d" ${L(2)}/></g>${sign(300, 40, 150, 40, 'Leng keng!', 20)}`);
  S.hall = () => wrap(`<rect width="470" height="700" fill="#cfe9e4"/><g>${Array.from({ length: 10 }, (_, i) => `<rect x="${i * 50}" y="0" width="25" height="470" fill="#bfe0da"/>`).join('')}</g>
    <rect y="470" width="470" height="30" fill="#e8c58a" ${L()}/><rect y="500" width="470" height="200" fill="#f2d9a0" ${L()}/><path d="M0 560 H470 M0 620 H470 M0 680 H470" stroke="#d9b574" stroke-width="2"/>
    <g transform="translate(120 36)"><rect x="0" y="0" width="230" height="52" rx="10" fill="#7a5a9a" ${L(3)}/><text x="115" y="35" text-anchor="middle" ${FONT} font-size="22" fill="#fff3c4">Tiệm Thú Cưng Bé Nhỏ</text></g>
    <path d="M30 560 V360 Q30 250 115 250 Q200 250 200 360 V560Z" fill="#ffe3b0" ${L(3)}/><path d="M270 560 V360 Q270 250 355 250 Q440 250 440 360 V560Z" fill="#d9e6ff" ${L(3)}/>
    ${pet('shiba', 0, 40, 430, 150)}${pet('meo-ta', 2, 280, 430, 150)}
    <rect x="170" y="470" width="130" height="90" rx="10" fill="#c98f6a" ${L(3)}/>${keeper(186, 340, 100)}
    ${sign(40, 590, 130, 42, 'Khu Chó', 22)}${sign(300, 590, 130, 42, 'Khu Mèo', 22)}<g fill="#e8a95e" ${L(2)}>${[60, 350].map(x => `<circle cx="${x + 55}" cy="236" r="0"/>`).join('')}</g>`);
  S.cages = (zone) => wrap(`<rect width="470" height="700" fill="${zone === 'cat' ? '#e2d6f5' : '#d8efd0'}"/><g opacity=".5">${Array.from({ length: 10 }, (_, i) => `<rect x="${i * 50}" y="0" width="25" height="640" fill="${zone === 'cat' ? '#d2c4ee' : '#c8e6bd'}"/>`).join('')}</g>
    <rect y="640" width="470" height="60" fill="#e8c58a" ${L()}/>${sign(110, 20, 250, 48, zone === 'cat' ? 'Khu Mèo' : 'Khu Chó', 26, 0)}${palm(26, 90, .7)}${palm(448, 90, .7, true)}`);
  S.how1 = (cfg) => wrap(`<rect width="470" height="700" fill="#d6ecf3"/>${cloud(40, 70, 1)}${cloud(320, 120, .8)}<path d="M0 360 Q100 300 220 350 T470 330 V460 H0Z" fill="#c9e8d6" ${L()}/>${grass(430, 270, '#bfe6a8', '#7fc27a')}${tree(60, 330, 1.3)}${tree(420, 340, 1.1)}
    ${owner(40, 360, 110)}${owner(316, 360, 110, '#3b9bb5')}${petC(cfg, 150, 430, 170)}${flowers(60, 640)}${flowers(360, 650)}
    <path d="M235 380 C220 350 180 360 190 392 C196 410 235 430 235 430 C235 430 274 410 280 392 C290 360 250 350 235 380Z" fill="#f4a6b8" ${L()}/>${sign(110, 560, 250, 50, 'Hai người, một bé', 22, 0)}`);
  S.how2 = (cfg) => wrap(`<rect width="470" height="700" fill="#f7e0d0"/>${grass(470, 230, '#bfe6a8', '#7fc27a')}${cloud(40, 70, 1)}${cloud(300, 100, .9)}
    <g transform="translate(34 190)"><rect x="0" y="0" width="170" height="60" rx="12" fill="#fff" ${L(3)}/><text x="85" y="26" text-anchor="middle" ${FONT} font-size="17" fill="${O}">Quản gia bụng</text><text x="85" y="46" text-anchor="middle" ${FONT} font-size="13" fill="#7b6a7c">ăn · uống · tắm</text><rect x="75" y="58" width="20" height="130" fill="#a56f4f" ${L()}/></g>
    <g transform="translate(266 190)"><rect x="0" y="0" width="170" height="60" rx="12" fill="#fff" ${L(3)}/><text x="85" y="26" text-anchor="middle" ${FONT} font-size="17" fill="${O}">Bạn đồng hành</text><text x="85" y="46" text-anchor="middle" ${FONT} font-size="13" fill="#7b6a7c">chơi · ôm · ngủ</text><rect x="75" y="58" width="20" height="130" fill="#a56f4f" ${L()}/></g>
    <g transform="translate(50 330)"><path d="M0 40 H110 L96 100 H14Z" fill="#e0524d" ${L()}/><ellipse cx="55" cy="40" rx="55" ry="14" fill="#c63f3b" ${L()}/><circle cx="35" cy="36" r="6" fill="#8a5a2c"/><circle cx="58" cy="40" r="6" fill="#9a6a38"/><circle cx="78" cy="36" r="6" fill="#8a5a2c"/></g>
    <g transform="translate(300 320)"><circle cx="60" cy="60" r="46" fill="#f4a6b8" ${L()}/><path d="M60 92 C26 66 28 38 46 36 C54 35 60 42 60 46 C60 42 66 35 74 36 C92 38 94 66 60 92Z" fill="#fff" ${L(2.4)}/></g>
    ${petC(cfg, 140, 470, 190)}${sign(90, 600, 290, 48, 'Mỗi người một vai', 22, 0)}${flowers(30, 660)}${flowers(400, 660)}`);
  S.how3 = (cfg) => wrap(`<rect width="470" height="700" fill="#fbe9c8"/><g opacity=".5">${Array.from({ length: 10 }, (_, i) => `<rect x="${i * 50}" y="0" width="25" height="470" fill="#f6dcae"/>`).join('')}</g><rect y="470" width="470" height="230" fill="#e8c58a" ${L()}/>
    <rect x="20" y="130" width="430" height="14" rx="4" fill="#a56f4f" ${L()}/><rect x="20" y="280" width="430" height="14" rx="4" fill="#a56f4f" ${L()}/>
    ${[[40, '#e0524d'], [150, '#3b9bb5'], [260, '#f4c542'], [360, '#8a6fd6']].map(([x, c], i) => `<g transform="translate(${x} ${i % 2 ? 60 : 56})"><rect x="0" y="20" width="72" height="54" rx="10" fill="${c}" ${L()}/><circle cx="36" cy="14" r="14" fill="${c}" ${L()}/></g>`).join('')}
    ${[[50, 214], [200, 200], [330, 216]].map(([x, y], i) => `<g transform="translate(${x} ${y})">${[`<path d="M0 30 H70 L62 66 H8Z" fill="#8fd6f5" ${L()}/>`, `<circle cx="36" cy="36" r="30" fill="#e0524d" ${L()}/>`, `<rect x="0" y="10" width="72" height="56" rx="8" fill="#fff6e0" ${L()}/>`][i]}</g>`).join('')}
    <g>${[[60, 410], [100, 390], [140, 410]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="20" fill="#ffd24d" ${L()}/><circle cx="${x}" cy="${y}" r="8" fill="#e0a020" ${L(1.6)}/>`).join('')}</g>
    ${petC(cfg, 250, 440, 190)}${sign(70, 560, 300, 48, 'Kiếm xu, mua sắm', 22, 0)}`);
  S.role = (cfg) => wrap(`<rect width="470" height="700" fill="#d6ecf3"/>${cloud(34, 56, 1)}${cloud(300, 90, .8)}${grass(420, 280, '#bfe6a8', '#7fc27a')}${tree(40, 300, 1.2)}${tree(436, 310, 1.1)}${petC(cfg, 130, 410, 210)}${flowers(40, 650)}${flowers(380, 654)}`);
  S.desk = () => wrap(`<rect width="470" height="700" fill="#e8c58a"/><g>${Array.from({ length: 8 }, (_, i) => `<path d="M0 ${i * 90} H470" stroke="#c9a05a" stroke-width="3" opacity=".5"/>`).join('')}</g>${bush(380, 40, .8, '#5cc0a0')}${flowers(30, 660)}`);

  root.SCN = { S, sign, pet, head, owner, keeper, stk, wrap, L, O, OWNER, KEEPER };
})(typeof window !== 'undefined' ? window : globalThis);
