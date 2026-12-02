/* ============================================================
   pets.js — dữ liệu giống loài + bộ vẽ thú cưng bằng SVG
   Mọi thứ đều vẽ bằng code: đổi màu, hoa văn, tai, đuôi... tự do.
   ============================================================ */
(function (root) {
  'use strict';

  /* ---------- tiện ích màu ---------- */
  function h2r(h) {
    h = (h || '#888888').replace('#', '');
    if (h.length === 3) h = h.split('').map(x => x + x).join('');
    const n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function r2h(r, g, b) {
    return '#' + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  }
  // amt âm = tối đi, dương = sáng lên
  function shade(h, amt) {
    const [r, g, b] = h2r(h);
    const t = amt < 0 ? 0 : 255, p = Math.abs(amt);
    return r2h(r + (t - r) * p, g + (t - g) * p, b + (t - b) * p);
  }
  function mix(a, b, t) {
    const A = h2r(a), B = h2r(b);
    return r2h(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t);
  }
  function lum(h) { const [r, g, b] = h2r(h); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; }
  function mulberry(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  const f1 = n => Math.round(n * 10) / 10;

  /* viền lông: đường khép kín quanh hình elip, có "tua" lông */
  function furEdge(cx, cy, rx, ry, n, amp, style) {
    let d = '';
    const P = (a, k) => [cx + Math.cos(a) * (rx + k), cy + Math.sin(a) * (ry + k)];
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * Math.PI * 2 - Math.PI / 2, a1 = ((i + 1) / n) * Math.PI * 2 - Math.PI / 2, am = (a0 + a1) / 2;
      const p0 = P(a0, 0), p1 = P(a1, 0);
      if (i === 0) d += `M${f1(p0[0])} ${f1(p0[1])}`;
      if (style === 'bump') { const c = P(am, amp * 1.9); d += `Q${f1(c[0])} ${f1(c[1])} ${f1(p1[0])} ${f1(p1[1])}`; }
      else { const m = P(am, amp); d += `L${f1(m[0])} ${f1(m[1])}L${f1(p1[0])} ${f1(p1[1])}`; }
    }
    return d + 'Z';
  }

  /* ============================================================
     DỮ LIỆU GIỐNG LOÀI
     coat: base (màu lông chính) • accent (vằn/đốm/mảng/đầu mút)
           accent2 (màu phụ: mảng cam của mèo tam thể…) • light (mõm, ngực, bàn chân)
           pattern: solid|tabby|spots|rosette|patches|points|bicolor|saddle
     ============================================================ */
  const EYE = { amber: '#e0a02a', gold: '#f2c230', green: '#6fb34a', blue: '#4ba3f0', brown: '#6b3f22', copper: '#d9782b', hazel: '#8a6a2a', ice: '#a9dcf2', dark: '#2a1a14', odd: '#4ba3f0' };
  const cat = (o) => Object.assign({ form: 'cat', size: 1, bodyType: 'normal', headScale: [1, 1], ears: 'cat', earScale: [1, 1], muzzle: 'cat', fur: 'short', tail: 'long', legs: 'normal', eyeY: 178, eyeGap: 40, eyeR: 13, slit: true, nose: '#e69aa4', whiskers: true, marks: ['chest'], wrinkles: false, blurb: '' }, o);
  const dog = (o) => Object.assign({ form: 'dog', size: 1, bodyType: 'normal', headScale: [1, 1], ears: 'prick', earScale: [1, 1], muzzle: 'normal', fur: 'short', tail: 'curl', legs: 'normal', eyeY: 176, eyeGap: 36, eyeR: 12, slit: false, nose: '#26262a', whiskers: false, marks: ['chest'], wrinkles: false, blurb: '' }, o);

  const BREEDS = [
    /* ---------------- MÈO ---------------- */
    cat({
      id: 'meo-ta', name: 'Mèo ta (mướp, vằn)', origin: 'Việt Nam', blurb: 'Nhanh nhẹn, bắt chuột giỏi, sống dai và rất khôn.',
      coats: [
        { id: 'muop-vang', name: 'Mướp vàng', base: '#dca25f', accent: '#a9692f', light: '#f6e4c6', pattern: 'tabby', eye: EYE.green },
        { id: 'muop-xam', name: 'Mướp xám', base: '#9c9ca3', accent: '#5c5d66', light: '#e9e9ec', pattern: 'tabby', eye: EYE.gold },
        { id: 'tam-the', name: 'Tam thể', base: '#f6f1e8', accent: '#2e2e33', accent2: '#e58b3a', light: '#ffffff', pattern: 'patches', eye: EYE.amber },
        { id: 'den', name: 'Mèo đen', base: '#2d2d33', accent: '#1a1a1e', light: '#3b3b43', pattern: 'solid', eye: EYE.gold },
        { id: 'tuxedo', name: 'Tuxedo đen trắng', base: '#2d2d33', accent: '#1a1a1e', light: '#f8f8f8', pattern: 'bicolor', marks: ['blaze', 'chest', 'socks', 'cheeks'], eye: EYE.green },
        { id: 'cam', name: 'Vàng cam', base: '#ec9a43', accent: '#c76d1d', light: '#fbe3c0', pattern: 'tabby', eye: EYE.copper },
      ],
    }),
    cat({
      id: 'anh-long-ngan', name: 'Mèo Anh lông ngắn', origin: 'Anh Quốc', blurb: 'Mặt tròn bánh bao, thân tròn, tính tình điềm đạm.',
      size: 1.04, bodyType: 'chubby', ears: 'round', muzzle: 'catShort', tail: 'short', headScale: [1.07, 1], fur: 'plush',
      coats: [
        { id: 'xam-xanh', name: 'Xám xanh', base: '#8f9db1', accent: '#6c7a8f', light: '#b6c1d1', pattern: 'solid', eye: EYE.copper },
        { id: 'kem', name: 'Kem', base: '#ead4b3', accent: '#caa879', light: '#f7ead3', pattern: 'solid', eye: EYE.copper },
        { id: 'bac-van', name: 'Tabby bạc', base: '#b6bac2', accent: '#60646d', light: '#e5e7eb', pattern: 'tabby', eye: EYE.green },
        { id: 'trang-xam', name: 'Trắng xám', base: '#e9ebef', accent: '#8f9db1', light: '#ffffff', pattern: 'bicolor', marks: ['blaze', 'chest', 'socks'], eye: EYE.gold },
        { id: 'socola', name: 'Sô-cô-la', base: '#7a5240', accent: '#573828', light: '#a47a63', pattern: 'solid', eye: EYE.amber },
      ],
    }),
    cat({
      id: 'ba-tu', name: 'Mèo Ba Tư', origin: 'Ba Tư / Iran', blurb: 'Mặt tịt, lông dài mượt như mây, quý tộc và hơi lười.',
      size: 1.05, bodyType: 'chubby', ears: 'round', earScale: [0.85, 0.85], muzzle: 'flat', fur: 'fluffy', tail: 'plume', eyeY: 180, eyeR: 14,
      coats: [
        { id: 'trang', name: 'Trắng tuyết', base: '#fbf8f2', accent: '#e8e0d2', light: '#ffffff', pattern: 'solid', eye: EYE.copper },
        { id: 'kem', name: 'Kem', base: '#f0d9b6', accent: '#d5b27c', light: '#fbefd9', pattern: 'solid', eye: EYE.copper },
        { id: 'xam-khoi', name: 'Xám khói', base: '#8a8f9b', accent: '#5f6470', light: '#c3c7cf', pattern: 'solid', eye: EYE.amber },
        { id: 'cam', name: 'Cam', base: '#eaa561', accent: '#c47a30', light: '#f8d9b0', pattern: 'solid', eye: EYE.copper },
        { id: 'himalaya', name: 'Himalaya', base: '#f4ead9', accent: '#6e5143', light: '#fff8ec', pattern: 'points', eye: EYE.blue },
      ],
    }),
    cat({
      id: 'xiem', name: 'Mèo Xiêm', origin: 'Thái Lan (Xiêm)', blurb: 'Mắt xanh, tai to, thích nói chuyện và bám chủ.',
      size: 0.97, bodyType: 'slim', ears: 'cat', earScale: [1.1, 1.12], eyeGap: 41, tail: 'rat', headScale: [0.95, 1], muzzle: 'catLong',
      coats: [
        { id: 'seal', name: 'Seal point', base: '#efe3cf', accent: '#5a4033', light: '#f6ecda', pattern: 'points', eye: EYE.blue },
        { id: 'blue', name: 'Blue point', base: '#eceff2', accent: '#7d8ba0', light: '#f7f8fa', pattern: 'points', eye: EYE.blue },
        { id: 'choco', name: 'Chocolate point', base: '#f3eadb', accent: '#8d6548', light: '#faf3e6', pattern: 'points', eye: EYE.blue },
        { id: 'flame', name: 'Flame point', base: '#f7ead8', accent: '#dc8f50', light: '#fdf4e6', pattern: 'points', eye: EYE.blue },
      ],
    }),
    cat({
      id: 'maine-coon', name: 'Mèo Maine Coon', origin: 'Mỹ (bang Maine)', blurb: 'Mèo nhà to nhất thế giới, tai có chùm lông, hiền như chó.',
      size: 1.08, bodyType: 'wide', ears: 'tuft', fur: 'fluffy', tail: 'plume', muzzle: 'catLong', headScale: [1.02, 1.05],
      coats: [
        { id: 'nau-van', name: 'Nâu vằn', base: '#8c6c4b', accent: '#4f3b29', light: '#d3b996', pattern: 'tabby', eye: EYE.gold },
        { id: 'do-van', name: 'Cam vằn', base: '#dc8c47', accent: '#a5581c', light: '#f5d2a3', pattern: 'tabby', eye: EYE.gold },
        { id: 'den-khoi', name: 'Đen khói', base: '#3c3c45', accent: '#23232a', light: '#6a6a76', pattern: 'solid', eye: EYE.copper },
        { id: 'trang-nau', name: 'Nâu trắng', base: '#9b7650', accent: '#5b4128', light: '#fbf5ea', pattern: 'bicolor', marks: ['blaze', 'chest', 'socks', 'cheeks'], eye: EYE.green },
      ],
    }),
    cat({
      id: 'scottish-fold', name: 'Mèo tai cụp Scotland', origin: 'Scotland', blurb: 'Đôi tai cụp xuống, mặt tròn như cú mèo, rất dễ thương.',
      ears: 'fold', muzzle: 'catShort', bodyType: 'chubby', tail: 'short', headScale: [1.05, 1.02], fur: 'plush',
      coats: [
        { id: 'bac', name: 'Xám bạc vằn', base: '#aeb2ba', accent: '#5f636c', light: '#e4e6ea', pattern: 'tabby', eye: EYE.copper },
        { id: 'kem', name: 'Kem', base: '#f0dcbb', accent: '#cfae7e', light: '#fbf1dd', pattern: 'solid', eye: EYE.copper },
        { id: 'trang', name: 'Trắng', base: '#f7f5f1', accent: '#ddd6ca', light: '#ffffff', pattern: 'solid', eye: EYE.odd },
        { id: 'cam-trang', name: 'Cam trắng', base: '#ea9d52', accent: '#c4701f', light: '#fffaf1', pattern: 'bicolor', marks: ['blaze', 'chest', 'socks', 'cheeks'], eye: EYE.amber },
      ],
    }),
    cat({
      id: 'bengal', name: 'Mèo Bengal', origin: 'Mỹ (lai mèo báo)', blurb: 'Bộ lông đốm hoa mai như báo, nghịch như quỷ nhỏ.',
      ears: 'round', earScale: [0.95, 0.95], bodyType: 'normal', tail: 'long', muzzle: 'cat',
      coats: [
        { id: 'nau-rosette', name: 'Nâu hoa mai', base: '#d79a52', accent: '#5a3720', accent2: '#eab978', light: '#f8e9ce', pattern: 'rosette', eye: EYE.green },
        { id: 'snow', name: 'Snow (tuyết)', base: '#f1e2c8', accent: '#a07f58', accent2: '#f7edd9', light: '#fbf5e8', pattern: 'rosette', eye: EYE.blue },
        { id: 'bac', name: 'Silver (bạc)', base: '#d6d7da', accent: '#47474d', accent2: '#ececee', light: '#f5f5f7', pattern: 'rosette', eye: EYE.green },
        { id: 'charcoal', name: 'Charcoal', base: '#6c5a48', accent: '#2c2218', accent2: '#85705a', light: '#b9a58d', pattern: 'rosette', eye: EYE.gold },
      ],
    }),
    cat({
      id: 'ragdoll', name: 'Mèo Ragdoll', origin: 'Mỹ (California)', blurb: 'Mềm nhũn như búp bê vải khi được bế, mắt xanh biển.',
      size: 1.13, bodyType: 'wide', ears: 'round', fur: 'fluffy', tail: 'plume', muzzle: 'cat', marks: ['blaze', 'chest', 'socks'],
      coats: [
        { id: 'blue-bicolor', name: 'Blue bicolor', base: '#eef0f4', accent: '#8995a9', light: '#ffffff', pattern: 'points', ragdoll: true, eye: EYE.blue },
        { id: 'seal-mitted', name: 'Seal mitted', base: '#f1e8da', accent: '#6b4d3c', light: '#ffffff', pattern: 'points', ragdoll: true, eye: EYE.blue },
        { id: 'lilac', name: 'Lilac', base: '#f2eeee', accent: '#b7a3ae', light: '#ffffff', pattern: 'points', ragdoll: true, eye: EYE.blue },
        { id: 'flame', name: 'Flame', base: '#f6ede0', accent: '#d9924f', light: '#ffffff', pattern: 'points', ragdoll: true, eye: EYE.blue },
      ],
    }),
    cat({
      id: 'sphynx', name: 'Mèo Sphynx (không lông)', origin: 'Canada', blurb: 'Không lông, da nhăn, tai khổng lồ và cực kỳ thích sưởi ấm.',
      ears: 'big', fur: 'none', whiskers: false, wrinkles: true, tail: 'rat', bodyType: 'normal', muzzle: 'catLong', headScale: [0.98, 1],
      coats: [
        { id: 'hong', name: 'Hồng da', base: '#e8c2b0', accent: '#b98a78', light: '#f3d6c8', pattern: 'solid', eye: EYE.green },
        { id: 'xam', name: 'Xám', base: '#aaa5a3', accent: '#7a7573', light: '#c4bfbd', pattern: 'solid', eye: EYE.gold },
        { id: 'nau', name: 'Nâu sô-cô-la', base: '#9b7561', accent: '#6e5040', light: '#b89481', pattern: 'solid', eye: EYE.green },
        { id: 'tuxedo', name: 'Trắng đốm xám', base: '#f1d9cf', accent: '#9d9795', light: '#f8e8e0', pattern: 'patches', eye: EYE.blue },
      ],
    }),
    cat({
      id: 'munchkin', name: 'Mèo chân ngắn Munchkin', origin: 'Mỹ', blurb: 'Chân ngắn tũn nhưng chạy vèo vèo, đáng yêu muốn xỉu.',
      legs: 'short', size: 0.95, bodyType: 'wide', ears: 'cat', tail: 'long',
      coats: [
        { id: 'nau-van', name: 'Nâu vằn', base: '#b08760', accent: '#6a4a2e', light: '#ecd9bd', pattern: 'tabby', eye: EYE.amber },
        { id: 'cam-trang', name: 'Cam trắng', base: '#ee9f4d', accent: '#c4701f', light: '#fffaf0', pattern: 'bicolor', marks: ['blaze', 'chest', 'socks', 'cheeks'], eye: EYE.hazel },
        { id: 'xam', name: 'Xám', base: '#9aa0aa', accent: '#666b75', light: '#d4d7dc', pattern: 'solid', eye: EYE.green },
        { id: 'tam-the', name: 'Tam thể', base: '#f6f1e8', accent: '#2e2e33', accent2: '#e58b3a', light: '#ffffff', pattern: 'patches', eye: EYE.copper },
      ],
    }),

    /* ---------------- CHÓ ---------------- */
    dog({
      id: 'shiba', name: 'Chó Shiba Inu', origin: 'Nhật Bản', blurb: 'Mặt cười tinh nghịch, kiêu kỳ, "4 mắt" nổi tiếng.',
      ears: 'prick', fur: 'medium', tail: 'curl', marks: ['cheeks', 'brows', 'chest', 'socks'], muzzle: 'normal',
      coats: [
        { id: 'do', name: 'Đỏ (cam)', base: '#e48a3d', accent: '#a65a1f', light: '#fff4e2', pattern: 'bicolor', eye: EYE.dark },
        { id: 'me', name: 'Mè (sesame)', base: '#b98757', accent: '#4a3626', light: '#f6e8d2', pattern: 'bicolor', eye: EYE.dark },
        { id: 'den-nau', name: 'Đen nâu', base: '#2a2a2f', accent: '#1a1a1d', light: '#c9843a', pattern: 'bicolor', eye: EYE.dark },
        { id: 'kem', name: 'Kem trắng', base: '#f1d8ac', accent: '#cfa86d', light: '#fffaf0', pattern: 'bicolor', eye: EYE.dark },
      ],
    }),
    dog({
      id: 'corgi', name: 'Chó Corgi', origin: 'Xứ Wales', blurb: 'Chân ngắn, mông tròn như bánh bao, tai dơi khổng lồ.',
      ears: 'corgi', legs: 'short', bodyType: 'wide', size: 0.95, tail: 'stub', fur: 'medium', marks: ['blaze', 'cheeks', 'chest', 'socks'], muzzle: 'normal',
      coats: [
        { id: 'do-trang', name: 'Đỏ trắng', base: '#e49a47', accent: '#b0702a', light: '#ffffff', pattern: 'bicolor', eye: EYE.dark },
        { id: 'tam-sac', name: 'Tam sắc', base: '#2a2a2f', accent: '#1a1a1d', light: '#ffffff', pattern: 'bicolor', tan: '#c98a45', eye: EYE.dark },
        { id: 'sable', name: 'Sable', base: '#c58b4d', accent: '#7c5226', light: '#fff6e6', pattern: 'bicolor', eye: EYE.dark },
        { id: 'fawn', name: 'Vàng nhạt', base: '#ebc189', accent: '#c99a5c', light: '#ffffff', pattern: 'bicolor', eye: EYE.dark },
      ],
    }),
    dog({
      id: 'golden', name: 'Chó Golden Retriever', origin: 'Scotland', blurb: 'Hiền lành, thân thiện với tất cả mọi người.',
      size: 1.12, ears: 'floppy', fur: 'long', tail: 'plume', muzzle: 'normal', marks: ['chest'],
      coats: [
        { id: 'vang', name: 'Vàng', base: '#e5ae58', accent: '#b57d2a', light: '#f7dc9f', pattern: 'solid', eye: EYE.dark },
        { id: 'kem', name: 'Vàng kem', base: '#f0d79c', accent: '#d2b068', light: '#fbefcb', pattern: 'solid', eye: EYE.dark },
        { id: 'do', name: 'Đỏ đồng', base: '#b45f2b', accent: '#7e3d17', light: '#d98c52', pattern: 'solid', eye: EYE.dark },
      ],
    }),
    dog({
      id: 'labrador', name: 'Chó Labrador', origin: 'Canada', blurb: 'Lông ngắn, đuôi như cái chổi quét, mê bơi và mê ăn.',
      size: 1.1, ears: 'floppy', earScale: [0.9, 0.9], fur: 'short', tail: 'otter', muzzle: 'normal', bodyType: 'wide', marks: ['chest'],
      coats: [
        { id: 'vang', name: 'Vàng', base: '#ebc27a', accent: '#c29445', light: '#f7e0ae', pattern: 'solid', eye: EYE.dark },
        { id: 'socola', name: 'Sô-cô-la', base: '#6d4630', accent: '#4a2c1c', light: '#8e6347', pattern: 'solid', eye: EYE.hazel },
        { id: 'den', name: 'Đen', base: '#2b2b30', accent: '#18181b', light: '#3e3e45', pattern: 'solid', eye: EYE.dark },
      ],
    }),
    dog({
      id: 'husky', name: 'Chó Husky Siberia', origin: 'Siberia (Nga)', blurb: 'Mắt băng giá, tru như sói, thích kéo xe tuyết.',
      ears: 'prick', fur: 'fluffy', tail: 'curl', muzzle: 'normal', eyeR: 12.5, marks: ['cheeks', 'chest', 'socks', 'mask', 'brows'],
      coats: [
        { id: 'xam-trang', name: 'Xám trắng', base: '#6f7783', accent: '#3d434c', light: '#ffffff', pattern: 'bicolor', eye: EYE.ice },
        { id: 'den-trang', name: 'Đen trắng', base: '#2c2c33', accent: '#16161a', light: '#ffffff', pattern: 'bicolor', eye: EYE.blue },
        { id: 'do-trang', name: 'Đỏ trắng', base: '#b5663a', accent: '#7c3f1e', light: '#ffffff', pattern: 'bicolor', eye: EYE.hazel },
        { id: 'trang', name: 'Trắng tinh', base: '#f1f1f2', accent: '#cfd3d8', light: '#ffffff', pattern: 'bicolor', eye: EYE.ice },
      ],
    }),
    dog({
      id: 'pug', name: 'Chó Pug (Mặt xệ)', origin: 'Trung Quốc', blurb: 'Mặt nhăn, mắt tròn xoe, ngáy khò khè và rất ham vui.',
      size: 0.9, bodyType: 'chubby', ears: 'rose', muzzle: 'flat', tail: 'curl', wrinkles: true, headScale: [1.06, 0.98], eyeR: 14, fur: 'short', marks: ['chest'],
      coats: [
        { id: 'fawn', name: 'Vàng nâu (fawn)', base: '#dcb685', accent: '#2d2928', light: '#f0d9b4', pattern: 'solid', muzzleColor: 'accent', eye: EYE.dark },
        { id: 'den', name: 'Đen tuyền', base: '#2b2b30', accent: '#2b2b30', light: '#3d3d44', pattern: 'solid', muzzleColor: 'accent', eye: EYE.dark },
        { id: 'bac', name: 'Bạc', base: '#cfcac3', accent: '#3a3634', light: '#e5e1da', pattern: 'solid', muzzleColor: 'accent', eye: EYE.dark },
      ],
    }),
    dog({
      id: 'poodle', name: 'Chó Poodle', origin: 'Pháp / Đức', blurb: 'Lông xoăn như mây, thông minh bậc nhất trong các loài chó.',
      size: 0.95, ears: 'poodle', fur: 'curly', tail: 'pom', muzzle: 'long', bodyType: 'normal', marks: [],
      coats: [
        { id: 'trang', name: 'Trắng', base: '#fbf9f5', accent: '#e4ded2', light: '#ffffff', pattern: 'solid', eye: EYE.dark },
        { id: 'socola', name: 'Nâu sô-cô-la', base: '#6f4b39', accent: '#4a2f22', light: '#8a6450', pattern: 'solid', eye: EYE.dark },
        { id: 'apricot', name: 'Apricot', base: '#e8b27e', accent: '#c4864d', light: '#f5d3ab', pattern: 'solid', eye: EYE.dark },
        { id: 'den', name: 'Đen', base: '#2b2b30', accent: '#18181b', light: '#3a3a42', pattern: 'solid', eye: EYE.dark },
        { id: 'bac', name: 'Bạc', base: '#a9abb2', accent: '#7c7e86', light: '#cfd0d5', pattern: 'solid', eye: EYE.dark },
      ],
    }),
    dog({
      id: 'chihuahua', name: 'Chó Chihuahua', origin: 'Mexico', blurb: 'Bé nhất thế giới chó nhưng tính cách như chúa sơn lâm.',
      size: 0.78, headScale: [1.14, 1.12], ears: 'bat', earScale: [1.15, 1.2], muzzle: 'short', tail: 'whip', eyeR: 14, fur: 'short', marks: ['chest'],
      coats: [
        { id: 'vang', name: 'Vàng nâu', base: '#dba46a', accent: '#a9743a', light: '#f3dcb5', pattern: 'solid', eye: EYE.dark },
        { id: 'den-nau', name: 'Đen nâu', base: '#2a2a2f', accent: '#1a1a1d', light: '#bf7d3c', pattern: 'bicolor', marks: ['cheeks', 'brows', 'chest'], eye: EYE.dark },
        { id: 'kem', name: 'Kem', base: '#f0dcb8', accent: '#cfb688', light: '#fbf0d6', pattern: 'solid', eye: EYE.dark },
        { id: 'socola', name: 'Sô-cô-la', base: '#7a5240', accent: '#573828', light: '#a47a63', pattern: 'solid', eye: EYE.hazel },
      ],
    }),
    dog({
      id: 'dalmatian', name: 'Chó Đốm (Dalmatian)', origin: 'Croatia', blurb: 'Trắng đốm đen như bò sữa, chạy bền và rất năng động.',
      size: 1.08, ears: 'floppy', earScale: [0.85, 0.85], fur: 'short', tail: 'whip', muzzle: 'normal', marks: [],
      coats: [
        { id: 'den', name: 'Đốm đen', base: '#faf8f4', accent: '#27272b', light: '#ffffff', pattern: 'spots', eye: EYE.dark },
        { id: 'gan', name: 'Đốm gan', base: '#faf8f4', accent: '#7a4b30', light: '#ffffff', pattern: 'spots', eye: EYE.hazel },
      ],
    }),
    dog({
      id: 'gsd', name: 'Chó Béc-giê Đức', origin: 'Đức', blurb: 'Dũng cảm, trung thành, giỏi làm chó nghiệp vụ.',
      size: 1.06, ears: 'prick', earScale: [1.1, 1.18], muzzle: 'long', fur: 'medium', tail: 'plume', bodyType: 'wide', marks: ['chest'],
      coats: [
        { id: 'den-vang', name: 'Đen vàng (saddle)', base: '#c98d48', accent: '#27272b', light: '#e3b97d', pattern: 'saddle', eye: EYE.dark },
        { id: 'den', name: 'Đen tuyền', base: '#2a2a2f', accent: '#17171a', light: '#3b3b42', pattern: 'solid', eye: EYE.dark },
        { id: 'sable', name: 'Sable', base: '#8d6b46', accent: '#3b2a1b', light: '#c7a273', pattern: 'saddle', eye: EYE.dark },
        { id: 'trang', name: 'Trắng', base: '#f6f3ee', accent: '#e0d8cb', light: '#ffffff', pattern: 'solid', eye: EYE.dark },
      ],
    }),
    dog({
      id: 'phu-quoc', name: 'Chó Phú Quốc (xoáy lưng)', origin: 'Đảo Phú Quốc, Việt Nam', blurb: 'Giống chó quý của Việt Nam, có xoáy lông trên lưng, lanh lợi.',
      ears: 'prick', earScale: [1.05, 1.05], muzzle: 'normal', tail: 'saber', fur: 'short', bodyType: 'normal', marks: ['chest'],
      coats: [
        { id: 'van', name: 'Vện', base: '#8d6c49', accent: '#3a2a1c', light: '#d1b48b', pattern: 'tabby', eye: EYE.dark },
        { id: 'vang', name: 'Vàng đất', base: '#c3874a', accent: '#8b5628', light: '#e9c898', pattern: 'solid', eye: EYE.dark },
        { id: 'den', name: 'Đen', base: '#2b2b30', accent: '#18181b', light: '#44444c', pattern: 'solid', eye: EYE.dark },
        { id: 'trang-dom', name: 'Trắng đốm vàng', base: '#f6f0e4', accent: '#c78b4a', light: '#ffffff', pattern: 'patches', eye: EYE.dark },
      ],
    }),
    dog({
      id: 'samoyed', name: 'Chó Samoyed', origin: 'Siberia (Nga)', blurb: 'Luôn "cười", lông trắng như tuyết, thân thiện cực kỳ.',
      size: 1.05, ears: 'prick', earScale: [0.78, 0.8], fur: 'fluffy', tail: 'curlFluffy', muzzle: 'normal', smile: true, marks: [],
      coats: [
        { id: 'trang', name: 'Trắng tuyết', base: '#fbfbfa', accent: '#e5e3df', light: '#ffffff', pattern: 'solid', eye: EYE.dark },
        { id: 'bisc', name: 'Biscuit (kem)', base: '#f1e1c6', accent: '#d9be90', light: '#fbf1dc', pattern: 'solid', eye: EYE.dark },
      ],
    }),
    dog({
      id: 'bulldog-phap', name: 'Chó Bulldog Pháp', origin: 'Pháp', blurb: 'Tai dơi, mũi tẹt, thân vạm vỡ và hay làm nũng.',
      size: 0.95, bodyType: 'wide', ears: 'bat', muzzle: 'flat', tail: 'stub', wrinkles: true, fur: 'short', headScale: [1.08, 0.98], eyeR: 13.5, marks: ['chest'],
      coats: [
        { id: 'kem', name: 'Kem', base: '#ead3ac', accent: '#cdae7e', light: '#f7ead0', pattern: 'solid', muzzleColor: 'base', eye: EYE.dark },
        { id: 'brindle', name: 'Vện đen', base: '#4a4443', accent: '#1d1b1b', light: '#8d8684', pattern: 'tabby', muzzleColor: 'base', eye: EYE.dark },
        { id: 'pied', name: 'Trắng nâu', base: '#f6f1e8', accent: '#a9733f', light: '#ffffff', pattern: 'patches', muzzleColor: 'base', eye: EYE.dark },
        { id: 'xanh', name: 'Xám xanh', base: '#7d8794', accent: '#59616d', light: '#a9b1bc', pattern: 'solid', muzzleColor: 'base', eye: EYE.hazel },
      ],
    }),
    dog({
      id: 'beagle', name: 'Chó Beagle', origin: 'Anh Quốc', blurb: 'Mũi thính nhất nhì, tai cụp dài, mê đánh hơi và đồ ăn.',
      size: 0.97, ears: 'floppy', earScale: [1, 1.05], fur: 'short', tail: 'whip', muzzle: 'normal', marks: ['blaze', 'cheeks', 'chest', 'socks', 'saddle'],
      coats: [
        { id: 'tricolor', name: 'Ba màu', base: '#b8763c', accent: '#2a2a2f', light: '#fffaf0', pattern: 'bicolor', eye: EYE.hazel },
        { id: 'chanh', name: 'Chanh trắng', base: '#e8c88f', accent: '#cfa96a', light: '#fffaf0', pattern: 'bicolor', marks: ['blaze', 'cheeks', 'chest', 'socks'], eye: EYE.hazel },
      ],
    }),
    dog({
      id: 'cho-ta', name: 'Chó ta (chó cỏ)', origin: 'Việt Nam', blurb: 'Lanh lợi, trung thành, ăn gì cũng ngon, giữ nhà cực giỏi.',
      ears: 'semi', muzzle: 'normal', tail: 'saber', fur: 'short', size: 1, marks: ['chest'],
      coats: [
        { id: 'vang', name: 'Vàng', base: '#d9a05a', accent: '#a9702f', light: '#f2d6a6', pattern: 'solid', eye: EYE.dark },
        { id: 'den-trang', name: 'Đen đốm trắng', base: '#2d2d33', accent: '#2d2d33', light: '#fbf8f2', pattern: 'bicolor', marks: ['blaze', 'chest', 'socks', 'cheeks'], eye: EYE.dark },
        { id: 'van', name: 'Vện', base: '#9a7a52', accent: '#44301f', light: '#d9c19c', pattern: 'tabby', eye: EYE.dark },
        { id: 'tam-the', name: 'Đốm tam thể', base: '#f6f1e8', accent: '#2e2e33', accent2: '#d98b44', light: '#ffffff', pattern: 'patches', eye: EYE.dark },
      ],
    }),
  ];
  const BREED_BY_ID = {}; BREEDS.forEach(b => BREED_BY_ID[b.id] = b);

  const PATTERNS = [
    ['solid', 'Trơn một màu'], ['tabby', 'Vằn (tabby)'], ['spots', 'Đốm tròn'], ['rosette', 'Hoa mai'],
    ['patches', 'Mảng loang'], ['points', 'Đầu mút sẫm (point)'], ['bicolor', 'Hai màu (có mảng trắng)'], ['saddle', 'Yên ngựa'],
  ];
  const ACCESSORIES = [['none', 'Không'], ['collar', 'Vòng cổ + chuông'], ['bow', 'Nơ cổ'], ['bandana', 'Khăn bandana'], ['crown', 'Vương miện'], ['flower', 'Hoa cài tai'], ['hat', 'Mũ Noel']];

  function defaultConfig(breedId, coatIdx) {
    const b = BREED_BY_ID[breedId] || BREEDS[0];
    const c = b.coats[coatIdx || 0];
    return {
      form: b.form, breed: b.id, coat: c.id,
      base: c.base, accent: c.accent, accent2: c.accent2 || mix(c.accent, c.base, .35), light: c.light,
      pattern: c.pattern, eye: c.eye, accessory: 'collar', accColor: '#e0524d',
    };
  }

  /* ============================================================
     HÌNH DẠNG TAI / ĐUÔI
     ============================================================ */
  // mỗi tai: back (vẽ trước đầu), front (vẽ sau đầu); inner = màu trong tai
  function earPaths(type) {
    switch (type) {
      case 'cat': return { back: ['M122 170 Q104 112 118 72 Q152 84 184 124 Z', 'M133 150 Q124 116 128 94 Q150 104 168 128 Z'] };
      case 'tuft': return { back: ['M120 172 Q98 108 108 58 Q150 74 184 124 Z', 'M132 150 Q122 108 122 84 Q148 98 168 128 Z'], tuft: 'M108 58 L102 40 M112 62 L112 38 M117 66 L123 44' };
      case 'big': return { back: ['M126 176 Q86 104 98 44 Q150 62 186 124 Z', 'M132 152 Q108 106 112 70 Q146 86 170 128 Z'] };
      case 'round': return { back: ['M124 168 Q104 124 122 100 Q158 104 184 130 Z', 'M134 150 Q122 124 132 112 Q154 116 168 132 Z'] };
      case 'fold': return { front: ['M120 150 Q132 112 188 118 Q196 130 184 140 Q152 134 134 168 Z', ''] };
      case 'prick': return { back: ['M128 156 Q112 108 130 72 Q160 82 184 122 Z', 'M138 140 Q128 108 136 90 Q154 98 168 126 Z'] };
      case 'corgi': return { back: ['M122 158 Q100 102 118 58 Q160 66 186 122 Z', 'M134 142 Q120 102 124 80 Q150 88 170 126 Z'] };
      case 'semi': return { back: ['M124 150 Q108 106 126 82 Q148 80 174 118 Q132 100 124 150 Z', ''], droop: true };
      case 'bat': return { back: ['M130 158 Q106 106 124 68 Q150 62 180 124 Z', 'M138 144 Q122 108 130 86 Q148 84 168 126 Z'] };
      case 'floppy': return { front: ['M130 128 C98 128 90 200 98 236 C108 258 142 244 146 214 C152 176 152 134 130 128 Z', ''] };
      case 'rose': return { front: ['M126 140 Q104 134 100 160 Q106 190 136 178 Q150 160 150 146 Z', 'M130 148 Q116 148 114 162 Q120 174 136 170 Z'] };
      case 'poodle': return { front: ['__poodle__', ''] };
      default: return { back: ['', ''] };
    }
  }

  function tailPaths(b) {
    // trả về {d, w, len(%)}; điểm gốc đuôi ~ (268,380)
    switch (b.tail) {
      case 'long': return { d: 'M268 384 C338 384 358 330 340 276 C334 258 352 250 356 266', w: 22 };
      case 'plume': return { d: 'M266 384 C340 392 372 332 346 266 C340 250 322 262 328 282', w: 40, fluffy: true };
      case 'rat': return { d: 'M268 388 C330 392 366 350 350 300 C346 286 358 276 364 288', w: 10, tip: true };
      case 'short': return { d: 'M268 384 C298 386 314 370 308 352', w: 26 };
      case 'curl': return { d: 'M266 372 C318 368 332 318 296 298 C272 288 262 310 280 318', w: 28 };
      case 'curlFluffy': return { d: 'M264 372 C324 372 344 316 302 288 C272 272 258 304 282 316', w: 44, fluffy: true };
      case 'stub': return { d: 'M262 388 L276 386', w: 18 };
      case 'pom': return { d: 'M266 386 C286 380 296 370 300 356', w: 11, pom: [300, 350, 20] };
      case 'whip': return { d: 'M268 388 C318 388 346 358 346 316', w: 14, tip: true };
      case 'otter': return { d: 'M268 388 C310 394 336 380 346 360', w: 24 };
      case 'saber': return { d: 'M268 386 C320 388 348 340 342 292', w: 22 };
      default: return { d: 'M268 384 C298 386 314 370 308 352', w: 22 };
    }
  }

  /* ============================================================
     HOA VĂN (cắt theo hình dáng thân/đầu)
     ============================================================ */
  function patternBody(c, b, rnd, clipId) {
    const A = c.accent, A2 = c.accent2, L = c.light, B = c.base;
    let s = '';
    switch (c.pattern) {
      case 'tabby':
        for (let i = 0; i < 6; i++) { const y = 252 + i * 24; s += `<path d="M96 ${y} Q150 ${y + 14} 200 ${y + 4} Q250 ${y - 6} 304 ${y + 10}" stroke="${A}" stroke-width="${8 + (i % 2) * 2}" fill="none" stroke-linecap="round" opacity=".85"/>`; }
        s += `<path d="M158 328h32M158 350h32M210 328h32M210 350h32M116 340h40M244 340h40" stroke="${A}" stroke-width="7" stroke-linecap="round" opacity=".85"/>`;
        break;
      case 'spots': {
        for (let i = 0; i < 20; i++) { const x = 104 + rnd() * 192, y = 246 + rnd() * 150, r = 4 + rnd() * 8; s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${A}"/>`; }
        break; }
      case 'rosette':
        for (let i = 0; i < 12; i++) { const x = 108 + rnd() * 184, y = 250 + rnd() * 140, r = 9 + rnd() * 6; s += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(r)}" ry="${f1(r * .8)}" fill="${A2}" stroke="${A}" stroke-width="5" transform="rotate(${f1(rnd() * 360)} ${f1(x)} ${f1(y)})"/>`; }
        break;
      case 'patches': {
        const cols = [A, A2 || A, A];
        for (let i = 0; i < 4; i++) { const x = 110 + rnd() * 180, y = 250 + rnd() * 120, rx = 24 + rnd() * 26, ry = 18 + rnd() * 22; s += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="${cols[i % 3]}" transform="rotate(${f1(rnd() * 180)} ${f1(x)} ${f1(y)})"/>`; }
        break; }
      case 'points':
        if (c.ragdoll) { /* ragdoll: chân sau sẫm, ngực trắng */ s += `<ellipse cx="132" cy="354" rx="40" ry="48" fill="${A}" opacity=".35"/><ellipse cx="268" cy="354" rx="40" ry="48" fill="${A}" opacity=".35"/>`; }
        else { s += `<ellipse cx="128" cy="396" rx="34" ry="16" fill="${A}"/><ellipse cx="272" cy="396" rx="34" ry="16" fill="${A}"/><rect x="158" y="372" width="34" height="30" rx="12" fill="${A}"/><rect x="208" y="372" width="34" height="30" rx="12" fill="${A}"/>`; }
        break;
      case 'bicolor': {
        const m = c.marks || b.marks;
        if (m.includes('saddle')) s += `<path d="M104 330 Q100 262 150 240 Q200 226 250 240 Q300 262 296 330 Q250 296 200 296 Q150 296 104 330Z" fill="${A}"/>`;
        if (m.includes('chest')) s += `<path d="M150 246 C150 300 140 360 148 402 L252 402 C260 360 250 300 250 246 Q200 262 150 246Z" fill="${L}"/>`;
        if (m.includes('socks')) s += `<rect x="156" y="364" width="38" height="40" rx="14" fill="${L}"/><rect x="206" y="364" width="38" height="40" rx="14" fill="${L}"/><ellipse cx="128" cy="396" rx="34" ry="14" fill="${L}"/><ellipse cx="272" cy="396" rx="34" ry="14" fill="${L}"/>`;
        break; }
      case 'saddle':
        s += `<path d="M96 340 Q92 250 150 232 Q200 222 250 232 Q308 250 304 340 Q250 292 200 292 Q150 292 96 340Z" fill="${A}"/>`;
        break;
    }
    return s;
  }

  function patternHead(c, b, rnd, dogHead) {
    const A = c.accent, A2 = c.accent2, L = c.light, B = c.base;
    let s = '';
    switch (c.pattern) {
      case 'tabby':
        s += `<path d="M200 118 V146 M186 120 L190 144 M214 120 L210 144" stroke="${A}" stroke-width="6" stroke-linecap="round" fill="none"/>`;
        s += `<path d="M120 190 L148 194 M122 206 L148 206 M280 190 L252 194 M278 206 L252 206" stroke="${A}" stroke-width="5" stroke-linecap="round"/>`;
        break;
      case 'spots':
        for (let i = 0; i < 7; i++) { const x = 130 + rnd() * 140, y = 124 + rnd() * 100, r = 3.5 + rnd() * 5; if (Math.abs(x - 200) < 20 && y > 195) continue; s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${A}"/>`; }
        break;
      case 'rosette':
        s += `<path d="M200 118 V144 M184 120 L188 142 M216 120 L212 142 M122 192 L148 198 M126 210 L148 210 M278 192 L252 198 M274 210 L252 210" stroke="${A}" stroke-width="5" stroke-linecap="round"/>`;
        break;
      case 'patches':
        s += `<ellipse cx="148" cy="156" rx="40" ry="38" fill="${A}" transform="rotate(-20 148 156)"/>`;
        s += `<ellipse cx="256" cy="200" rx="28" ry="30" fill="${A2 || A}"/>`;
        s += `<ellipse cx="236" cy="132" rx="22" ry="14" fill="${A2 || A}" opacity=".95"/>`;
        break;
      case 'points':
        s += `<ellipse cx="200" cy="208" rx="${b.muzzle === 'flat' ? 60 : 50}" ry="${b.muzzle === 'flat' ? 48 : 42}" fill="url(#pt_%UID%)"/>`;
        break;
      case 'bicolor': {
        const m = c.marks || b.marks;
        const tan = c.tan;
        if (m.includes('cheeks')) s += `<path d="M118 192 Q150 176 200 198 Q250 176 282 192 L282 232 Q250 262 200 262 Q150 262 118 232Z" fill="${L}"/>`;
        if (m.includes('mask')) s += `<path d="M200 118 L176 170 Q200 190 224 170Z" fill="${L}" opacity=".95"/><ellipse cx="164" cy="184" rx="22" ry="18" fill="${L}"/><ellipse cx="236" cy="184" rx="22" ry="18" fill="${L}"/>`;
        if (m.includes('blaze')) s += `<path d="M200 118 L184 168 Q200 200 216 168Z" fill="${L}"/>`;
        if (tan) s += `<ellipse cx="164" cy="158" rx="10" ry="6" fill="${tan}"/><ellipse cx="236" cy="158" rx="10" ry="6" fill="${tan}"/><path d="M118 192 Q150 176 200 198 Q250 176 282 192 L282 232 Q250 262 200 262 Q150 262 118 232Z" fill="${tan}" opacity=".9"/>`;
        break; }
      case 'saddle':
        s += `<path d="M200 118 L176 164 Q200 190 224 164Z" fill="${A}" opacity=".9"/>`;
        s += `<ellipse cx="200" cy="228" rx="${b.muzzle === 'long' ? 38 : 40}" ry="32" fill="${A}" opacity=".95"/>`;
        s += `<path d="M126 150 Q150 120 200 118 Q250 120 274 150 Q250 138 200 142 Q150 138 126 150Z" fill="${A}" opacity=".8"/>`;
        break;
    }
    return s;
  }

  /* ============================================================
     VẼ THÚ CƯNG
     ============================================================ */
  let _uid = 0;
  /**
   * cfg: { form, breed, base, accent, accent2, light, pattern, eye, accessory, accColor }
   * opt: { view: 'full' | 'head', anim: true|false }
   */
  function renderPet(cfg, opt) {
    opt = opt || {};
    const b = BREED_BY_ID[cfg.breed] || BREEDS[0];
    const coatDef = b.coats.find(x => x.id === cfg.coat) || b.coats[0];
    const c = {
      base: cfg.base || coatDef.base, accent: cfg.accent || coatDef.accent,
      accent2: cfg.accent2 || coatDef.accent2 || mix(coatDef.accent, coatDef.base, .35),
      light: cfg.light || coatDef.light, pattern: cfg.pattern || coatDef.pattern,
      marks: coatDef.marks, tan: coatDef.tan, ragdoll: coatDef.ragdoll, muzzleColor: coatDef.muzzleColor,
    };
    const eyeCol = cfg.eye || coatDef.eye || EYE.amber;
    const uid = 'u' + (++_uid);
    const rnd = mulberry(hashStr(b.id + (cfg.coat || '')));
    const rnd2 = mulberry(hashStr(b.id + 'h'));
    const isCat = b.form === 'cat';
    const hairless = b.fur === 'none';
    const base = c.base, light = c.light, accent = c.accent;
    const ol = '#3b2a2c';
    const baseSh = shade(base, -.12);
    const pad = isCat ? '#f2a9b3' : '#f0a0a8';
    const noseCol = b.nose !== '#26262a' ? b.nose : (lum(base) < .2 ? '#4a3f45' : '#26262a');
    const olc = mix(shade(base, -.62), '#2a1d4a', .32);
    const stroke = `stroke="url(#ln_${uid})" stroke-width="4.8" stroke-linejoin="round" stroke-linecap="round"`;
    const stroke2 = `stroke="url(#ln2_${uid})" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"`;
    const fluffy = b.fur === 'fluffy' || b.fur === 'long' || b.fur === 'curly';

    /* ---- thân ---- */
    const bodyD = fluffy
      ? furEdge(200, 320, 90, 82, b.fur === 'curly' ? 14 : 18, b.fur === 'curly' ? 7 : 8, b.fur === 'curly' ? 'bump' : 'zig')
      : 'M200 232 C142 232 110 284 113 340 C116 386 150 401 200 401 C250 401 284 386 287 340 C290 284 258 232 200 232Z';
    const shortLegs = b.legs === 'short';
    const legTop = shortLegs ? 350 : 292, legH = 400 - legTop;
    const pawL = c.pattern === 'bicolor' && (c.marks || b.marks).includes('socks') ? light : (c.pattern === 'points' && !c.ragdoll ? c.accent : base);
    const hindL = pawL;
    const showBib = !hairless && c.pattern !== 'points' && c.pattern !== 'bicolor' && (b.marks || []).includes('chest');
    const bibCol = c.pattern === 'bicolor' ? light : light;
    const bodyShape = (extra) => `
      <path d="${bodyD}" fill="${base}" ${stroke} ${extra || ''}/>
      <ellipse cx="132" cy="${shortLegs ? 366 : 352}" rx="38" ry="${shortLegs ? 34 : 46}" fill="${base}" ${stroke}/>
      <ellipse cx="268" cy="${shortLegs ? 366 : 352}" rx="38" ry="${shortLegs ? 34 : 46}" fill="${base}" ${stroke}/>`;
    const clipBody = `<clipPath id="cb_${uid}"><path d="${bodyD}"/><ellipse cx="132" cy="${shortLegs ? 366 : 352}" rx="38" ry="${shortLegs ? 34 : 46}"/><ellipse cx="268" cy="${shortLegs ? 366 : 352}" rx="38" ry="${shortLegs ? 34 : 46}"/><rect x="158" y="${legTop}" width="34" height="${legH}" rx="15"/><rect x="208" y="${legTop}" width="34" height="${legH}" rx="15"/></clipPath>`;

    const bodyG = `
      <g transform="translate(200 400) scale(${f1((b.bodyType === 'wide' ? 1.08 : b.bodyType === 'chubby' ? 1.05 : b.bodyType === 'slim' ? .9 : 1) * .94)} .94) translate(-200 -400)"><g class="body-g">
        ${fluffy ? `<path d="${furEdge(200, 262, 74, 38, 14, 9, b.fur === 'curly' ? 'bump' : 'zig')}" fill="${base}" ${stroke2}/>` : ''}
        ${bodyShape()}
        <g clip-path="url(#cb_${uid})">
          <path d="${bodyD}" fill="${base}"/>
          ${patternBody(c, b, rnd)}
          ${showBib ? `<ellipse cx="200" cy="${shortLegs ? 330 : 296}" rx="32" ry="${shortLegs ? 50 : 46}" fill="${bibCol}" opacity=".95"/>` : ''}
          <path d="M120 400 Q200 370 284 400" stroke="${shade(base, -.4)}" stroke-width="18" fill="none" stroke-linecap="round" opacity=".14"/>
          <rect x="90" y="226" width="220" height="180" fill="url(#lt_${uid})"/>
          <path d="${bodyD}" fill="none" stroke="url(#rm_${uid})" stroke-width="12"/>
          ${hairless && b.wrinkles ? `<path d="M120 300q20 6 36-4M244 296q16 10 38 4M150 346q14 6 30 0M222 346q14 6 30 0" stroke="${accent}" stroke-width="2.5" fill="none" opacity=".55"/>` : ''}
        </g>
        <path d="${bodyD}" fill="none" ${stroke}/>
        <ellipse cx="132" cy="${shortLegs ? 366 : 352}" rx="38" ry="${shortLegs ? 34 : 46}" fill="none" ${stroke2}/>
        <ellipse cx="268" cy="${shortLegs ? 366 : 352}" rx="38" ry="${shortLegs ? 34 : 46}" fill="none" ${stroke2}/>
        <ellipse cx="128" cy="397" rx="30" ry="12" fill="${hindL}" ${stroke}/>
        <ellipse cx="272" cy="397" rx="30" ry="12" fill="${hindL}" ${stroke}/>
        <rect x="158" y="${legTop}" width="34" height="${legH}" rx="16" fill="${base}" ${stroke}/>
        <rect x="208" y="${legTop}" width="34" height="${legH}" rx="16" fill="${base}" ${stroke}/>
        <g clip-path="url(#cb_${uid})">
          ${showBib ? `<rect x="162" y="${legTop + 10}" width="26" height="${legH - 4}" rx="12" fill="${base}"/><rect x="212" y="${legTop + 10}" width="26" height="${legH - 4}" rx="12" fill="${base}"/>` : ''}
          ${c.pattern === 'tabby' ? `<path d="M158 ${legTop + 40}h34M208 ${legTop + 40}h34" stroke="${accent}" stroke-width="6" stroke-linecap="round" opacity=".8"/>` : ''}
          ${c.pattern === 'points' && !c.ragdoll ? `<rect x="158" y="372" width="34" height="30" rx="12" fill="${accent}"/><rect x="208" y="372" width="34" height="30" rx="12" fill="${accent}"/>` : ''}
          ${c.pattern === 'bicolor' && (c.marks || b.marks).includes('socks') ? `<rect x="158" y="368" width="34" height="34" rx="13" fill="${light}"/><rect x="208" y="368" width="34" height="34" rx="13" fill="${light}"/>` : ''}
          ${c.ragdoll ? `<rect x="158" y="368" width="34" height="34" rx="13" fill="${light}"/><rect x="208" y="368" width="34" height="34" rx="13" fill="${light}"/>` : ''}
        </g>
        <rect x="158" y="${legTop}" width="34" height="${legH}" rx="16" fill="none" ${stroke}/>
        <rect x="208" y="${legTop}" width="34" height="${legH}" rx="16" fill="none" ${stroke}/>
        <ellipse cx="175" cy="397" rx="21" ry="11" fill="${c.pattern === 'points' && !c.ragdoll ? accent : (c.ragdoll || (c.pattern === 'bicolor' && (c.marks || b.marks).includes('socks')) ? light : base)}" ${stroke}/>
        <ellipse cx="225" cy="397" rx="21" ry="11" fill="${c.pattern === 'points' && !c.ragdoll ? accent : (c.ragdoll || (c.pattern === 'bicolor' && (c.marks || b.marks).includes('socks')) ? light : base)}" ${stroke}/>
        <path d="M168 399v-5M176 400v-6M184 399v-5M218 399v-5M226 400v-6M234 399v-5" stroke="${ol}" stroke-width="2" stroke-linecap="round" opacity=".55"/>
        ${accNeck(cfg, b)}
      </g></g>`;

    /* ---- đuôi ---- */
    const T = tailPaths(b);
    let tailSvg = '';
    {
      const w = T.w;
      tailSvg += `<path d="${T.d}" fill="none" stroke="url(#ln_${uid})" stroke-width="${w + 6}" stroke-linecap="round" stroke-linejoin="round"/>`;
      tailSvg += `<path d="${T.d}" fill="none" stroke="${base}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
      const P = (dash, col, wd, extra) => `<path d="${T.d}" pathLength="100" fill="none" stroke="${col}" stroke-width="${wd || w}" stroke-linecap="${extra || 'butt'}" stroke-dasharray="${dash}"/>`;
      if (c.pattern === 'tabby') tailSvg += P('7 10', accent, w - 2);
      else if (c.pattern === 'rosette' || c.pattern === 'spots') tailSvg += P('.1 11', accent, w * .5, 'round');
      else if (c.pattern === 'patches') tailSvg += P('0 40 25 35', accent, w);
      else if (c.pattern === 'points' && !c.ragdoll) tailSvg += P('100 0', accent, w);
      else if (c.pattern === 'points' && c.ragdoll) tailSvg += P('100 0', accent, w * .98);
      else if (c.pattern === 'bicolor' && (c.marks || b.marks).includes('socks')) tailSvg += P('0 84 16', light, w);
      else if (c.pattern === 'saddle') tailSvg += P('0 50 50', accent, w);
      if (T.fluffy) tailSvg += `<path d="${T.d}" fill="none" stroke="${shade(base, .08)}" stroke-width="${w * .42}" stroke-linecap="round" opacity=".5"/>`;
      if (T.pom) tailSvg += `<path d="${furEdge(T.pom[0], T.pom[1], T.pom[2], T.pom[2], 10, 5, 'bump')}" fill="${base}" ${stroke2}/>`;
    }
    const tailG = `<g class="tail-g">${tailSvg}</g>`;

    /* ---- đầu ---- */
    const hs = b.headScale;
    const eyeY = b.eyeY, gap = b.eyeGap, er = b.eyeR;
    const muz = b.muzzle;
    const flat = muz === 'flat';
    const noseY = isCat ? (flat ? 200 : muz === 'catShort' ? 202 : 204) : (flat ? 200 : muz === 'long' ? 212 : muz === 'short' ? 206 : 208);
    const mouthY = isCat ? noseY + 11 : (flat ? noseY + 14 : muz === 'long' ? noseY + 18 : noseY + 14);
    let headD;
    if (fluffy && isCat) headD = furEdge(200, 190, 86, 70, 18, 9, 'zig');
    else if (b.fur === 'curly') headD = furEdge(200, 188, 70, 64, 12, 6, 'bump');
    else if (fluffy) headD = furEdge(200, 188, 76, 64, 16, 8, 'zig');
    else if (isCat) headD = 'M116 190 C116 132 154 118 200 118 C246 118 284 132 284 190 C284 236 246 260 200 260 C154 260 116 236 116 190Z';
    else headD = 'M124 184 C124 128 158 116 200 116 C242 116 276 128 276 184 C276 230 244 250 200 250 C156 250 124 230 124 184Z';

    const earSpec = earPaths(b.ears);
    const es = b.earScale;
    const earBack = (spec) => !spec.back ? '' : [-1, 1].map(side => {
      const tr = side === -1 ? `translate(400 0) scale(-1 1)` : '';
      const sc = `translate(150 150) scale(${es[0]} ${es[1]}) translate(-150 -150)`;
      const inner = isCat ? (lum(base) > .85 ? '#f6b7bf' : shade(base, .35)) : shade(base, -.15);
      const innerC = (c.pattern === 'points' || c.pattern === 'bicolor' && (b.id === 'husky')) ? mix(accent, '#f2a9b3', .3) : (hairless ? '#f1aab0' : mix(base, '#f2a0aa', .45));
      return `<g transform="${tr}"><g transform="${sc}">
        <path d="${spec.back[0]}" fill="${c.pattern === 'points' && !c.ragdoll ? accent : base}" ${stroke}/>
        ${spec.back[1] ? `<path d="${spec.back[1]}" fill="${innerC}" opacity=".95"/>` : ''}
        ${spec.tuft ? `<path d="${spec.tuft}" stroke="${ol}" stroke-width="3" stroke-linecap="round" fill="none"/>` : ''}
        ${c.pattern === 'tabby' && !hairless ? `<path d="M118 90 L130 118" stroke="${accent}" stroke-width="4" stroke-linecap="round" opacity=".7"/>` : ''}
        ${c.pattern === 'saddle' && !isCat ? `<path d="${spec.back[0]}" fill="${accent}" opacity=".85"/>` : ''}
        ${c.pattern === 'patches' && side === -1 && b.ears !== 'floppy' ? `<path d="${spec.back[0]}" fill="${accent}" opacity=".95"/>` : ''}
        ${c.pattern === 'bicolor' && !isCat && (c.marks || b.marks).includes('mask') ? `<path d="${spec.back[0]}" fill="${shade(accent, 0)}" opacity=".9"/>` : ''}
        ${(c.pattern === 'bicolor' || c.pattern === 'tabby' || c.pattern === 'spots' || c.pattern === 'rosette') && c.accent && b.ears === 'floppy' ? '' : ''}
      </g></g>`;
    }).join('');
    const earFront = (spec) => !spec.front ? '' : [-1, 1].map(side => {
      const tr = side === -1 ? `translate(400 0) scale(-1 1)` : '';
      const sc = `translate(150 150) scale(${es[0]} ${es[1]}) translate(-150 -150)`;
      if (spec.front[0] === '__poodle__') {
        return `<g transform="${tr}"><path d="${furEdge(112, 196, 36, 58, 12, 7, 'bump')}" fill="${base}" ${stroke}/><path d="${furEdge(112, 196, 22, 40, 8, 5, 'bump')}" fill="${shade(base, -.06)}" opacity=".6"/></g>`;
      }
      const earFill = (b.ears === 'rose') ? (c.muzzleColor === 'accent' ? accent : base) : (c.pattern === 'points' ? accent : (c.pattern === 'bicolor' && b.id === 'beagle' ? '#8a4f24' : (c.pattern === 'saddle' ? accent : (c.pattern === 'spots' && b.id === 'dalmatian' ? accent : (c.pattern === 'patches' && side === -1 ? accent : base)))));
      const earFill2 = b.id === 'beagle' ? '#8a4f24' : earFill;
      return `<g transform="${tr}"><g transform="${sc}">
        <path d="${spec.front[0]}" fill="${earFill2}" ${stroke}/>
        ${spec.front[1] ? `<path d="${spec.front[1]}" fill="${shade(earFill2, .15)}" opacity=".7"/>` : ''}
        ${b.ears === 'fold' ? `<path d="M132 160 Q146 128 186 126" stroke="${shade(base, -.2)}" stroke-width="2.5" fill="none" stroke-linecap="round"/>` : ''}
      </g></g>`;
    }).join('');

    // mõm
    const muzzleFill = c.muzzleColor === 'accent' ? accent : (c.muzzleColor === 'base' ? base : (c.pattern === 'points' || hairless ? (hairless ? shade(base, .08) : 'url(#pt_' + uid + ')') : light));
    const showMuzzleLight = !(c.pattern === 'points') && !hairless;
    let muzzleSvg = '';
    if (isCat) {
      const w = muz === 'catLong' ? 24 : 21;
      muzzleSvg = `<ellipse cx="184" cy="${noseY + 12}" rx="${w}" ry="15" fill="${showMuzzleLight ? light : shade(base, .08)}" opacity="${showMuzzleLight ? .98 : .5}"/><ellipse cx="216" cy="${noseY + 12}" rx="${w}" ry="15" fill="${showMuzzleLight ? light : shade(base, .08)}" opacity="${showMuzzleLight ? .98 : .5}"/>`;
    } else {
      const mm = { normal: [200, 222, 40, 30], long: [200, 228, 34, 38], short: [200, 216, 36, 24], flat: [200, 214, 42, 24] }[muz] || [200, 222, 40, 30];
      const mfill = c.muzzleColor === 'accent' ? accent : (c.muzzleColor === 'base' ? shade(base, .1) : (c.pattern === 'saddle' ? accent : (c.pattern === 'points' ? light : light)));
      const useLight = !(c.pattern === 'bicolor' && b.id === 'cho-ta' && false);
      muzzleSvg = `<ellipse cx="${mm[0]}" cy="${mm[1]}" rx="${mm[2]}" ry="${mm[3]}" fill="${mfill}" ${stroke2}/>`;
    }
    const eyeCx = [200 - gap, 200 + gap];

    // MẮT
    const eyeOpen = (cx) => `<g class="eye-open" style="transform-origin:${cx}px ${eyeY + 2}px">
        <ellipse cx="${cx}" cy="${eyeY}" rx="${er * .66}" ry="${er * .82}" fill="#231a1d"/>
        <path d="M${cx - er * .42} ${eyeY + er * .4} Q${cx} ${eyeY + er * .95} ${cx + er * .42} ${eyeY + er * .4}" stroke="${eyeCol}" stroke-width="${er * .26}" fill="none" stroke-linecap="round" opacity=".95"/>
        <circle cx="${cx - er * .2}" cy="${eyeY - er * .3}" r="${er * .27}" fill="#fff"/><circle cx="${cx + er * .24}" cy="${eyeY + er * .1}" r="${er * .12}" fill="#fff"/>
      </g>`;
    const eyeHappy = (cx) => `<path d="M${cx - er * 1.1} ${eyeY + 4} Q${cx} ${eyeY - er * 1.3} ${cx + er * 1.1} ${eyeY + 4}" stroke="#231a1d" stroke-width="4.6" fill="none" stroke-linecap="round"/>`;
    const eyeSleep = (cx) => `<path d="M${cx - er * 1.05} ${eyeY - 1} Q${cx} ${eyeY + er * 1.0} ${cx + er * 1.05} ${eyeY - 1}" stroke="#231a1d" stroke-width="4.4" fill="none" stroke-linecap="round"/>`;
    const brow = (cx, side) => `<g class="brow brow-${side}" style="transform-origin:${cx}px ${eyeY - er - 6}px"><path d="M${cx - 11} ${eyeY - er - 7} Q${cx} ${eyeY - er - 12} ${cx + 11} ${eyeY - er - 7}" stroke="${ol}" stroke-width="3.4" fill="none" stroke-linecap="round"/></g>`;
    const browDots = (b.marks || []).concat(c.marks || []).includes('brows') && (c.pattern === 'bicolor')
      ? eyeCx.map(cx => `<ellipse cx="${cx}" cy="${eyeY - er - 11}" rx="8.5" ry="5.5" fill="${c.tan || light}" ${stroke2}/>`).join('') : '';
    const blush = eyeCx.map((cx, i) => `<ellipse cx="${cx + (i ? 14 : -14)}" cy="${eyeY + 26}" rx="11" ry="6.5" fill="#ff7a8a" opacity=".38"/>`).join('');

    // MŨI + MIỆNG
    let noseSvg, mouthSvg;
    if (isCat) {
      noseSvg = `<path d="M193 ${noseY - 3} Q200 ${noseY - 5} 207 ${noseY - 3} Q204 ${noseY + 5} 200 ${noseY + 6} Q196 ${noseY + 5} 193 ${noseY - 3}Z" fill="${hairless ? '#e48b98' : noseCol}" stroke="${ol}" stroke-width="1.6" stroke-linejoin="round"/>`;
      mouthSvg = `
        <g class="ms ms-smile"><path d="M200 ${noseY + 6} V${mouthY} M200 ${mouthY} Q191 ${mouthY + 9} 183 ${mouthY + 2} M200 ${mouthY} Q209 ${mouthY + 9} 217 ${mouthY + 2}" stroke="#2a1a1a" stroke-width="2.6" fill="none" stroke-linecap="round"/></g>
        <g class="ms ms-open"><path d="M188 ${mouthY - 1} Q200 ${mouthY + 22} 212 ${mouthY - 1}Z" fill="#8a2a38" stroke="#2a1a1a" stroke-width="2.4" stroke-linejoin="round"/><ellipse cx="200" cy="${mouthY + 11}" rx="6" ry="4" fill="#f27a8c"/></g>
        <g class="ms ms-frown"><path d="M200 ${noseY + 6} V${mouthY} M200 ${mouthY} Q191 ${mouthY - 7} 183 ${mouthY + 2} M200 ${mouthY} Q209 ${mouthY - 7} 217 ${mouthY + 2}" stroke="#2a1a1a" stroke-width="2.6" fill="none" stroke-linecap="round"/></g>
        <g class="ms ms-flat"><path d="M200 ${noseY + 6} V${mouthY} M190 ${mouthY + 3} H210" stroke="#2a1a1a" stroke-width="2.6" fill="none" stroke-linecap="round"/></g>
        <g class="ms ms-munch"><ellipse cx="200" cy="${mouthY + 3}" rx="8" ry="6" fill="#8a2a38" stroke="#2a1a1a" stroke-width="2.4"/></g>`;
    } else {
      const nw = flat ? 15 : 17, nh = flat ? 10 : 12;
      noseSvg = `<ellipse cx="200" cy="${noseY}" rx="${nw}" ry="${nh}" fill="${noseCol}" stroke="${lum(noseCol) < .2 ? '#000' : ol}" stroke-width="1.8"/><ellipse cx="${194}" cy="${noseY - 3}" rx="5" ry="2.6" fill="#fff" opacity=".45"/>`;
      const my = mouthY;
      const mc = (b.id === 'bulldog-phap' || b.id === 'pug' || c.muzzleColor === 'accent') && lum(c.muzzleColor === 'accent' ? accent : base) < .25 ? '#f1e6e3' : '#2a1a1a';
      mouthSvg = `
        <g class="ms ms-smile"><path d="M200 ${noseY + nh} V${my - 2} M200 ${my - 2} Q188 ${my + 12} ${flat ? 168 : 172} ${my - 4} M200 ${my - 2} Q212 ${my + 12} ${flat ? 232 : 228} ${my - 4}" stroke="${mc}" stroke-width="2.8" fill="none" stroke-linecap="round"/></g>
        <g class="ms ms-open"><path d="M178 ${my - 4} Q200 ${my + 40} 222 ${my - 4} Q200 ${my + 6} 178 ${my - 4}Z" fill="#8a2a38" stroke="#2a1a1a" stroke-width="2.4" stroke-linejoin="round"/><path d="M188 ${my + 18} Q200 ${my + 42} 212 ${my + 18} Q200 ${my + 12} 188 ${my + 18}Z" fill="#f27a8c" stroke="#c4525f" stroke-width="1.5"/></g>
        <g class="ms ms-frown"><path d="M200 ${noseY + nh} V${my} M200 ${my} Q188 ${my - 10} 174 ${my + 2} M200 ${my} Q212 ${my - 10} 226 ${my + 2}" stroke="${mc}" stroke-width="2.8" fill="none" stroke-linecap="round"/></g>
        <g class="ms ms-flat"><path d="M200 ${noseY + nh} V${my - 2} M188 ${my + 2} H212" stroke="${mc}" stroke-width="2.8" fill="none" stroke-linecap="round"/></g>
        <g class="ms ms-munch"><path d="M184 ${my - 4} Q200 ${my + 22} 216 ${my - 4}Z" fill="#8a2a38" stroke="#2a1a1a" stroke-width="2.4" stroke-linejoin="round"/></g>`;
    }
    const whisk = (isCat && b.whiskers) ? `<g stroke="${lum(base) < .3 ? '#d8d2d6' : '#6a5a5e'}" stroke-width="2" stroke-linecap="round" opacity=".7" fill="none"><path d="M158 ${noseY + 6} L112 ${noseY - 2}M158 ${noseY + 12} L110 ${noseY + 14}M160 ${noseY + 18} L116 ${noseY + 28}M242 ${noseY + 6} L288 ${noseY - 2}M242 ${noseY + 12} L290 ${noseY + 14}M240 ${noseY + 18} L284 ${noseY + 28}"/></g>` : '';
    const wrinkle = b.wrinkles && !hairless ? `<path d="M178 136 Q200 128 222 136 M184 148 Q200 142 216 148 M190 ${eyeY + 14} Q200 ${eyeY + 22} 210 ${eyeY + 14}" stroke="${shade(base, -.35)}" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".6"/>` : (b.wrinkles ? `<path d="M170 138 Q200 128 230 138 M176 150 Q200 143 224 150 M150 176 q8 6 16 0 M234 176 q8 6 16 0 M164 214 q14 10 22 0 M214 214 q14 10 22 0" stroke="${accent}" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".6"/>` : '');
    const smileLine = b.smile ? `<path d="M178 ${mouthY - 2} Q172 ${mouthY - 12} 166 ${mouthY - 8}M222 ${mouthY - 2} Q228 ${mouthY - 12} 234 ${mouthY - 8}" stroke="#2a1a1a" stroke-width="2.4" fill="none" stroke-linecap="round"/>` : '';

    const headG = `
      <g class="head-g" style="transform-origin:200px 250px">
        <g transform="translate(200 250) scale(${f1(hs[0] * 1.1)} ${f1(hs[1] * 1.1)}) translate(-200 -250)">
          ${earBack(earSpec)}
          <g clip-path="none">
            <path d="${headD}" fill="${base}" ${stroke}/>
          </g>
          <clipPath id="ch_${uid}"><path d="${headD}"/></clipPath>
          <g clip-path="url(#ch_${uid})">
            ${patternHead(c, b, rnd2).replace(/%UID%/g, uid)}
            <path d="M118 238 Q200 284 284 238" stroke="${shade(base, -.4)}" stroke-width="20" fill="none" stroke-linecap="round" opacity=".13"/>
            <rect x="100" y="100" width="200" height="170" fill="url(#lt_${uid})"/>
            <path d="${headD}" fill="none" stroke="url(#rm_${uid})" stroke-width="12"/>
          </g>
          <path d="${headD}" fill="none" ${stroke}/>
          ${earFront(earSpec)}
          ${muzzleSvg}
          ${wrinkle}
          ${browDots}
          <g class="eyes-set">
            <g class="es es-open">${eyeCx.map(eyeOpen).join('')}</g>
            <g class="es es-happy">${eyeCx.map(eyeHappy).join('')}</g>
            <g class="es es-sleep">${eyeCx.map(eyeSleep).join('')}</g>
          </g>
          ${brow(eyeCx[0], 'l')}${brow(eyeCx[1], 'r')}
          ${noseSvg}
          ${mouthSvg}
          ${smileLine}
          ${whisk}
          <g class="blush">${blush}</g>
          ${accHead(cfg, b)}
        </g>
      </g>`;

    /* ---- hiệu ứng trạng thái ---- */
    const fx = `
      <g class="fx fx-stink" fill="none" stroke="#7fb35c" stroke-width="4" stroke-linecap="round">
        <path class="st1" d="M110 250 q-10 -14 0 -26 q10 -12 0 -26"/><path class="st2" d="M200 232 q-10 -14 0 -26 q10 -12 0 -26"/><path class="st3" d="M292 250 q-10 -14 0 -26 q10 -12 0 -26"/>
      </g>
      <g class="fx fx-drool"><path class="dr" d="M${200 + 22} ${mouthY + 6} q-6 12 0 18 q6 -6 0 -18Z" fill="#9fd8ff" stroke="#5aa6d6" stroke-width="1.5"/></g>
      <g class="fx fx-tear"><path class="tr1" d="M${eyeCx[0] - 6} ${eyeY + 12} q-6 12 0 16 q7 -5 0 -16Z" fill="#9fd8ff" stroke="#5aa6d6" stroke-width="1.5"/><path class="tr2" d="M${eyeCx[1] + 6} ${eyeY + 12} q-6 12 0 16 q7 -5 0 -16Z" fill="#9fd8ff" stroke="#5aa6d6" stroke-width="1.5"/></g>
      <g class="fx fx-zzz" fill="#6a78ff" font-family="system-ui,sans-serif" font-weight="800"><text class="z1" x="272" y="130" font-size="30">Z</text><text class="z2" x="296" y="100" font-size="24">z</text><text class="z3" x="314" y="76" font-size="18">z</text></g>
      <g class="fx fx-growl"><path d="M150 330 q-8 -6 0 -12 M246 330 q8 -6 0 -12" stroke="#c0506a" stroke-width="3" fill="none" stroke-linecap="round"/></g>`;

    const defs = `<defs>
      ${clipBody}
      <linearGradient id="ln_${uid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${olc}" stop-opacity="0"/><stop offset=".38" stop-color="${olc}" stop-opacity=".28"/><stop offset=".72" stop-color="${olc}" stop-opacity=".9"/><stop offset="1" stop-color="${olc}" stop-opacity="1"/></linearGradient>
      <linearGradient id="ln2_${uid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${olc}" stop-opacity=".25"/><stop offset="1" stop-color="${olc}" stop-opacity="1"/></linearGradient>
      <linearGradient id="lt_${uid}" x1=".12" y1="0" x2=".88" y2="1"><stop offset="0" stop-color="#ffe9b8" stop-opacity=".42"/><stop offset=".38" stop-color="#ffe9b8" stop-opacity="0"/><stop offset=".6" stop-color="#3b2a7a" stop-opacity="0"/><stop offset="1" stop-color="#3b2a7a" stop-opacity=".58"/></linearGradient>
      <linearGradient id="rm_${uid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd9a0" stop-opacity="0"/><stop offset=".55" stop-color="#7fe6ff" stop-opacity="0"/><stop offset=".9" stop-color="#7fe6ff" stop-opacity=".75"/></linearGradient>
      <filter id="pst_${uid}" filterUnits="userSpaceOnUse" x="-60" y="-100" width="520" height="580" color-interpolation-filters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="4" result="warp"/>
        <feDisplacementMap in="SourceGraphic" in2="warp" scale="3.2" xChannelSelector="R" yChannelSelector="G" result="wob"/>
        <feTurbulence type="fractalNoise" baseFrequency="0.045 0.16" numOctaves="3" seed="2" result="mot"/>
        <feColorMatrix in="mot" type="matrix" values="0 0 0 0 .22  0 0 0 0 .14  0 0 0 0 .3  0 0 0 -.55 .27" result="motA"/>
        <feComposite in="motA" in2="wob" operator="in" result="motIn"/>
        <feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="1" seed="9" result="grain"/>
        <feColorMatrix in="grain" type="matrix" values="0 0 0 0 .18  0 0 0 0 .1  0 0 0 0 .22  -2.4 0 0 0 .86" result="gA"/>
        <feComposite in="gA" in2="wob" operator="in" result="gIn"/>
        <feMerge><feMergeNode in="wob"/><feMergeNode in="motIn"/><feMergeNode in="gIn"/></feMerge>
      </filter>
      <radialGradient id="pt_${uid}" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="${accent}" stop-opacity=".95"/><stop offset=".6" stop-color="${accent}" stop-opacity=".75"/><stop offset="1" stop-color="${accent}" stop-opacity="0"/></radialGradient>
    </defs>`;

    const view = opt.view === 'head' ? '84 40 232 240' : '0 -64 400 488';
    const size = b.size;
    return `<svg class="pet ${opt.anim === false ? 'static' : ''} ex-normal" viewBox="${view}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${b.name}">
      ${defs}
      <ellipse class="pet-shadow" cx="200" cy="404" rx="${f1(120 * size)}" ry="${f1(12 * size)}" fill="#000" opacity=".16"/>
      <g class="pet-all" style="transform-origin:200px 402px" filter="url(#pst_${uid})"><g transform="translate(200 402) scale(${size}) translate(-200 -402)">
        ${tailG}
        ${bodyG}
        ${headG}
        ${fx}
      </g></g>
    </svg>`;
  }

  /* ---- phụ kiện ---- */
  function accNeck(cfg, b) {
    const col = cfg.accColor || '#e0524d', k = cfg.accessory;
    const dk = shade(col, -.35);
    if (k === 'collar') return `<g><path d="M146 252 Q200 282 254 252" stroke="${dk}" stroke-width="15" fill="none" stroke-linecap="round"/><path d="M146 252 Q200 282 254 252" stroke="${col}" stroke-width="10" fill="none" stroke-linecap="round"/><circle cx="200" cy="274" r="9" fill="#f6c844" stroke="#a87b14" stroke-width="2.4"/><path d="M196 272h8" stroke="#a87b14" stroke-width="2" stroke-linecap="round"/></g>`;
    if (k === 'bow') return `<g transform="translate(200 268)"><path d="M0 0 L-34 -17 Q-42 0 -34 17Z M0 0 L34 -17 Q42 0 34 17Z" fill="${col}" stroke="${dk}" stroke-width="3" stroke-linejoin="round"/><circle r="9" fill="${shade(col, -.12)}" stroke="${dk}" stroke-width="3"/></g>`;
    if (k === 'bandana') return `<g><path d="M140 250 Q200 282 260 250 L200 318Z" fill="${col}" stroke="${dk}" stroke-width="3" stroke-linejoin="round"/><circle cx="188" cy="276" r="3.4" fill="#fff" opacity=".85"/><circle cx="212" cy="276" r="3.4" fill="#fff" opacity=".85"/><circle cx="200" cy="296" r="3.4" fill="#fff" opacity=".85"/></g>`;
    return '';
  }
  function accHead(cfg, b) {
    const col = cfg.accColor || '#e0524d', k = cfg.accessory;
    const dk = shade(col, -.35);
    if (k === 'crown') return `<g transform="translate(200 108)"><path d="M-30 6 L-34 -22 L-16 -6 L0 -28 L16 -6 L34 -22 L30 6Z" fill="#f6c844" stroke="#a87b14" stroke-width="3" stroke-linejoin="round"/><circle cx="-34" cy="-22" r="4" fill="${col}"/><circle cx="0" cy="-28" r="4.5" fill="${col}"/><circle cx="34" cy="-22" r="4" fill="${col}"/></g>`;
    if (k === 'flower') return `<g transform="translate(144 128)">${[0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-10" rx="7.5" ry="10" fill="${col}" stroke="${dk}" stroke-width="2" transform="rotate(${a})"/>`).join('')}<circle r="6" fill="#ffe07a" stroke="#c9a02a" stroke-width="2"/></g>`;
    if (k === 'hat') return `<g transform="translate(206 112) rotate(8)"><path d="M-42 4 Q-30 -46 14 -52 Q30 -54 36 -34 Q40 -10 46 4Z" fill="#d83a3a" stroke="#8c1f1f" stroke-width="3" stroke-linejoin="round"/><path d="M-48 6 Q0 -2 50 6 Q50 18 0 16 Q-48 18 -48 6Z" fill="#fff" stroke="#d0cfd4" stroke-width="2.4"/><circle cx="36" cy="-38" r="9" fill="#fff" stroke="#d0cfd4" stroke-width="2.4"/></g>`;
    return '';
  }

  root.PETS = { BREEDS, BREED_BY_ID, PATTERNS, ACCESSORIES, EYE, renderPet, defaultConfig, shade, mix, lum };
})(typeof window !== 'undefined' ? window : globalThis);
