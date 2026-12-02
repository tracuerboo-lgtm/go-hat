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
  const ACCESSORIES = [['none', 'Không'], ['collar', 'Vòng cổ + chuông'], ['bow', 'Nơ cổ'], ['bandana', 'Khăn bandana'], ['glasses', 'Kính tròn'], ['cap', 'Mũ lưỡi trai'], ['propeller', 'Mũ chong chóng'], ['sleepcap', 'Mũ ngủ'], ['crown', 'Vương miện'], ['flower', 'Hoa cài tai'], ['hat', 'Mũ Noel']];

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
     BỘ VẼ — phong cách nhân vật "mập tròn như hạt đậu":
     viền nâu đậm đều nét • màu phẳng • tô bóng 1 tông • mắt chấm nhỏ • tay chân ngắn cũn
     ============================================================ */
  const OL = '#4b2d29';
  let _uid = 0;

  // tai (toạ độ bên trái; bên phải được lật gương)
  function earSpec(type) {
    switch (type) {
      case 'cat': return { back: ['M102 172 Q88 112 116 94 Q152 100 178 128Z', 'M114 152 Q106 120 120 108 Q144 112 160 130Z'] };
      case 'tuft': return { back: ['M100 172 Q82 100 108 66 Q150 84 180 126Z', 'M112 150 Q102 108 114 86 Q142 100 160 128Z'], tuft: 'M108 66 L100 46 M112 70 L116 44 M118 76 L128 54' };
      case 'big': return { back: ['M98 178 Q70 108 92 56 Q146 70 182 126Z', 'M108 154 Q90 108 100 78 Q136 90 164 128Z'] };
      case 'round': return { back: ['M102 170 Q84 124 112 104 Q150 104 176 128Z', 'M114 152 Q102 126 118 114 Q144 114 160 132Z'] };
      case 'fold': return { front: ['M100 150 Q122 108 190 118 Q192 138 172 146 Q136 142 118 176Z', ''] };
      case 'prick': return { back: ['M106 168 Q92 108 122 82 Q158 92 180 124Z', 'M118 150 Q108 112 126 98 Q148 106 164 128Z'] };
      case 'corgi': return { back: ['M100 170 Q80 104 114 64 Q160 76 184 124Z', 'M112 150 Q98 108 118 82 Q148 92 168 126Z'] };
      case 'semi': return { back: ['M104 164 Q90 112 118 92 Q146 88 176 122 Q136 108 130 146Z', ''] };
      case 'bat': return { back: ['M104 170 Q82 112 112 84 Q150 76 180 126Z', 'M114 152 Q100 114 118 98 Q146 94 164 128Z'] };
      case 'floppy': return { front: ['M120 118 C82 120 70 200 84 246 C96 270 128 258 132 228 C138 192 140 136 120 118Z', ''] };
      case 'rose': return { front: ['M116 124 Q88 120 84 152 Q90 190 124 180 Q138 162 138 142Z', 'M118 140 Q102 140 100 156 Q106 172 124 166Z'] };
      case 'poodle': return { front: ['__poodle__', ''] };
      default: return { back: ['', ''] };
    }
  }
  // đuôi (vẽ bên phải rồi lật sang trái cho giống mẫu)
  function tailSpec(b) {
    switch (b.tail) {
      case 'long': return { d: 'M284 362 C338 374 364 330 346 292', w: 24 };
      case 'plume': return { d: 'M284 366 C348 382 372 326 346 282', w: 38 };
      case 'rat': return { d: 'M286 372 C338 392 370 350 354 312', w: 10 };
      case 'short': return { d: 'M286 366 C312 372 326 358 320 340', w: 28 };
      case 'curl': return { d: 'M284 356 C336 356 348 306 314 292 C292 286 286 304 300 308', w: 26 };
      case 'curlFluffy': return { d: 'M284 360 C346 360 364 304 322 280 C294 266 280 298 302 308', w: 42 };
      case 'stub': return { d: 'M292 374 L306 372', w: 22 };
      case 'pom': return { d: 'M288 368 C306 364 314 354 316 342', w: 12, pom: [316, 330, 20] };
      case 'whip': return { d: 'M286 366 C328 372 352 346 352 308', w: 14 };
      case 'otter': return { d: 'M286 372 C322 384 348 372 356 352', w: 26 };
      case 'saber': return { d: 'M286 366 C336 372 358 328 352 290', w: 22 };
      default: return { d: 'M286 366 C312 372 326 358 320 340', w: 24 };
    }
  }

  const BODY_D = 'M112 284 C82 326 90 394 200 400 C310 394 318 326 288 284 C262 266 138 266 112 284Z';
  function patternBody(c, b, rnd) {
    const A = c.accent, A2 = c.accent2, L = c.light; let s = '';
    switch (c.pattern) {
      case 'tabby':
        s += `<path d="M104 322 Q128 322 140 340M102 348 Q128 348 142 362M108 374 Q130 374 146 384M296 322 Q272 322 260 340M298 348 Q272 348 258 362M292 374 Q270 374 254 384" stroke="${A}" stroke-width="8" fill="none" stroke-linecap="round"/>`; break;
      case 'spots': for (let i = 0; i < 16; i++) { const x = 108 + rnd() * 184, y = 282 + rnd() * 108, r = 4 + rnd() * 8; s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${A}"/>`; } break;
      case 'rosette': for (let i = 0; i < 9; i++) { const x = 112 + rnd() * 176, y = 288 + rnd() * 100, r = 9 + rnd() * 5; s += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(r)}" ry="${f1(r * .8)}" fill="${A2}" stroke="${A}" stroke-width="5" transform="rotate(${f1(rnd() * 360)} ${f1(x)} ${f1(y)})"/>`; } break;
      case 'patches': { const cols = [A, A2 || A, A]; for (let i = 0; i < 3; i++) { const x = 118 + rnd() * 164, y = 292 + rnd() * 84, rx = 26 + rnd() * 24, ry = 20 + rnd() * 20; s += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="${cols[i % 3]}" transform="rotate(${f1(rnd() * 180)} ${f1(x)} ${f1(y)})"/>`; } break; }
      case 'points': if (c.ragdoll) s += `<ellipse cx="112" cy="352" rx="24" ry="40" fill="${A}" opacity=".5"/><ellipse cx="288" cy="352" rx="24" ry="40" fill="${A}" opacity=".5"/>`; break;
      case 'bicolor': { const m = c.marks || b.marks || []; if (m.includes('saddle')) s += `<path d="M104 300 Q200 266 296 300 L294 346 Q200 308 106 346Z" fill="${A}"/>`; s += `<path d="M146 276 Q200 292 254 276 Q270 340 262 400 H138 Q130 340 146 276Z" fill="${L}"/>`; break; }
      case 'saddle': s += `<path d="M98 300 Q200 262 302 300 L300 352 Q200 312 100 352Z" fill="${A}"/>`; break;
    }
    return s;
  }
  function patternHead(c, b, rnd, eyeY, gap) {
    const A = c.accent, A2 = c.accent2, L = c.light; let s = '';
    switch (c.pattern) {
      case 'tabby': case 'rosette':
        s += `<path d="M200 112 V142 M182 114 L186 140 M218 114 L214 140 M94 204 L124 210 M96 224 L124 224 M306 204 L276 210 M304 224 L276 224" stroke="${A}" stroke-width="6.5" stroke-linecap="round" fill="none"/>`; break;
      case 'spots': for (let i = 0; i < 7; i++) { const x = 114 + rnd() * 172, y = 118 + rnd() * 110, r = 4 + rnd() * 6; if (Math.abs(x - 200) < 34 && y > 196) continue; s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${A}"/>`; } break;
      case 'patches': s += `<ellipse cx="136" cy="150" rx="48" ry="42" fill="${A}" transform="rotate(-20 136 150)"/><ellipse cx="270" cy="214" rx="36" ry="36" fill="${A2 || A}"/>`; break;
      case 'points': s += `<ellipse cx="200" cy="240" rx="${b.muzzle === 'flat' ? 66 : 58}" ry="${b.muzzle === 'flat' ? 48 : 44}" fill="${A}"/>`; break;
      case 'bicolor': {
        const m = c.marks || b.marks || [];
        if (m.includes('cheeks')) s += `<path d="M92 214 Q150 196 200 220 Q250 196 308 214 L308 264 Q250 292 200 292 Q150 292 92 264Z" fill="${L}"/>`;
        if (m.includes('mask')) s += `<path d="M200 110 L174 178 Q200 200 226 178Z" fill="${L}"/><ellipse cx="${200 - gap}" cy="${eyeY}" rx="26" ry="22" fill="${L}"/><ellipse cx="${200 + gap}" cy="${eyeY}" rx="26" ry="22" fill="${L}"/>`;
        if (m.includes('blaze')) s += `<path d="M200 110 L182 172 Q200 214 218 172Z" fill="${L}"/>`;
        if (c.tan) s += `<ellipse cx="${200 - gap}" cy="${eyeY - 26}" rx="11" ry="7" fill="${c.tan}"/><ellipse cx="${200 + gap}" cy="${eyeY - 26}" rx="11" ry="7" fill="${c.tan}"/><path d="M92 214 Q150 196 200 220 Q250 196 308 214 L308 264 Q250 292 200 292 Q150 292 92 264Z" fill="${c.tan}" opacity=".95"/>`;
        break; }
      case 'saddle': s += `<path d="M200 110 L178 170 Q200 196 222 170Z" fill="${A}"/><ellipse cx="200" cy="246" rx="44" ry="34" fill="${A}"/><path d="M96 168 Q130 120 200 114 Q270 120 304 168 Q260 142 200 146 Q140 142 96 168Z" fill="${A}" opacity=".9"/>`; break;
    }
    return s;
  }

  /* ---- phụ kiện ---- */
  function accNeck(cfg) {
    const col = cfg.accColor || '#e0524d', k = cfg.accessory, dk = OL;
    if (k === 'collar') return `<g><path d="M130 292 Q200 322 270 292" stroke="${dk}" stroke-width="19" fill="none" stroke-linecap="round"/><path d="M130 292 Q200 322 270 292" stroke="${col}" stroke-width="11" fill="none" stroke-linecap="round"/><circle cx="200" cy="318" r="11" fill="#ffd24d" stroke="${dk}" stroke-width="4"/><path d="M195 316h10" stroke="${dk}" stroke-width="2.5" stroke-linecap="round"/></g>`;
    if (k === 'bow') return `<g transform="translate(200 306)"><path d="M0 0 L-40 -20 Q-50 0 -40 20Z M0 0 L40 -20 Q50 0 40 20Z" fill="${col}" stroke="${dk}" stroke-width="4.5" stroke-linejoin="round"/><circle r="11" fill="${shade(col, -.12)}" stroke="${dk}" stroke-width="4.5"/></g>`;
    if (k === 'bandana') return `<g><path d="M126 288 Q200 322 274 288 L200 362Z" fill="${col}" stroke="${dk}" stroke-width="4.5" stroke-linejoin="round"/><circle cx="184" cy="316" r="4" fill="#fff"/><circle cx="216" cy="316" r="4" fill="#fff"/><circle cx="200" cy="338" r="4" fill="#fff"/></g>`;
    return '';
  }
  function accHead(cfg, eyeX, eyeY) {
    const col = cfg.accColor || '#e0524d', k = cfg.accessory, dk = OL;
    if (k === 'crown') return `<g transform="translate(200 112)"><path d="M-36 8 L-40 -26 L-20 -8 L0 -32 L20 -8 L40 -26 L36 8Z" fill="#ffd24d" stroke="${dk}" stroke-width="4.5" stroke-linejoin="round"/><circle cx="-40" cy="-26" r="5" fill="${col}"/><circle cx="0" cy="-32" r="5.5" fill="${col}"/><circle cx="40" cy="-26" r="5" fill="${col}"/></g>`;
    if (k === 'flower') return `<g transform="translate(140 130)">${[0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-12" rx="9" ry="12" fill="${col}" stroke="${dk}" stroke-width="3.5" transform="rotate(${a})"/>`).join('')}<circle r="7" fill="#ffe07a" stroke="${dk}" stroke-width="3.5"/></g>`;
    if (k === 'hat') return `<g transform="translate(208 116) rotate(8)"><path d="M-48 6 Q-34 -54 16 -60 Q34 -62 40 -38 Q44 -10 52 6Z" fill="#e0443f" stroke="${dk}" stroke-width="4.5" stroke-linejoin="round"/><path d="M-54 8 Q0 -2 56 8 Q56 22 0 20 Q-54 22 -54 8Z" fill="#fff" stroke="${dk}" stroke-width="4.5"/><circle cx="40" cy="-44" r="10" fill="#fff" stroke="${dk}" stroke-width="4.5"/></g>`;
    if (k === 'cap') return `<g transform="translate(200 120)"><path d="M-62 4 Q-60 -52 0 -54 Q60 -52 62 4Q0 -8 -62 4Z" fill="${col}" stroke="${dk}" stroke-width="4.5" stroke-linejoin="round"/><path d="M40 -2 Q86 -2 92 14 Q64 20 36 10Z" fill="${shade(col, -.18)}" stroke="${dk}" stroke-width="4.5" stroke-linejoin="round"/><circle cx="0" cy="-54" r="6" fill="${shade(col, -.18)}" stroke="${dk}" stroke-width="3.5"/></g>`;
    if (k === 'propeller') return `<g transform="translate(200 116)"><path d="M-54 6 Q-52 -42 0 -44 Q52 -42 54 6Z" fill="#4ba3f0" stroke="${dk}" stroke-width="4.5" stroke-linejoin="round"/><path d="M-30 -36 Q-26 6 -24 6M0 -44 V6M30 -36 Q26 6 24 6" stroke="${dk}" stroke-width="3" fill="none" opacity=".35"/><rect x="-3" y="-60" width="6" height="18" fill="${dk}"/><g style="transform-origin:0 -62px" class="prop"><ellipse cx="-22" cy="-62" rx="24" ry="6" fill="#ffd24d" stroke="${dk}" stroke-width="3.5"/><ellipse cx="22" cy="-62" rx="24" ry="6" fill="#e0524d" stroke="${dk}" stroke-width="3.5"/></g></g>`;
    if (k === 'sleepcap') return `<g transform="translate(176 118) rotate(-14)"><path d="M-52 6 Q-40 -50 0 -52 Q40 -52 70 12 Q20 -4 -52 6Z" fill="#a9d8f5" stroke="${dk}" stroke-width="4.5" stroke-linejoin="round"/><path d="M-30 -22 L-18 4M-4 -44 L8 -2M22 -34 L34 -2" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".8"/><circle cx="72" cy="14" r="12" fill="#fff" stroke="${dk}" stroke-width="4.5"/></g>`;
    if (k === 'glasses') return `<g fill="rgba(255,255,255,.4)" stroke="${dk}" stroke-width="5"><circle cx="${eyeX[0]}" cy="${eyeY}" r="26"/><circle cx="${eyeX[1]}" cy="${eyeY}" r="26"/><path d="M${eyeX[0] + 26} ${eyeY - 4} Q200 ${eyeY - 12} ${eyeX[1] - 26} ${eyeY - 4}" fill="none"/></g>`;
    return '';
  }

  /* ============================================================
     renderPet(cfg, opt) → chuỗi SVG
     cfg: {form, breed, coat, base, accent, accent2, light, pattern, eye, accessory, accColor}
     opt: {view: 'full'|'head', anim: true|false}
     ============================================================ */
  function renderPet(cfg, opt) {
    opt = opt || {};
    const b = BREED_BY_ID[cfg.breed] || BREEDS[0];
    const coatDef = b.coats.find(x => x.id === cfg.coat) || b.coats[0];
    const c = {
      base: cfg.base || coatDef.base, accent: cfg.accent || coatDef.accent, accent2: cfg.accent2 || coatDef.accent2 || mix(coatDef.accent, coatDef.base, .35),
      light: cfg.light || coatDef.light, pattern: cfg.pattern || coatDef.pattern, marks: coatDef.marks, tan: coatDef.tan, ragdoll: coatDef.ragdoll, muzzleColor: coatDef.muzzleColor,
    };
    const eyeCol = cfg.eye || coatDef.eye || EYE.amber;
    const uid = 'u' + (++_uid);
    const rnd = mulberry(hashStr(b.id + (cfg.coat || ''))), rnd2 = mulberry(hashStr(b.id + 'h'));
    const isCat = b.form === 'cat', hairless = b.fur === 'none';
    const base = c.base, light = c.light, accent = c.accent;
    const sh = shade(base, -.16);
    const S = (w) => `stroke="${OL}" stroke-width="${w || 5.5}" stroke-linejoin="round" stroke-linecap="round"`;
    const fluffy = b.fur === 'fluffy' || b.fur === 'long';
    const curly = b.fur === 'curly';
    const hasSocks = c.pattern === 'bicolor' && (c.marks || b.marks || []).includes('socks');
    const pointsDark = c.pattern === 'points' && !c.ragdoll;
    const footCol = hasSocks || c.ragdoll ? light : (pointsDark ? accent : base);
    const hs = b.headScale;

    /* ----- khuôn mặt ----- */
    const eyeY = isCat ? 216 : 210, gap = b.eyeGap * 1.2, er = b.eyeR * .82;
    const eyeX = [200 - gap, 200 + gap];
    const muz = b.muzzle, flat = muz === 'flat';
    const noseY = isCat ? (flat ? 230 : muz === 'catShort' ? 233 : 236) : (flat ? 232 : muz === 'long' ? 238 : muz === 'short' ? 236 : 236);
    const mouthY = noseY + (isCat ? 11 : flat ? 15 : muz === 'long' ? 20 : 15);
    const headD = isCat
      ? 'M92 202 C92 134 140 108 200 108 C260 108 308 134 308 202 C308 264 262 290 200 290 C138 290 92 264 92 202Z'
      : 'M98 200 C98 134 144 110 200 110 C256 110 302 134 302 200 C302 262 258 288 200 288 C142 288 98 262 98 200Z';
    const noseCol = isCat ? (hairless ? '#e48b98' : (lum(base) < .22 ? '#6a4a52' : '#e8929c')) : (lum(base) < .2 && c.muzzleColor !== 'accent' ? '#4b3a3e' : '#2b1a1a');

    /* ----- đuôi ----- */
    const T = tailSpec(b); let tail = '';
    tail += `<path d="${T.d}" fill="none" stroke="${OL}" stroke-width="${T.w + 11}" stroke-linecap="round" stroke-linejoin="round"/><path d="${T.d}" fill="none" stroke="${base}" stroke-width="${T.w}" stroke-linecap="round" stroke-linejoin="round"/>`;
    const TP = (dash, col, wd, cap) => `<path d="${T.d}" pathLength="100" fill="none" stroke="${col}" stroke-width="${wd || T.w}" stroke-linecap="${cap || 'butt'}" stroke-dasharray="${dash}"/>`;
    if (c.pattern === 'tabby') tail += TP('7 10', accent, T.w - 2);
    else if (c.pattern === 'rosette' || c.pattern === 'spots') tail += TP('.1 11', accent, T.w * .5, 'round');
    else if (c.pattern === 'patches') tail += TP('0 40 25 35', accent, T.w);
    else if (c.pattern === 'points') tail += TP('100 0', accent, T.w);
    else if (hasSocks) tail += TP('0 84 16', light, T.w);
    else if (c.pattern === 'saddle') tail += TP('0 50 50', accent, T.w);
    if (fluffy && T.w > 30) tail += `<path d="${T.d}" fill="none" stroke="${shade(base, .15)}" stroke-width="${T.w * .4}" stroke-linecap="round" opacity=".6"/>`;
    if (T.pom) tail += `<path d="${furEdge(T.pom[0], T.pom[1], T.pom[2], T.pom[2], 9, 6, 'bump')}" fill="${base}" ${S(5)}/>`;
    const tailG = `<g transform="translate(400 0) scale(-1 1)"><g class="tail-g">${tail}</g></g>`;

    /* ----- thân ----- */
    const bodyK = (b.bodyType === 'wide' ? 1.06 : b.bodyType === 'chubby' ? 1.03 : b.bodyType === 'slim' ? .94 : 1);
    const showBib = !hairless && c.pattern !== 'points' && c.pattern !== 'bicolor' && (b.marks || []).includes('chest');
    const bodyBump = curly ? [[130, 330, 20], [270, 330, 20], [150, 380, 18], [250, 380, 18]].map(([x, y, r]) => `<path d="${furEdge(x, y, r, r, 8, 5, 'bump')}" fill="${base}" ${S(4.5)}/>`).join('') : '';
    const chestTuft = (fluffy) ? `<path d="M140 282 L158 322 L180 296 L200 332 L220 296 L242 322 L260 282Z" fill="${c.pattern === 'points' && !c.ragdoll ? base : light}" ${S(4.5)}/>` : '';
    const shortLegs = b.legs === 'short';
    const armY = shortLegs ? 352 : 332;
    const bodyG = `
      <g transform="translate(200 400) scale(${f1(bodyK)} 1) translate(-200 -400)"><g class="body-g">
        ${bodyBump}
        <path d="${BODY_D}" fill="${base}" ${S()}/>
        <g clip-path="url(#cb_${uid})">
          ${patternBody(c, b, rnd)}
          ${showBib ? `<ellipse cx="200" cy="346" rx="52" ry="50" fill="${light}"/>` : ''}
          ${c.pattern === 'bicolor' || c.pattern === 'points' || showBib ? '' : ''}
          ${hairless ? `<path d="M130 318q18 6 34-4M236 314q16 10 36 4M150 366q14 6 30 0M222 366q14 6 30 0" stroke="${accent}" stroke-width="3" fill="none" opacity=".5"/>` : ''}
          <ellipse cx="304" cy="352" rx="62" ry="72" fill="${sh}" opacity=".5"/>
          <path d="M126 300 Q114 330 122 362" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".38"/>
        </g>
        <path d="${BODY_D}" fill="none" ${S()}/>
        ${chestTuft}
        <ellipse cx="150" cy="394" rx="${shortLegs ? 32 : 30}" ry="15" fill="${footCol}" ${S(5)}/><ellipse cx="250" cy="394" rx="${shortLegs ? 32 : 30}" ry="15" fill="${footCol}" ${S(5)}/>
        <path d="M140 397v-6M150 399v-7M160 397v-6M240 397v-6M250 399v-7M260 397v-6" stroke="${OL}" stroke-width="2.6" stroke-linecap="round" opacity=".5"/>
        <ellipse cx="102" cy="${armY}" rx="17" ry="${shortLegs ? 26 : 32}" transform="rotate(14 102 ${armY})" fill="${hasSocks || c.ragdoll ? light : (pointsDark ? accent : base)}" ${S(5)}/>
        <ellipse cx="298" cy="${armY}" rx="17" ry="${shortLegs ? 26 : 32}" transform="rotate(-14 298 ${armY})" fill="${hasSocks || c.ragdoll ? light : (pointsDark ? accent : base)}" ${S(5)}/>
        ${accNeck(cfg)}
      </g></g>`;

    /* ----- đầu ----- */
    const es = b.earScale, spec = earSpec(b.ears);
    const innerCol = hairless ? '#f1aab0' : (pointsDark || (c.pattern === 'bicolor' && b.id === 'husky') ? mix(accent, '#f2a9b3', .35) : mix(base, '#f29aa8', .5));
    const mirror = (inner) => [false, true].map(m => `<g transform="${m ? 'translate(400 0) scale(-1 1)' : ''}">${inner(m)}</g>`).join('');
    const earBack = !spec.back ? '' : mirror((m) => `<g transform="translate(150 150) scale(${es[0]} ${es[1]}) translate(-150 -150)">
        <path d="${spec.back[0]}" fill="${pointsDark ? accent : (c.pattern === 'saddle' && !isCat ? accent : (c.pattern === 'patches' && !m ? accent : base))}" ${S(5)}/>
        ${spec.back[1] ? `<path d="${spec.back[1]}" fill="${innerCol}"/>` : ''}
        ${spec.tuft ? `<path d="${spec.tuft}" stroke="${OL}" stroke-width="4" stroke-linecap="round" fill="none"/>` : ''}
        ${c.pattern === 'tabby' && !hairless ? `<path d="M116 100 L128 126" stroke="${accent}" stroke-width="5" stroke-linecap="round" opacity=".8"/>` : ''}
      </g>`);
    const earFront = !spec.front ? '' : mirror((m) => {
      if (spec.front[0] === '__poodle__') return `<path d="${furEdge(104, 206, 38, 60, 11, 7, 'bump')}" fill="${base}" ${S(5)}/><path d="${furEdge(104, 206, 22, 40, 8, 5, 'bump')}" fill="${shade(base, -.08)}" opacity=".6"/>`;
      const f = b.ears === 'rose' ? (c.muzzleColor === 'accent' ? accent : base) : (c.pattern === 'points' ? accent : (b.id === 'beagle' ? '#8a4f24' : (c.pattern === 'saddle' ? accent : (b.id === 'dalmatian' ? accent : (c.pattern === 'patches' && !m ? accent : base)))));
      return `<g transform="translate(150 150) scale(${es[0]} ${es[1]}) translate(-150 -150)"><path d="${spec.front[0]}" fill="${f}" ${S(5)}/>${spec.front[1] ? `<path d="${spec.front[1]}" fill="${shade(f, .18)}" opacity=".7"/>` : ''}${b.ears === 'fold' ? `<path d="M118 160 Q132 128 184 126" stroke="${shade(base, -.25)}" stroke-width="3" fill="none" stroke-linecap="round"/>` : ''}</g>`;
    });
    const cheekTufts = fluffy ? mirror(() => `<path d="M99 226 L80 230 L96 240 L82 252 L102 252Z" fill="${base}" ${S(4.5)}/>`) : '';
    const topPuff = curly ? [[172, 112, 28], [200, 102, 30], [228, 112, 28]].map(([x, y, r]) => `<path d="${furEdge(x, y, r, r, 9, 5, 'bump')}" fill="${base}" ${S(5)}/>`).join('') : '';

    let muzzleSvg;
    if (isCat) muzzleSvg = `<ellipse cx="200" cy="${noseY + 12}" rx="${muz === 'catLong' ? 38 : 40}" ry="24" fill="${hairless ? shade(base, .1) : (c.pattern === 'points' ? mix(accent, base, .2) : light)}" ${hairless ? '' : `stroke="none"`}/>`;
    else {
      const mm = { normal: [200, 250, 46, 32], long: [200, 258, 40, 38], short: [200, 250, 44, 28], flat: [200, 248, 48, 28] }[muz] || [200, 250, 46, 32];
      const mf = c.muzzleColor === 'accent' ? accent : (c.muzzleColor === 'base' ? shade(base, .1) : (c.pattern === 'saddle' ? accent : light));
      muzzleSvg = `<ellipse cx="${mm[0]}" cy="${mm[1]}" rx="${mm[2]}" ry="${mm[3]}" fill="${mf}" ${S(4.5)}/>`;
    }
    const eyeOpen = (cx) => `<g class="eye-open" style="transform-origin:${cx}px ${eyeY}px">
        <ellipse cx="${cx}" cy="${eyeY}" rx="${f1(er * .8)}" ry="${f1(er)}" fill="#2b1a1a"/>
        <path d="M${f1(cx - er * .46)} ${f1(eyeY + er * .52)} Q${cx} ${f1(eyeY + er * 1.0)} ${f1(cx + er * .46)} ${f1(eyeY + er * .52)}" stroke="${eyeCol}" stroke-width="${f1(er * .34)}" fill="none" stroke-linecap="round"/>
        <circle cx="${f1(cx - er * .24)}" cy="${f1(eyeY - er * .34)}" r="${f1(er * .3)}" fill="#fff"/><circle cx="${f1(cx + er * .26)}" cy="${f1(eyeY + er * .1)}" r="${f1(er * .13)}" fill="#fff"/>
      </g>`;
    const eyeHappy = (cx) => `<path d="M${f1(cx - er * 1.05)} ${eyeY + 5} Q${cx} ${f1(eyeY - er * 1.3)} ${f1(cx + er * 1.05)} ${eyeY + 5}" stroke="#2b1a1a" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    const eyeSleep = (cx) => `<path d="M${f1(cx - er * 1.0)} ${eyeY - 1} Q${cx} ${f1(eyeY + er * 1.0)} ${f1(cx + er * 1.0)} ${eyeY - 1}" stroke="#2b1a1a" stroke-width="4.6" fill="none" stroke-linecap="round"/>`;
    const brow = (cx, side) => `<g class="brow brow-${side}" style="transform-origin:${cx}px ${eyeY - er - 8}px"><path d="M${cx - 12} ${f1(eyeY - er - 8)} Q${cx} ${f1(eyeY - er - 14)} ${cx + 12} ${f1(eyeY - er - 8)}" stroke="${OL}" stroke-width="4" fill="none" stroke-linecap="round"/></g>`;
    const browDots = ((b.marks || []).includes('brows') && c.pattern === 'bicolor') ? eyeX.map(cx => `<ellipse cx="${cx}" cy="${eyeY - er - 16}" rx="10" ry="6.5" fill="${c.tan || light}" ${S(3)}/>`).join('') : '';
    const blush = eyeX.map((cx, i) => `<ellipse cx="${cx + (i ? 18 : -18)}" cy="${eyeY + 24}" rx="13" ry="8" fill="#ff7f93" opacity=".5"/>`).join('');

    let noseSvg, mouthSvg;
    const mc = (lum(c.muzzleColor === 'accent' ? accent : (isCat ? light : light)) < .25) ? '#f3e8e4' : '#2b1a1a';
    if (isCat) {
      noseSvg = `<path d="M192 ${noseY - 4} Q200 ${noseY - 7} 208 ${noseY - 4} Q205 ${noseY + 5} 200 ${noseY + 7} Q195 ${noseY + 5} 192 ${noseY - 4}Z" fill="${noseCol}" ${S(2.8)}/>`;
      mouthSvg = `
        <g class="ms ms-smile"><path d="M200 ${noseY + 7} V${mouthY} M200 ${mouthY} Q190 ${mouthY + 10} 181 ${mouthY + 2} M200 ${mouthY} Q210 ${mouthY + 10} 219 ${mouthY + 2}" stroke="#2b1a1a" stroke-width="3.2" fill="none" stroke-linecap="round"/></g>
        <g class="ms ms-open"><path d="M186 ${mouthY - 1} Q200 ${mouthY + 26} 214 ${mouthY - 1}Z" fill="#8a2a38" stroke="#2b1a1a" stroke-width="3" stroke-linejoin="round"/><ellipse cx="200" cy="${mouthY + 13}" rx="7" ry="4.6" fill="#f27a8c"/></g>
        <g class="ms ms-frown"><path d="M200 ${noseY + 7} V${mouthY} M200 ${mouthY} Q190 ${mouthY - 8} 181 ${mouthY + 2} M200 ${mouthY} Q210 ${mouthY - 8} 219 ${mouthY + 2}" stroke="#2b1a1a" stroke-width="3.2" fill="none" stroke-linecap="round"/></g>
        <g class="ms ms-flat"><path d="M200 ${noseY + 7} V${mouthY} M189 ${mouthY + 4} H211" stroke="#2b1a1a" stroke-width="3.2" fill="none" stroke-linecap="round"/></g>
        <g class="ms ms-munch"><ellipse cx="200" cy="${mouthY + 4}" rx="9" ry="7" fill="#8a2a38" stroke="#2b1a1a" stroke-width="3"/></g>`;
    } else {
      const nw = flat ? 17 : 19, nh = flat ? 11 : 13;
      noseSvg = `<ellipse cx="200" cy="${noseY}" rx="${nw}" ry="${nh}" fill="${noseCol}" ${S(3)}/><ellipse cx="193" cy="${noseY - 4}" rx="6" ry="3" fill="#fff" opacity=".5"/>`;
      const my = mouthY;
      mouthSvg = `
        <g class="ms ms-smile"><path d="M200 ${noseY + nh} V${my - 2} M200 ${my - 2} Q187 ${my + 13} ${flat ? 168 : 172} ${my - 4} M200 ${my - 2} Q213 ${my + 13} ${flat ? 232 : 228} ${my - 4}" stroke="${mc}" stroke-width="3.2" fill="none" stroke-linecap="round"/></g>
        <g class="ms ms-open"><path d="M176 ${my - 4} Q200 ${my + 44} 224 ${my - 4} Q200 ${my + 8} 176 ${my - 4}Z" fill="#8a2a38" stroke="#2b1a1a" stroke-width="3" stroke-linejoin="round"/><path d="M187 ${my + 20} Q200 ${my + 46} 213 ${my + 20} Q200 ${my + 13} 187 ${my + 20}Z" fill="#f27a8c" stroke="#c4525f" stroke-width="2"/></g>
        <g class="ms ms-frown"><path d="M200 ${noseY + nh} V${my} M200 ${my} Q187 ${my - 11} 172 ${my + 2} M200 ${my} Q213 ${my - 11} 228 ${my + 2}" stroke="${mc}" stroke-width="3.2" fill="none" stroke-linecap="round"/></g>
        <g class="ms ms-flat"><path d="M200 ${noseY + nh} V${my - 2} M187 ${my + 3} H213" stroke="${mc}" stroke-width="3.2" fill="none" stroke-linecap="round"/></g>
        <g class="ms ms-munch"><path d="M182 ${my - 4} Q200 ${my + 26} 218 ${my - 4}Z" fill="#8a2a38" stroke="#2b1a1a" stroke-width="3" stroke-linejoin="round"/></g>`;
    }
    const smileLine = b.smile ? `<path d="M176 ${mouthY - 2} Q170 ${mouthY - 14} 163 ${mouthY - 9}M224 ${mouthY - 2} Q230 ${mouthY - 14} 237 ${mouthY - 9}" stroke="#2b1a1a" stroke-width="3" fill="none" stroke-linecap="round"/>` : '';
    const wrinkle = b.wrinkles ? `<path d="M176 130 Q200 122 224 130 M184 142 Q200 136 216 142" stroke="${hairless ? accent : shade(base, -.4)}" stroke-width="3.4" fill="none" stroke-linecap="round" opacity=".6"/>` : '';

    const headG = `
      <g class="head-g" style="transform-origin:200px 288px">
        <g transform="translate(200 200) scale(${f1(hs[0])} ${f1(hs[1])}) translate(-200 -200)">
          ${earBack}${cheekTufts}${topPuff}
          <path d="${headD}" fill="${base}"/>
          <g clip-path="url(#ch_${uid})">
            ${patternHead(c, b, rnd2, eyeY, gap)}
            <ellipse cx="314" cy="238" rx="46" ry="86" fill="${sh}" opacity=".45"/>
            <path d="M118 166 Q130 138 162 126" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round" opacity=".42"/>
          </g>
          <path d="${headD}" fill="none" ${S()}/>
          ${earFront}
          ${muzzleSvg}
          ${wrinkle}${browDots}
          <g class="eyes-set"><g class="es es-open">${eyeX.map(eyeOpen).join('')}</g><g class="es es-happy">${eyeX.map(eyeHappy).join('')}</g><g class="es es-sleep">${eyeX.map(eyeSleep).join('')}</g></g>
          ${brow(eyeX[0], 'l')}${brow(eyeX[1], 'r')}
          ${noseSvg}${mouthSvg}${smileLine}
          <g class="blush">${blush}</g>
          ${accHead(cfg, eyeX, eyeY)}
        </g>
      </g>`;

    const fx = `
      <g class="fx fx-stink" fill="none" stroke="#7fc25c" stroke-width="5" stroke-linecap="round"><path class="st1" d="M96 250 q-10 -14 0 -26 q10 -12 0 -26"/><path class="st2" d="M200 94 q-10 -14 0 -26 q10 -12 0 -26"/><path class="st3" d="M306 250 q-10 -14 0 -26 q10 -12 0 -26"/></g>
      <g class="fx fx-drool"><path class="dr" d="M${200 + 26} ${mouthY + 8} q-7 14 0 20 q7 -6 0 -20Z" fill="#9fd8ff" stroke="${OL}" stroke-width="3"/></g>
      <g class="fx fx-tear"><path class="tr1" d="M${eyeX[0] - 6} ${eyeY + 14} q-7 13 0 18 q8 -5 0 -18Z" fill="#9fd8ff" stroke="${OL}" stroke-width="3"/><path class="tr2" d="M${eyeX[1] + 6} ${eyeY + 14} q-7 13 0 18 q8 -5 0 -18Z" fill="#9fd8ff" stroke="${OL}" stroke-width="3"/></g>
      <g class="fx fx-zzz" fill="#6a78ff" stroke="${OL}" stroke-width="1.5" font-family="system-ui,sans-serif" font-weight="900"><text class="z1" x="300" y="130" font-size="36">Z</text><text class="z2" x="326" y="96" font-size="28">z</text><text class="z3" x="344" y="68" font-size="20">z</text></g>
      <g class="fx fx-growl"><path d="M126 340 q-10 -8 0 -16 M274 340 q10 -8 0 -16" stroke="#d0506a" stroke-width="4" fill="none" stroke-linecap="round"/></g>`;

    const defs = `<defs>
      <clipPath id="cb_${uid}"><path d="${BODY_D}"/></clipPath>
      <clipPath id="ch_${uid}"><path d="${headD}"/></clipPath>
    </defs>`;
    const view = opt.view === 'head' ? '70 52 260 250' : '0 30 400 392';
    const size = b.size;
    return `<svg class="pet ${opt.anim === false ? 'static' : ''} ex-normal" viewBox="${view}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${b.name}">
      ${defs}
      <ellipse class="pet-shadow" cx="200" cy="404" rx="${f1(118 * size)}" ry="${f1(13 * size)}" fill="${OL}" opacity=".18"/>
      <g class="pet-all" style="transform-origin:200px 402px"><g transform="translate(200 402) scale(${size}) translate(-200 -402)">
        ${tailG}${bodyG}${headG}${fx}
      </g></g>
    </svg>`;
  }

  root.PETS = { BREEDS, BREED_BY_ID, PATTERNS, ACCESSORIES, EYE, renderPet, defaultConfig, shade, mix, lum };
})(typeof window !== 'undefined' ? window : globalThis);
