/* Căn nhà của bé: chủ đề, cửa sổ, đồ trang trí, bát ăn/uống, đồ chơi, giường và các dụng cụ chăm bé.
   Mọi hình đều có viền nâu + lớp đổ bóng (url(#dcOv) khai báo một lần trong index.html). */
(function (root) {
  'use strict';
  const P = root.PETS, C = root.CATALOG;
  const OL = '#4a2c2a';
  const shp = (tag, attrs, fill, w) => `<${tag} ${attrs} fill="${fill}" stroke="${OL}" stroke-width="${w || 4}" stroke-linejoin="round" stroke-linecap="round"/><${tag} ${attrs} fill="url(#dcOv)"/>`;
  const svg = (vb, inner, cls, extra) => `<svg class="dc ${cls || ''}" viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" ${extra || ''}>${inner}</svg>`;
  const leaf = (d, fill) => shp('path', `d="${d}"`, fill || '#6cc57a', 3.5);

  /* ---------------- chủ đề ---------------- */
  const THEME = {
    cozy: { pat: 'stripes', fl1: '#f8cd74', fl2: '#e9b052', base: '#e9a98f', curtain: '#f28c3c', accent: '#e8734a', bed: '#f4a6b8' },
    pastel: { pat: 'dots', fl1: '#fbe3d0', fl2: '#f0c9b0', base: '#f4a6b8', curtain: '#f6a6c0', accent: '#f4a6b8', bed: '#cdb8f0' },
    forest: { pat: 'planks', fl1: '#c99a62', fl2: '#a87a48', base: '#8a5a3a', curtain: '#6cb36e', accent: '#6cb36e', bed: '#f2c76a' },
    ocean: { pat: 'waves', fl1: '#f6e2a8', fl2: '#e8cd86', base: '#4aa3c8', curtain: '#3b9bb5', accent: '#3b9bb5', bed: '#ffb8a0' },
    space: { pat: 'stars', fl1: '#6a5aa0', fl2: '#54468a', base: '#3a2f78', curtain: '#8a6fd6', accent: '#8a6fd6', bed: '#f4c542' },
    garden: { pat: 'fence', fl1: '#8fd16a', fl2: '#6cb84e', base: '#ffffff', curtain: '#f4a6b8', accent: '#6cc57a', bed: '#f2c76a' },
  };

  /* ---------------- cửa sổ (đổi cảnh ngoài theo chủ đề) ---------------- */
  function windowSvg(theme) {
    const w = (v) => `<rect x="42" y="30" width="176" height="170" rx="10" fill="#e8a95e" stroke="${OL}" stroke-width="6"/><rect x="52" y="40" width="156" height="150" fill="var(--sky1)"/><rect x="52" y="112" width="156" height="78" fill="var(--sky2)"/>${v}
      <rect x="125" y="38" width="10" height="154" fill="#e8a95e" stroke="${OL}" stroke-width="4"/><rect x="50" y="106" width="160" height="10" fill="#e8a95e" stroke="${OL}" stroke-width="4"/>
      <path d="M52 40 H208 V190 H52Z" fill="url(#dcOv)"/><path d="M60 46 L96 46 L66 188 L52 188 L52 120Z" fill="#fff" opacity=".16"/>
      <rect x="32" y="196" width="196" height="15" rx="5" fill="#c97f45" stroke="${OL}" stroke-width="5"/><rect x="6" y="10" width="248" height="11" rx="5" fill="#8a6fd6" stroke="${OL}" stroke-width="4.5"/>
      <g class="curt cl"><path d="M12 20 H74 Q62 120 82 218 H16 Q22 120 12 20Z" fill="var(--curtain)" stroke="${OL}" stroke-width="5"/><path d="M12 20 H74 Q62 120 82 218 H16 Q22 120 12 20Z" fill="url(#dcOv)"/><path d="M32 26 Q38 120 34 212 M52 26 Q56 120 56 212" stroke="${OL}" stroke-width="3" fill="none" opacity=".3"/><path d="M16 140 Q48 152 80 140 L80 158 Q48 170 16 158Z" fill="#ffc94a" stroke="${OL}" stroke-width="4"/></g>
      <g class="curt cr"><path d="M248 20 H186 Q198 120 178 218 H244 Q238 120 248 20Z" fill="var(--curtain)" stroke="${OL}" stroke-width="5"/><path d="M248 20 H186 Q198 120 178 218 H244 Q238 120 248 20Z" fill="url(#dcOv)"/><path d="M228 26 Q222 120 226 212 M208 26 Q204 120 204 212" stroke="${OL}" stroke-width="3" fill="none" opacity=".3"/><path d="M244 140 Q212 152 180 140 L180 158 Q212 170 244 158Z" fill="#ffc94a" stroke="${OL}" stroke-width="4"/></g>`;
    const sun = `<circle class="sun" cx="170" cy="82" r="20" fill="#ffd24d" stroke="${OL}" stroke-width="4"/><circle class="moon" cx="168" cy="80" r="18" fill="#fff3c4" stroke="${OL}" stroke-width="4"/>`;
    const stars = `<g class="stars" fill="#fff"><circle cx="80" cy="62" r="2"/><circle cx="120" cy="52" r="1.6"/><circle cx="168" cy="70" r="2"/><circle cx="188" cy="54" r="1.5"/><circle cx="98" cy="96" r="1.5"/></g>`;
    const hills = `<path d="M52 170 Q90 130 130 160 Q170 132 208 164 V190 H52Z" fill="var(--hill)" stroke="${OL}" stroke-width="4"/><path d="M52 184 Q80 162 112 180 Q150 158 208 184 V190 H52Z" fill="var(--hill2)" stroke="${OL}" stroke-width="4"/>`;
    const cloud = `<path class="cloud" d="M70 100 q0 -14 16 -14 q8 -12 24 -4 q18 -4 18 14Z" fill="#fff" stroke="${OL}" stroke-width="3.5"/>`;
    let view;
    switch (theme) {
      case 'pastel': view = `${stars}${sun}${cloud}<path d="M62 150 Q130 70 198 150" stroke="#f4a6b8" stroke-width="6" fill="none"/><path d="M70 150 Q130 82 190 150" stroke="#ffd98a" stroke-width="6" fill="none"/><path d="M78 150 Q130 94 182 150" stroke="#a9e0b8" stroke-width="6" fill="none"/>${hills}`; break;
      case 'forest': view = `${stars}${sun}${[70, 100, 150, 182].map((x, i) => `<path d="M${x} ${178 - i % 2 * 10} l-18 0 l12 -22 l-10 0 l16 -26 l16 26 l-10 0 l12 22Z" fill="#3f9a5a" stroke="${OL}" stroke-width="3.5"/>`).join('')}${hills}`; break;
      case 'ocean': view = `${stars}${sun}${cloud}<path d="M52 128 H208 V190 H52Z" fill="#4aa3c8"/><path d="M52 140 q13 -8 26 0 t26 0 t26 0 t26 0 t26 0 t26 0" stroke="#fff" stroke-width="4" fill="none" opacity=".8"/><path d="M52 162 q13 -8 26 0 t26 0 t26 0 t26 0 t26 0 t26 0" stroke="#fff" stroke-width="4" fill="none" opacity=".6"/><path d="M96 150 h40 l-8 14 h-24Z" fill="#e8734a" stroke="${OL}" stroke-width="3.5"/><path d="M116 150 V108 L142 148Z" fill="#fff" stroke="${OL}" stroke-width="3.5"/>`; break;
      case 'space': view = `<rect x="52" y="40" width="156" height="150" fill="#1d2763"/><g fill="#fff"><circle cx="70" cy="60" r="2"/><circle cx="112" cy="50" r="1.6"/><circle cx="150" cy="72" r="2"/><circle cx="190" cy="56" r="1.8"/><circle cx="90" cy="100" r="1.6"/><circle cx="176" cy="120" r="1.6"/><circle cx="66" cy="140" r="1.6"/></g><circle cx="156" cy="96" r="28" fill="#f4a66a" stroke="${OL}" stroke-width="4"/><ellipse cx="156" cy="98" rx="46" ry="9" fill="none" stroke="#ffe08a" stroke-width="5" transform="rotate(-16 156 98)"/><circle cx="92" cy="150" r="14" fill="#8fd6f5" stroke="${OL}" stroke-width="4"/>`; break;
      case 'garden': view = `${stars}${sun}${cloud}${hills}<path d="M52 170 h156 M60 160 v30 M84 160 v30 M108 160 v30 M132 160 v30 M156 160 v30 M180 160 v30 M204 160 v30" stroke="#fff" stroke-width="6"/><path d="M52 170 h156 M60 160 v30 M84 160 v30 M108 160 v30 M132 160 v30 M156 160 v30 M180 160 v30 M204 160 v30" stroke="${OL}" stroke-width="1.5" fill="none"/>${[70, 120, 168].map((x, i) => `<circle cx="${x}" cy="${180 - i * 3}" r="7" fill="${['#f4a6b8', '#ffd24d', '#fff'][i]}" stroke="${OL}" stroke-width="3"/>`).join('')}`; break;
      default: view = `${stars}${sun}${cloud}${hills}`;
    }
    return svg('0 0 260 270', w(view), 'win');
  }

  /* ---------------- đồ trang trí ---------------- */
  const petInFrame = (breed, ci) => { const inner = P.renderPet(P.defaultConfig(breed, ci), { view: 'head', anim: false }).replace(/^<svg class="pet[^"]*"/, '<svg class="pet static ex-happy" x="14" y="8" width="62" height="48"'); return inner; };
  const DECOR = {
    frame_sun: () => svg('0 0 90 70', shp('rect', 'x="4" y="4" width="82" height="62" rx="6"', '#f4a6b8') + shp('rect', 'x="12" y="12" width="66" height="46" rx="3"', '#8fd6f5', 3) + shp('path', 'd="M12 46 Q30 30 46 44 Q62 34 78 46 V58 H12Z"', '#7fcf7a', 3) + shp('circle', 'cx="62" cy="24" r="7"', '#ffd24d', 3)),
    frame_flower: () => svg('0 0 90 70', shp('rect', 'x="4" y="4" width="82" height="62" rx="6"', '#6cc57a') + shp('rect', 'x="12" y="12" width="66" height="46" rx="3"', '#fff6e0', 3) + `<path d="M45 56 V34" stroke="${OL}" stroke-width="3.5" stroke-linecap="round"/>` + leaf('M45 48 q-12 -2 -14 -10 q10 0 14 10Z') + [0, 72, 144, 216, 288].map(a => `<ellipse cx="45" cy="25" rx="5" ry="8" fill="#f4a6b8" stroke="${OL}" stroke-width="2.6" transform="rotate(${a} 45 31)"/>`).join('') + `<circle cx="45" cy="31" r="4.5" fill="#ffd24d" stroke="${OL}" stroke-width="2.6"/>`),
    mirror: () => svg('0 0 70 90', shp('ellipse', 'cx="35" cy="45" rx="30" ry="40"', '#ffc94a') + `<ellipse cx="35" cy="45" rx="23" ry="33" fill="#cdeefb" stroke="${OL}" stroke-width="3"/><path d="M22 30 q6 -10 16 -12 M20 44 q0 -4 2 -8" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".85"/>`),
    lantern: () => svg('0 0 70 120', `<path d="M35 0 V26" stroke="${OL}" stroke-width="4"/>` + shp('rect', 'x="22" y="22" width="26" height="8" rx="3"', '#8a6fd6', 3.5) + shp('ellipse', 'cx="35" cy="62" rx="27" ry="34"', '#f2a03d') + `<path d="M35 28 V96 M18 40 Q35 62 18 84 M52 40 Q35 62 52 84" stroke="${OL}" stroke-width="2.6" fill="none" opacity=".45"/>` + shp('rect', 'x="24" y="92" width="22" height="8" rx="3"', '#8a6fd6', 3.5) + `<path d="M35 100 v14 M30 100 v10 M40 100 v10" stroke="#e0524d" stroke-width="3.4" stroke-linecap="round"/><ellipse cx="35" cy="62" rx="18" ry="26" fill="#fff6c4" opacity=".4"/>`, 'glow'),
    basket: () => svg('0 0 110 80', shp('path', 'd="M10 28 H100 L92 70 Q55 80 18 70Z"', '#d9a56e') + `<path d="M16 42 H94 M18 56 H92 M30 28 V72 M50 28 V76 M70 28 V76 M88 28 V72" stroke="${OL}" stroke-width="2.4" opacity=".4"/>` + shp('rect', 'x="6" y="22" width="98" height="12" rx="6"', '#e8c28a', 3.5) + shp('path', 'd="M26 24 Q38 8 55 12 Q72 8 84 24Z"', '#f4a6b8', 3)),
    cushion: () => svg('0 0 100 80', shp('path', 'd="M10 20 Q50 6 90 20 Q98 44 90 64 Q50 78 10 64 Q2 44 10 20Z"', '#8a6fd6') + shp('path', 'd="M24 28 Q50 20 76 28 Q82 44 76 58 Q50 66 24 58 Q18 44 24 28Z"', '#a58ae8', 3) + `<circle cx="50" cy="43" r="5" fill="#ffd24d" stroke="${OL}" stroke-width="3"/>`),
    rug_stripe: () => svg('0 0 200 80', shp('ellipse', 'cx="100" cy="40" rx="96" ry="36"', '#3b9bb5') + shp('ellipse', 'cx="100" cy="40" rx="78" ry="28"', '#fff6e0', 3) + shp('ellipse', 'cx="100" cy="40" rx="60" ry="21"', '#f4a6b8', 3) + shp('ellipse', 'cx="100" cy="40" rx="40" ry="14"', '#ffd24d', 3) + shp('ellipse', 'cx="100" cy="40" rx="20" ry="7"', '#6cc57a', 3), 'rug'),
    frame_cat: () => svg('0 0 90 70', shp('rect', 'x="4" y="4" width="82" height="62" rx="6"', '#c97f45') + `<rect x="11" y="11" width="68" height="48" rx="3" fill="#cdeaf0" stroke="${OL}" stroke-width="3"/>` + petInFrame('meo-ta', 2)),
    frame_dog: () => svg('0 0 90 70', shp('rect', 'x="4" y="4" width="82" height="62" rx="6"', '#8a6fd6') + `<rect x="11" y="11" width="68" height="48" rx="3" fill="#ffe7b0" stroke="${OL}" stroke-width="3"/>` + petInFrame('shiba', 0)),
    clock: () => svg('0 0 80 80', shp('circle', 'cx="40" cy="40" r="34"', '#fff') + shp('circle', 'cx="40" cy="40" r="34"', '#fff7e0', 5).slice(0, 0) + [0, 90, 180, 270].map(a => `<path d="M40 12 v6" stroke="${OL}" stroke-width="4" stroke-linecap="round" transform="rotate(${a} 40 40)"/>`).join('') + `<path d="M40 40 V24 M40 40 L52 46" stroke="${OL}" stroke-width="5" stroke-linecap="round"/><circle cx="40" cy="40" r="4" fill="#e0524d" stroke="${OL}" stroke-width="2"/>`),
    pennants: () => svg('0 0 160 50', `<path d="M6 8 Q80 34 154 8" stroke="${OL}" stroke-width="4" fill="none"/>` + [0, 1, 2, 3, 4, 5].map(i => { const x = 16 + i * 23, y = 8 + Math.sin(i / 5 * Math.PI) * 14 + 4; return shp('path', `d="M${x} ${y} l22 0 l-11 26Z"`, ['#f4a6b8', '#ffd24d', '#8fd6f5', '#a9e0b8', '#f28c3c', '#cdb8f0'][i], 3.5); }).join('')),
    shelf_plant: () => svg('0 0 120 120', leaf('M40 70 Q30 30 52 20 Q56 46 48 68Z') + leaf('M52 66 Q62 20 88 22 Q80 50 58 68Z') + leaf('M48 68 Q26 52 14 58 Q28 76 50 72Z') + shp('path', 'd="M36 70 H72 L68 96 H40Z"', '#e8734a') + shp('rect', 'x="33" y="64" width="42" height="9" rx="3"', '#f28c5c') + shp('rect', 'x="4" y="96" width="108" height="11" rx="3"', '#8a6fd6') + shp('path', 'd="M16 107 l-6 12 M104 107 l6 12"', 'none', 4)),
    calendar: () => svg('0 0 70 80', shp('rect', 'x="4" y="8" width="62" height="68" rx="6"', '#fff') + shp('path', 'd="M4 14 a6 6 0 0 1 6 -6 h50 a6 6 0 0 1 6 6 v14 h-62Z"', '#e0524d') + `<path d="M20 4 v10 M50 4 v10" stroke="${OL}" stroke-width="5" stroke-linecap="round"/>` + [0, 1, 2, 3].map(r => [0, 1, 2].map(c => `<circle cx="${18 + c * 17}" cy="${42 + r * 8}" r="2.6" fill="${r === 1 && c === 1 ? '#e0524d' : '#c9b8a8'}"/>`).join('')).join('')),
    neon_heart: () => svg('0 0 80 72', `<path d="M40 64 C6 40 8 12 26 10 C34 9 40 16 40 20 C40 16 46 9 54 10 C72 12 74 40 40 64Z" fill="none" stroke="#ff6fa8" stroke-width="7" stroke-linejoin="round"/><path d="M40 64 C6 40 8 12 26 10 C34 9 40 16 40 20 C40 16 46 9 54 10 C72 12 74 40 40 64Z" fill="none" stroke="#fff" stroke-width="2.4"/>`, 'neon'),
    lamp_pendant: () => svg('0 0 70 110', `<path d="M35 0 V44" stroke="${OL}" stroke-width="4"/>` + shp('path', 'd="M10 78 Q10 44 35 44 Q60 44 60 78Z"', '#ffc94a') + shp('ellipse', 'cx="35" cy="80" rx="26" ry="6"', '#fff3c4', 3) + `<ellipse cx="35" cy="96" rx="22" ry="12" fill="#fff6c4" opacity=".7"/>`, 'glow'),
    bunting: () => svg('0 0 400 50', `<path d="M0 6 Q100 32 200 10 T400 6" stroke="${OL}" stroke-width="4" fill="none"/>` + Array.from({ length: 11 }, (_, i) => { const x = 14 + i * 36, y = 12 + Math.sin(i / 10 * Math.PI * 2) * 6 + (i % 2 ? 3 : 0); return shp('path', `d="M${x} ${y} l28 0 l-14 28Z"`, ['#f4a6b8', '#ffd24d', '#8fd6f5', '#a9e0b8', '#f28c3c'][i % 5], 3.5); }).join(''), 'wide'),
    star_mobile: () => svg('0 0 100 130', `<path d="M10 6 H90" stroke="${OL}" stroke-width="5" stroke-linecap="round"/><path d="M20 6 V40 M50 6 V70 M80 6 V54" stroke="${OL}" stroke-width="2.5"/>` + [[20, 50, 12, '#ffd24d'], [50, 82, 15, '#8fd6f5'], [80, 64, 12, '#f4a6b8']].map(([x, y, r, f]) => shp('path', `d="M${x} ${y - r} L${x + r * .3} ${y - r * .3} L${x + r} ${y - r * .2} L${x + r * .5} ${y + r * .3} L${x + r * .7} ${y + r} L${x} ${y + r * .55} L${x - r * .7} ${y + r} L${x - r * .5} ${y + r * .3} L${x - r} ${y - r * .2} L${x - r * .3} ${y - r * .3}Z"`, f, 3)).join('')),
    plant_pot: () => svg('0 0 110 140', leaf('M55 78 Q30 40 40 6 Q66 30 56 76Z') + leaf('M56 76 Q76 30 106 36 Q96 66 60 80Z', '#8fd98a') + leaf('M54 80 Q20 70 6 84 Q28 102 56 88Z') + leaf('M58 80 Q92 76 104 96 Q80 110 58 90Z', '#8fd98a') + shp('path', 'd="M22 84 H88 L80 134 Q55 142 30 134Z"', '#e8734a') + shp('rect', 'x="18" y="78" width="74" height="14" rx="5"', '#f28c5c')),
    cat_tree: () => svg('0 0 100 180', shp('rect', 'x="6" y="150" width="88" height="26" rx="6"', '#d9a56e') + shp('rect', 'x="40" y="56" width="20" height="98"', '#e9d29a') + `<path d="M40 70 h20 M40 90 h20 M40 110 h20 M40 130 h20" stroke="${OL}" stroke-width="3" opacity=".5"/>` + shp('rect', 'x="4" y="96" width="62" height="14" rx="6"', '#d9a56e') + shp('rect', 'x="26" y="44" width="68" height="14" rx="6"', '#d9a56e') + shp('path', 'd="M58 44 V18 Q58 6 72 6 Q86 6 86 18 V44Z"', '#f4a6b8') + shp('ellipse', 'cx="72" cy="30" rx="8" ry="10"', '#4a2c2a', 3)),
    bookcase: () => svg('0 0 100 150', shp('rect', 'x="6" y="6" width="88" height="140" rx="5"', '#c97f45') + `<rect x="14" y="14" width="72" height="124" fill="#8a5a3a" stroke="${OL}" stroke-width="3"/>` + [0, 1, 2].map(r => `<path d="M14 ${52 + r * 42} h72" stroke="${OL}" stroke-width="4"/>` + [0, 1, 2, 3, 4].map(c => shp('rect', `x="${18 + c * 14}" y="${r * 42 + 22}" width="11" height="${26 - (c % 2) * 4}" rx="2"`, ['#e0524d', '#3b9bb5', '#ffc94a', '#6cc57a', '#8a6fd6'][(c + r) % 5], 2.5)).join('')).join('')),
    toybox: () => svg('0 0 100 90', shp('circle', 'cx="30" cy="26" r="14"', '#e0524d', 3.5) + shp('circle', 'cx="64" cy="22" r="12"', '#c9976a', 3.5) + shp('circle', 'cx="58" cy="12" r="5"', '#c9976a', 3) + shp('rect', 'x="6" y="34" width="88" height="52" rx="7"', '#8fd6f5') + `<path d="M6 48 H94" stroke="${OL}" stroke-width="4"/>` + shp('circle', 'cx="50" cy="62" r="8"', '#ffd24d', 3.5)),
    lamp_floor: () => svg('0 0 70 170', shp('path', 'd="M14 56 L24 12 H46 L56 56Z"', '#f4a6b8') + shp('rect', 'x="31" y="56" width="8" height="98"', '#c97f45', 3) + shp('ellipse', 'cx="35" cy="156" rx="24" ry="8"', '#c97f45', 4) + `<ellipse cx="35" cy="62" rx="20" ry="9" fill="#fff6c4" opacity=".6"/>`, 'glow'),
    fishtank: () => svg('0 0 110 110', shp('rect', 'x="10" y="76" width="90" height="30" rx="4"', '#c97f45') + shp('rect', 'x="8" y="12" width="94" height="66" rx="8"', '#8fd6f5') + `<rect x="8" y="12" width="94" height="66" rx="8" fill="#4aa3c8" opacity=".45"/>` + shp('ellipse', 'cx="42" cy="46" rx="12" ry="7"', '#f28c3c', 3) + shp('path', 'd="M54 46 l10 -7 v14Z"', '#f28c3c', 3) + shp('ellipse', 'cx="74" cy="32" rx="8" ry="5"', '#ffd24d', 3) + `<circle cx="22" cy="30" r="3" fill="#fff" opacity=".8"/><circle cx="28" cy="20" r="2" fill="#fff" opacity=".8"/>` + shp('path', 'd="M16 78 q4 -14 8 0 q4 -18 8 0Z"', '#6cc57a', 3)),
    armchair: () => svg('0 0 110 100', shp('rect', 'x="14" y="8" width="82" height="62" rx="16"', '#8a6fd6') + shp('rect', 'x="4" y="40" width="26" height="46" rx="10"', '#7358c0') + shp('rect', 'x="80" y="40" width="26" height="46" rx="10"', '#7358c0') + shp('rect', 'x="22" y="52" width="66" height="34" rx="10"', '#a58ae8') + shp('path', 'd="M20 86 v10 M90 86 v10"', 'none', 6)),
    scratcher: () => svg('0 0 80 130', shp('rect', 'x="4" y="112" width="72" height="14" rx="5"', '#d9a56e') + shp('rect', 'x="28" y="22" width="24" height="92"', '#e9d29a') + `<path d="M28 34 h24 M28 50 h24 M28 66 h24 M28 82 h24 M28 98 h24" stroke="${OL}" stroke-width="3" opacity=".55"/>` + shp('ellipse', 'cx="40" cy="20" rx="26" ry="9"', '#d9a56e', 4) + shp('circle', 'cx="62" cy="10" r="7"', '#e0524d', 3)),
    rug_round: () => svg('0 0 200 80', shp('ellipse', 'cx="100" cy="40" rx="96" ry="36"', '#f2a64d') + shp('ellipse', 'cx="100" cy="40" rx="76" ry="27"', '#ffe9a8', 3) + `<ellipse cx="100" cy="40" rx="62" ry="20" fill="none" stroke="#4a2c2a" stroke-width="2.5" stroke-dasharray="6 6" opacity=".5"/>`, 'rug'),
    rug_star: () => svg('0 0 200 80', shp('ellipse', 'cx="100" cy="40" rx="96" ry="36"', '#8a6fd6') + shp('ellipse', 'cx="100" cy="40" rx="76" ry="27"', '#a58ae8', 3) + shp('path', 'd="M100 18 L108 35 L126 36 L112 47 L117 64 L100 54 L83 64 L88 47 L74 36 L92 35Z"', '#ffd24d', 3), 'rug'),
    rug_paw: () => svg('0 0 200 80', shp('ellipse', 'cx="100" cy="40" rx="96" ry="36"', '#f4a6b8') + shp('ellipse', 'cx="100" cy="40" rx="76" ry="27"', '#ffd0dc', 3) + `<g fill="#e0524d" stroke="${OL}" stroke-width="3"><ellipse cx="100" cy="46" rx="15" ry="11"/><circle cx="80" cy="32" r="6"/><circle cx="92" cy="24" r="6"/><circle cx="108" cy="24" r="6"/><circle cx="120" cy="32" r="6"/></g>`, 'rug'),
    rug_green: () => svg('0 0 200 80', shp('ellipse', 'cx="100" cy="40" rx="96" ry="36"', '#6cc57a') + shp('ellipse', 'cx="100" cy="40" rx="76" ry="27"', '#8fd98a', 3) + [30, 70, 110, 150].map((x, i) => `<path d="M${x + 12} ${44 + (i % 2) * 6} l3 -9 l3 9 l4 -11 l3 11" stroke="#3f9a5a" stroke-width="3" fill="none" stroke-linecap="round"/>`).join(''), 'rug'),
  };
  // vị trí mặc định theo ô; từng món có thể ghi đè
  const SLOT_STYLE = { wallL: 'left:3%;top:21%;width:17%', wallR: 'right:3%;top:21%;width:17%', ceil: 'left:6%;top:0;width:14%', floorL: 'left:1%;bottom:31%;width:22%', floorR: 'right:1%;bottom:31%;width:21%', rug: 'left:16%;bottom:14%;width:68%' };
  const ITEM_STYLE = { frame_flower: 'left:3%;top:21%;width:17%', mirror: 'right:4%;top:20%;width:13%', lantern: 'left:44%;top:0;width:11%', basket: 'left:1%;bottom:30%;width:20%', cushion: 'right:2%;bottom:30%;width:19%', pennants: 'left:1%;top:6%;width:34%', calendar: 'right:3%;top:20%;width:13%', shelf_plant: 'right:2%;top:23%;width:17%', bunting: 'left:0;top:0;width:100%', star_mobile: 'right:8%;top:0;width:15%', lamp_pendant: 'left:44%;top:0;width:11%', cat_tree: 'left:1%;bottom:31%;width:19%', bookcase: 'left:1%;bottom:31%;width:18%', toybox: 'left:2%;bottom:30%;width:17%', plant_pot: 'left:1%;bottom:30%;width:17%', lamp_floor: 'right:3%;bottom:30%;width:11%', fishtank: 'right:1%;bottom:30%;width:19%', armchair: 'right:1%;bottom:30%;width:21%', scratcher: 'right:3%;bottom:30%;width:14%', neon_heart: 'right:5%;top:22%;width:14%', clock: 'left:4%;top:21%;width:14%' };

  /* ---------------- bát ăn / bát nước / đồ chơi / giường ---------------- */
  const BOWL = { // [màu thân, màu viền trong, hình]
    bowl_red: ['#e0524d', '#c63f3b'], bowl_blue: ['#5fb3d8', '#3b8cc7'], bowl_gold: ['#f4c542', '#d9a02a'], bowl_fish: ['#8fd6f5', '#5fb3d8', 'fish'], bowl_paw: ['#f4a6b8', '#e8789a', 'paw'],
    water_blue: ['#3b9bb5', '#2a7f98'], water_glass: ['#cdeaf5', '#9fd0e6'], water_pink: ['#f4a6b8', '#e8789a'], water_mug: ['#ffc94a', '#d9a02a', 'mug'], water_fountain: ['#8fd6f5', '#5fb3d8', 'fountain'],
  };
  function bowlSvg(id, isWater) {
    const [c1, c2, shape] = BOWL[id] || BOWL.bowl_red;
    const inner = isWater ? `<ellipse class="water" cx="40" cy="14" rx="26" ry="4.5" fill="#bfeaf5"/><path d="M24 14 q4 -3 8 0" stroke="#fff" stroke-width="2" fill="none" opacity=".8"/>` : `<g class="food"><ellipse cx="40" cy="12" rx="25" ry="5.5" fill="#b0773f"/>${[[28, 10], [38, 12], [48, 10], [34, 14], [44, 14]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.2" fill="#8a5a2c" stroke="#5a3a24" stroke-width="1"/>`).join('')}</g>`;
    if (shape === 'mug') return svg('0 0 80 50', `<ellipse cx="40" cy="44" rx="30" ry="5" fill="#3a1f3a" opacity=".25"/>` + shp('path', 'd="M20 6 H60 V36 Q60 44 50 44 H30 Q20 44 20 36Z"', c1) + shp('path', 'd="M60 14 q16 2 0 20"', 'none', 4) + shp('ellipse', 'cx="40" cy="8" rx="20" ry="5"', c2, 3) + `<ellipse class="water" cx="40" cy="9" rx="16" ry="3.4" fill="#bfeaf5"/>`, 'bowl');
    if (shape === 'fountain') return svg('0 0 80 50', `<ellipse cx="40" cy="44" rx="32" ry="5" fill="#3a1f3a" opacity=".25"/>` + shp('path', 'd="M8 26 H72 Q70 44 40 44 Q10 44 8 26Z"', c1) + shp('ellipse', 'cx="40" cy="26" rx="32" ry="7"', c2, 3) + `<ellipse class="water" cx="40" cy="26" rx="26" ry="4.6" fill="#bfeaf5"/>` + shp('path', 'd="M32 26 V10 Q32 4 40 4 Q48 4 48 10 V26Z"', '#cdeaf5', 3.5) + `<path d="M40 10 q-6 8 -2 14 M40 10 q6 8 2 14" stroke="#4aa3c8" stroke-width="3" fill="none" opacity=".7"/>`, 'bowl');
    return svg('0 0 80 44', `<ellipse cx="40" cy="38" rx="34" ry="5" fill="#3a1f3a" opacity=".25"/>` + shp('path', 'd="M6 14 H74 Q72 38 40 38 Q8 38 6 14Z"', c1) + shp('ellipse', 'cx="40" cy="14" rx="34" ry="8"', c2, 3.5) + inner + (shape === 'fish' ? `<path d="M30 28 q8 -6 16 0 q-8 6 -16 0Z M46 28 l7 -5 v10Z" fill="#fff" opacity=".8"/>` : shape === 'paw' ? `<g fill="#fff" opacity=".85"><ellipse cx="40" cy="30" rx="7" ry="5"/><circle cx="31" cy="24" r="2.6"/><circle cx="37" cy="21" r="2.6"/><circle cx="43" cy="21" r="2.6"/><circle cx="49" cy="24" r="2.6"/></g>` : ''), 'bowl');
  }
  const TOY = {
    toy_ball: () => svg('0 0 40 40', shp('circle', 'cx="20" cy="20" r="15"', '#e0524d') + `<path d="M7 17 Q20 26 33 17 M9 28 Q20 20 31 28" stroke="#fff" stroke-width="3" fill="none"/>`, 'toy'),
    toy_yarn: () => svg('0 0 40 40', shp('circle', 'cx="20" cy="20" r="15"', '#8a6fd6') + `<path d="M8 16 Q20 8 32 18 M7 24 Q20 16 33 26 M12 32 Q22 24 30 12" stroke="#cdb8f0" stroke-width="2.6" fill="none"/><path d="M34 30 q8 6 -2 8" stroke="#8a6fd6" stroke-width="3" fill="none"/>`, 'toy'),
    toy_mouse: () => svg('0 0 44 40', shp('ellipse', 'cx="20" cy="24" rx="15" ry="11"', '#c9c1cc') + shp('circle', 'cx="9" cy="14" r="6"', '#f4a6b8', 3) + shp('circle', 'cx="22" cy="12" r="6"', '#f4a6b8', 3) + `<circle cx="32" cy="22" r="2.4" fill="${OL}"/><path d="M34 28 q8 4 6 10" stroke="#f4a6b8" stroke-width="3" fill="none"/>`, 'toy'),
    toy_duck: () => svg('0 0 40 40', shp('ellipse', 'cx="20" cy="26" rx="15" ry="10"', '#ffd24d') + shp('circle', 'cx="26" cy="14" r="8"', '#ffd24d') + shp('path', 'd="M32 14 l7 2 l-7 3Z"', '#f28c3c', 3) + `<circle cx="27" cy="12" r="1.8" fill="${OL}"/>`, 'toy'),
    toy_bone: () => svg('0 0 50 30', shp('path', 'd="M10 6 a6 6 0 0 0 -2 10 a6 6 0 0 0 8 6 H34 a6 6 0 0 0 8 -6 a6 6 0 0 0 -2 -10 a5 5 0 0 0 -8 4 H18 a5 5 0 0 0 -8 -4Z"', '#fff6e0'), 'toy'),
    toy_wand: () => svg('0 0 60 60', `<path d="M8 54 L40 12" stroke="${OL}" stroke-width="7" stroke-linecap="round"/><path d="M8 54 L40 12" stroke="#c97f45" stroke-width="3.5" stroke-linecap="round"/>` + shp('path', 'd="M40 12 Q52 2 56 14 Q46 14 40 12Z"', '#f4a6b8', 3) + shp('path', 'd="M40 12 Q58 14 54 28 Q44 22 40 12Z"', '#8fd6f5', 3), 'toy'),
  };
  const bedSvg = (col) => svg('0 0 120 60', `<ellipse cx="60" cy="54" rx="54" ry="6" fill="#3a1f3a" opacity=".25"/>` + shp('path', 'd="M6 26 Q6 52 60 54 Q114 52 114 26Z"', '#d9a56e') + `<path d="M14 36 H106 M18 44 H102" stroke="${OL}" stroke-width="2.5" opacity=".35"/>` + shp('ellipse', 'cx="60" cy="26" rx="54" ry="14"', col, 4) + shp('ellipse', 'cx="60" cy="27" rx="38" ry="8"', '#fff6e0', 3), 'bed');

  /* ---------------- dụng cụ chăm bé (dùng trong hoạt ảnh) ---------------- */
  const FX = {
    hand: () => svg('0 0 70 150', shp('path', 'd="M14 0 H56 V70 Q56 80 46 80 H24 Q14 80 14 70Z"', '#f2a03d') + shp('rect', 'x="10" y="62" width="50" height="14" rx="5"', '#c9751f', 3.5) + shp('path', 'd="M16 78 Q8 92 16 108 Q26 128 36 126 Q54 124 56 104 Q58 88 54 78Z"', '#ffd7b5') + `<path d="M26 108 q4 6 10 4 M30 94 q4 4 10 2" stroke="${OL}" stroke-width="2.5" fill="none" opacity=".4"/>`, 'fxhand'),
    bag: () => svg('0 0 70 80', shp('path', 'd="M10 10 H60 L64 72 Q35 80 6 72Z"', '#e0524d') + shp('path', 'd="M10 10 Q35 0 60 10"', '#c63f3b', 3.5) + shp('circle', 'cx="35" cy="44" r="14"', '#fff6e0', 3) + `<path d="M28 44 q7 -8 14 0 q-7 8 -14 0Z" fill="#8a5a2c"/>`, 'fxbag'),
    jug: () => svg('0 0 70 80', shp('path', 'd="M14 14 H48 Q56 14 56 24 V66 Q56 74 48 74 H20 Q12 74 12 66 V24 Q12 14 14 14Z"', '#8fd6f5') + shp('path', 'd="M56 26 q14 2 8 22"', 'none', 4) + shp('rect', 'x="18" y="6" width="32" height="12" rx="4"', '#3b9bb5', 3.5) + `<path d="M20 30 v34" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".6"/>`, 'fxjug'),
    cookie: () => svg('0 0 40 40', shp('circle', 'cx="20" cy="20" r="15"', '#e2a65c') + `<g fill="#6a3f26"><circle cx="14" cy="14" r="2.6"/><circle cx="26" cy="16" r="2.6"/><circle cx="18" cy="26" r="2.6"/><circle cx="28" cy="27" r="2.2"/></g>`, 'fxcookie'),
    comb: () => svg('0 0 90 50', shp('rect', 'x="4" y="4" width="82" height="20" rx="8"', '#8a6fd6') + [0, 1, 2, 3, 4, 5, 6, 7].map(i => `<rect x="${10 + i * 9.5}" y="22" width="5" height="22" rx="2.5" fill="#fff6e0" stroke="${OL}" stroke-width="2.6"/>`).join(''), 'fxcomb'),
    shower: () => svg('0 0 80 70', shp('path', 'd="M6 12 H62 V22 Q62 34 34 34 Q6 34 6 22Z"', '#cdd6e4') + shp('rect', 'x="28" y="0" width="12" height="14"', '#8f9bb8', 3) + `<g fill="#8fd6f5" opacity=".9">${[14, 26, 38, 50].map(x => `<ellipse cx="${x}" cy="46" rx="2.4" ry="4.4"/>`).join('')}</g>`, 'fxshower'),
    foam: () => svg('0 0 40 40', `<circle cx="20" cy="20" r="16" fill="#fff" stroke="#9fd0e6" stroke-width="3"/><circle cx="14" cy="14" r="4" fill="#fff" opacity=".9"/>`, 'fxfoam'),
    crumb: () => svg('0 0 10 10', `<circle cx="5" cy="5" r="4" fill="#e2a65c"/>`, 'fxcrumb'),
    leash: () => svg('0 0 60 40', `<path d="M4 8 Q30 40 56 10" stroke="${OL}" stroke-width="5" fill="none"/><path d="M4 8 Q30 40 56 10" stroke="#e0524d" stroke-width="2.5" fill="none"/>`, 'fxleash'),
  };

  /* ---------------- dựng cảnh ---------------- */
  const hasItem = (id) => !!C.BY_ID[id];
  function placeStyle(id, slot) { return ITEM_STYLE[id] || SLOT_STYLE[slot]; }
  function staticLayers(home, equip) {
    const th = THEME[home.theme] || THEME.cozy, slots = home.slots || {};
    const deco = ['wallL', 'wallR', 'ceil'].map(sl => slots[sl] && DECOR[slots[sl]] ? `<div class="dec ${slots[sl]}" style="${placeStyle(slots[sl], sl)}">${DECOR[slots[sl]]()}</div>` : '').join('');
    const floorItems = ['floorL', 'floorR'].map(sl => slots[sl] && DECOR[slots[sl]] ? `<div class="dec ${slots[sl]}" style="${placeStyle(slots[sl], sl)}">${DECOR[slots[sl]]()}</div>` : '').join('');
    const rug = slots.rug && DECOR[slots.rug] ? `<div class="dec rugd" style="${placeStyle(slots.rug, 'rug')}">${DECOR[slots.rug]()}</div>` : '';
    const toy = TOY[equip.toy] ? `<div class="prop toy" style="left:60%;bottom:17%;width:9%">${TOY[equip.toy]()}</div>` : '';
    return `<div class="layer wall pat-${th.pat}"></div>
      <div class="layer deco"><div class="win-wrap">${windowSvg(home.theme)}</div>${deco}<div class="lamp"></div></div>
      <div class="layer floor"><div class="floor-plane fl-${home.floor}"></div></div>
      <div class="layer rugl">${rug}</div>
      <div class="layer props">${floorItems}
        <div class="prop bed" style="left:27%;bottom:34%;width:20%">${bedSvg(th.bed)}</div>
        <div class="prop bowl-food" style="left:6%;bottom:14%;width:15%">${bowlSvg(equip.food, false)}</div>
        <div class="prop bowl-water" style="left:79%;bottom:14%;width:15%">${bowlSvg(equip.water, true)}</div>${toy}</div>`;
  }
  function applyTheme(el, home) {
    const th = THEME[home.theme] || THEME.cozy;
    el.className = el.className.replace(/\btheme-\w+/g, '').trim() + ' theme-' + home.theme;
    el.style.setProperty('--wallc', home.wall); el.style.setProperty('--fl1', th.fl1); el.style.setProperty('--fl2', th.fl2); el.style.setProperty('--base', th.base); el.style.setProperty('--curtain', th.curtain);
  }
  /* mount: dựng khung cảnh; trả về các phần tử để Stage điều khiển */
  function mount(el, home, equip) {
    el.classList.add('scene'); applyTheme(el, home);
    el.innerHTML = `<div class="statics">${staticLayers(home, equip)}</div>
      <div class="layer petwrap"><div class="pet-box" id="petSvg"><div class="pet-art"></div><div id="bubble" class="bubble"></div></div><div id="particles"></div></div>
      <div class="layer fxl" id="fxl"></div><div class="tint"></div><div class="sleep-veil"></div><div class="conn" id="conn">Mất kết nối… đang thử lại</div>`;
    return refs(el);
  }
  function refs(el) { return { scene: el, petBox: el.querySelector('#petSvg'), art: el.querySelector('.pet-art'), particles: el.querySelector('#particles'), bubble: el.querySelector('#bubble'), fx: el.querySelector('#fxl') }; }
  // đổi nhà/đồ mà không động tới bé
  function refresh(el, home, equip) { applyTheme(el, home); el.querySelector('.statics').innerHTML = staticLayers(home, equip); }

  root.HOME = { THEME, DECOR, TOY, FX, bowlSvg, bedSvg, windowSvg, mount, refresh, refs, applyTheme, hasItem, decorSvg: (id) => (DECOR[id] ? DECOR[id]() : ''), toySvg: (id) => (TOY[id] ? TOY[id]() : '') };
})(typeof window !== 'undefined' ? window : globalThis);
