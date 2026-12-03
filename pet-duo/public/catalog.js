/* Danh mục cửa hàng + nhiệm vụ. Dùng chung cho server (require) và trình duyệt (window.CATALOG). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.CATALOG = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const THEMES = [
    { id: 'cozy', name: 'Phòng khách ấm cúng', desc: 'Tường xanh nhạt, sàn gỗ ấm' },
    { id: 'pastel', name: 'Phòng ngủ pastel', desc: 'Màu hồng kem, nhẹ nhàng' },
    { id: 'forest', name: 'Nhà gỗ trong rừng', desc: 'Gỗ nâu, xanh lá, thơm mùi thông' },
    { id: 'ocean', name: 'Phòng biển xanh', desc: 'Sóng xanh, cát vàng' },
    { id: 'space', name: 'Phòng sao đêm', desc: 'Tím chàm, đầy sao' },
    { id: 'garden', name: 'Sân vườn nhỏ', desc: 'Cỏ xanh, hàng rào trắng' },
  ];
  const WALL_COLORS = ['#cdeaf0', '#f7d6e0', '#d9efc9', '#ffe7b0', '#e2d6f5', '#ffffff', '#3b4a8a', '#5b4a9a'];
  const FLOORS = [['wood', 'Sàn gỗ'], ['tile', 'Gạch ca-rô'], ['carpet', 'Thảm len'], ['grass', 'Cỏ xanh']];

  const DECOR_SLOTS = [['wallL', 'Tường trái'], ['wallR', 'Tường phải'], ['ceil', 'Trần nhà'], ['floorL', 'Góc trái'], ['floorR', 'Góc phải'], ['rug', 'Thảm']];
  const WEAR_SLOTS = [['head', 'Mũ'], ['face', 'Kính'], ['neck', 'Cổ'], ['body', 'Áo'], ['back', 'Lưng']];

  const items = [];
  const add = (cat, slot, id, name, price, extra) => items.push(Object.assign({ id, cat, slot, name, price, free: price === 0 && !(extra && extra.drop) }, extra || {}));
  // trang trí nhà
  [['frame_flower', 'wallL', 'Tranh hoa', 0], ['mirror', 'wallR', 'Gương tròn', 0], ['lantern', 'ceil', 'Đèn lồng giấy', 0], ['basket', 'floorL', 'Giỏ mây', 0], ['cushion', 'floorR', 'Gối tựa', 0], ['rug_stripe', 'rug', 'Thảm sọc', 0],
    ['frame_sun', 'wallL', 'Tranh hoàng hôn', 0], ['frame_cat', 'wallL', 'Tranh mèo', 60], ['clock', 'wallL', 'Đồng hồ treo tường', 80], ['pennants', 'wallL', 'Cờ đuôi nheo', 70],
    ['shelf_plant', 'wallR', 'Kệ cây nhỏ', 0], ['frame_dog', 'wallR', 'Tranh chó', 60], ['calendar', 'wallR', 'Lịch treo tường', 50], ['neon_heart', 'wallR', 'Đèn neon trái tim', 150],
    ['lamp_pendant', 'ceil', 'Đèn thả', 0], ['bunting', 'ceil', 'Dây cờ hội', 80], ['star_mobile', 'ceil', 'Chuông gió ngôi sao', 120],
    ['plant_pot', 'floorL', 'Chậu cây', 0], ['cat_tree', 'floorL', 'Cây leo cho mèo', 220], ['bookcase', 'floorL', 'Tủ sách', 180], ['toybox', 'floorL', 'Hộp đồ chơi', 100],
    ['lamp_floor', 'floorR', 'Đèn cây', 0], ['fishtank', 'floorR', 'Bể cá', 240], ['armchair', 'floorR', 'Ghế bành', 200], ['scratcher', 'floorR', 'Trụ cào móng', 120],
    ['rug_round', 'rug', 'Thảm tròn cam', 0], ['rug_star', 'rug', 'Thảm ngôi sao', 100], ['rug_paw', 'rug', 'Thảm dấu chân', 120], ['rug_green', 'rug', 'Thảm cỏ xanh', 90],
  ].forEach(([id, slot, name, price]) => add('decor', slot, id, name, price));
  // quần áo & phụ kiện cho bé
  [['crown', 'head', 'Vương miện', 150], ['flower', 'head', 'Hoa cài tai', 60], ['hat_noel', 'head', 'Mũ Noel', 80], ['cap', 'head', 'Mũ lưỡi trai', 70], ['propeller', 'head', 'Mũ chong chóng', 90], ['sleepcap', 'head', 'Mũ ngủ', 80], ['party', 'head', 'Mũ sinh nhật', 60], ['chef', 'head', 'Mũ đầu bếp', 100],
    ['glasses', 'face', 'Kính tròn', 70], ['sunglasses', 'face', 'Kính râm', 90], ['heartglasses', 'face', 'Kính trái tim', 100],
    ['collar', 'neck', 'Vòng cổ chuông', 0], ['bow', 'neck', 'Nơ cổ', 40], ['bandana', 'neck', 'Khăn bandana', 50], ['scarf', 'neck', 'Khăn len', 70], ['bell', 'neck', 'Dây chuyền chuông', 60],
    ['tshirt', 'body', 'Áo thun', 80], ['hoodie', 'body', 'Áo hoodie', 140], ['overalls', 'body', 'Yếm', 130], ['dress', 'body', 'Váy xòe', 150], ['sailor', 'body', 'Áo thủy thủ', 120],
    ['cape', 'back', 'Áo choàng', 160], ['wings', 'back', 'Cánh thiên thần', 200], ['backpack', 'back', 'Ba lô nhỏ', 110],
  ].forEach(([id, slot, name, price]) => add('wear', slot, id, name, price));
  // bát ăn / bát uống
  [['bowl_red', 'Bát đỏ', 0], ['bowl_blue', 'Bát sứ xanh', 60], ['bowl_gold', 'Bát vàng', 160], ['bowl_fish', 'Bát hình cá', 120], ['bowl_paw', 'Bát dấu chân', 100]].forEach(([id, name, price]) => add('bowl', 'food', id, name, price));
  [['water_blue', 'Bát nước xanh', 0], ['water_glass', 'Bát nước thủy tinh', 60], ['water_mug', 'Cốc nước', 80], ['water_pink', 'Bát nước hồng', 70], ['water_fountain', 'Đài phun nước', 180]].forEach(([id, name, price]) => add('bowl', 'water', id, name, price));
  // đồ chơi (bonus = số điểm vui thêm mỗi lần chơi)
  [['toy_ball', 'Quả bóng', 0, 0], ['toy_yarn', 'Cuộn len', 40, 2], ['toy_mouse', 'Chuột bông', 60, 3], ['toy_duck', 'Vịt cao su', 80, 4], ['toy_bone', 'Xương cao su', 70, 4], ['toy_wand', 'Cần câu lông vũ', 120, 6]].forEach(([id, name, price, bonus]) => add('toy', 'toy', id, name, price, { bonus }));
  [['toy_fish', 'Cá bông', 4], ['toy_bear', 'Gấu bông', 5], ['toy_cheese', 'Miếng phô mai', 4], ['toy_star', 'Ngôi sao nhún', 5], ['toy_bell', 'Chuông vàng', 4], ['toy_carrot', 'Cà rốt vải', 5]].forEach(([id, name, bonus]) => add('toy', 'toy', id, name, 0, { bonus, drop: true })); // đồ chơi sưu tầm: chỉ nhận được từ mini game
  // quà & đồ ăn dùng 1 lần
  [['pate', 'Pate cá hồi', 30, 'Cho ăn: +50 no, +8 vui'], ['snack_bone', 'Xương gặm thơm', 25, 'Thưởng: +24 vui, +8 no'], ['milk', 'Sữa dê ấm', 20, 'Uống: +50 nước, +5 vui, bé lớn nhanh hơn (≈3 giờ tuổi, tối đa 4 lần/ngày)']].forEach(([id, name, price, desc]) => add('gift', 'gift', id, name, price, { consumable: true, desc }));

  const BY_ID = {}; items.forEach(i => { BY_ID[i.id] = i; });

  // nhiệm vụ mỗi ngày (type = loại hành động; 'game' = số ván mini game; 'both' = số người đã chăm hôm nay)
  const MISSIONS = [
    { id: 'm_feed', role: 'tummy', label: 'Cho bé ăn 2 lần', type: 'feed', target: 2, reward: 25 },
    { id: 'm_water', role: 'tummy', label: 'Cho bé uống nước 2 lần', type: 'water', target: 2, reward: 15 },
    { id: 'm_brush', role: 'tummy', label: 'Chải lông cho bé', type: 'brush', target: 1, reward: 20 },
    { id: 'm_play', role: 'heart', label: 'Chơi đùa với bé 2 lần', type: 'play', target: 2, reward: 25 },
    { id: 'm_cuddle', role: 'heart', label: 'Vuốt ve bé 3 lần', type: 'cuddle', target: 3, reward: 20 },
    { id: 'm_walk', role: 'heart', label: 'Dắt bé đi dạo', type: 'walk', target: 1, reward: 40 },
    { id: 'm_game', role: 'any', label: 'Chơi 2 ván mini game', type: 'game', target: 2, reward: 30 },
    { id: 'm_both', role: 'any', label: 'Cả hai cùng chăm bé hôm nay', type: 'both', target: 2, reward: 30 },
  ];
  // nhiệm vụ tích lũy (cả hành trình): m = chỉ số, toy = tặng 1 đồ chơi sưu tầm chưa có (ít thôi)
  const GOALS = [
    { id: 'g_kid', m: 'stage', target: 1, label: 'Bé lớn thành Bé con', reward: 60 },
    { id: 'g_teen', m: 'stage', target: 2, label: 'Bé lớn thành Thiếu niên', reward: 150, toy: true },
    { id: 'g_adult', m: 'stage', target: 3, label: 'Bé trưởng thành', reward: 300, toy: true },
    { id: 'g_days7', m: 'days', target: 7, label: 'Nuôi bé tròn 7 ngày', reward: 80 },
    { id: 'g_feed10', m: 'feed', target: 10, label: 'Cho bé ăn 10 lần', reward: 30 },
    { id: 'g_feed60', m: 'feed', target: 60, label: 'Cho bé ăn 60 lần', reward: 100 },
    { id: 'g_water20', m: 'water', target: 20, label: 'Cho bé uống nước 20 lần', reward: 50 },
    { id: 'g_bath10', m: 'bath', target: 10, label: 'Tắm cho bé 10 lần', reward: 60 },
    { id: 'g_brush15', m: 'brush', target: 15, label: 'Chải lông cho bé 15 lần', reward: 60 },
    { id: 'g_play15', m: 'play', target: 15, label: 'Chơi đùa với bé 15 lần', reward: 60 },
    { id: 'g_cuddle30', m: 'cuddle', target: 30, label: 'Vuốt ve bé 30 lần', reward: 70 },
    { id: 'g_walk10', m: 'walk', target: 10, label: 'Dắt bé đi dạo 10 lần', reward: 90 },
    { id: 'g_care100', m: 'care', target: 100, label: 'Chăm bé tổng cộng 100 lần', reward: 150 },
    { id: 'g_bond5', m: 'bond', target: 5, label: 'Gắn kết đạt cấp 5', reward: 120, toy: true },
    { id: 'g_game10', m: 'game', target: 10, label: 'Chơi 10 ván mini game', reward: 80 },
    { id: 'g_game30', m: 'game', target: 30, label: 'Chơi 30 ván mini game', reward: 150, toy: true },
    { id: 'g_toys3', m: 'toys', target: 3, label: 'Sưu tầm 3 món đồ chơi hiếm', reward: 150 },
    { id: 'g_buy5', m: 'buy', target: 5, label: 'Mua 5 món ở cửa hàng', reward: 60 },
    // ---- mở rộng ----
    { id: 'g_days3', m: 'days', target: 3, label: 'Nuôi bé tròn 3 ngày', reward: 40 },
    { id: 'g_days14', m: 'days', target: 14, label: 'Nuôi bé tròn 14 ngày', reward: 150 },
    { id: 'g_days21', m: 'days', target: 21, label: 'Nuôi bé tròn 21 ngày', reward: 200 },
    { id: 'g_days30', m: 'days', target: 30, label: 'Nuôi bé tròn 30 ngày', reward: 300, toy: true },
    { id: 'g_feed1', m: 'feed', target: 1, label: 'Lần đầu cho bé ăn', reward: 10 },
    { id: 'g_feed25', m: 'feed', target: 25, label: 'Cho bé ăn 25 lần', reward: 60 },
    { id: 'g_feed120', m: 'feed', target: 120, label: 'Cho bé ăn 120 lần', reward: 180 },
    { id: 'g_feed250', m: 'feed', target: 250, label: 'Cho bé ăn 250 lần', reward: 300 },
    { id: 'g_water1', m: 'water', target: 1, label: 'Lần đầu cho bé uống nước', reward: 10 },
    { id: 'g_water10', m: 'water', target: 10, label: 'Cho bé uống nước 10 lần', reward: 30 },
    { id: 'g_water60', m: 'water', target: 60, label: 'Cho bé uống nước 60 lần', reward: 120 },
    { id: 'g_water150', m: 'water', target: 150, label: 'Cho bé uống nước 150 lần', reward: 220 },
    { id: 'g_treat5', m: 'treat', target: 5, label: 'Cho bé ăn vặt 5 lần', reward: 40 },
    { id: 'g_treat20', m: 'treat', target: 20, label: 'Cho bé ăn vặt 20 lần', reward: 90 },
    { id: 'g_treat60', m: 'treat', target: 60, label: 'Cho bé ăn vặt 60 lần', reward: 200 },
    { id: 'g_bath1', m: 'bath', target: 1, label: 'Lần đầu tắm cho bé', reward: 15 },
    { id: 'g_bath25', m: 'bath', target: 25, label: 'Tắm cho bé 25 lần', reward: 130 },
    { id: 'g_bath60', m: 'bath', target: 60, label: 'Tắm cho bé 60 lần', reward: 250 },
    { id: 'g_brush1', m: 'brush', target: 1, label: 'Lần đầu chải lông cho bé', reward: 15 },
    { id: 'g_brush5', m: 'brush', target: 5, label: 'Chải lông cho bé 5 lần', reward: 35 },
    { id: 'g_brush40', m: 'brush', target: 40, label: 'Chải lông cho bé 40 lần', reward: 140 },
    { id: 'g_brush100', m: 'brush', target: 100, label: 'Chải lông cho bé 100 lần', reward: 260 },
    { id: 'g_play1', m: 'play', target: 1, label: 'Lần đầu chơi đùa với bé', reward: 15 },
    { id: 'g_play5', m: 'play', target: 5, label: 'Chơi đùa với bé 5 lần', reward: 35 },
    { id: 'g_play40', m: 'play', target: 40, label: 'Chơi đùa với bé 40 lần', reward: 140 },
    { id: 'g_play100', m: 'play', target: 100, label: 'Chơi đùa với bé 100 lần', reward: 260 },
    { id: 'g_cuddle10', m: 'cuddle', target: 10, label: 'Vuốt ve bé 10 lần', reward: 35 },
    { id: 'g_cuddle60', m: 'cuddle', target: 60, label: 'Vuốt ve bé 60 lần', reward: 120 },
    { id: 'g_cuddle150', m: 'cuddle', target: 150, label: 'Vuốt ve bé 150 lần', reward: 240 },
    { id: 'g_walk1', m: 'walk', target: 1, label: 'Lần đầu dắt bé đi dạo', reward: 25 },
    { id: 'g_walk25', m: 'walk', target: 25, label: 'Dắt bé đi dạo 25 lần', reward: 170 },
    { id: 'g_walk50', m: 'walk', target: 50, label: 'Dắt bé đi dạo 50 lần', reward: 280 },
    { id: 'g_sleep5', m: 'sleep', target: 5, label: 'Cho bé đi ngủ 5 lần', reward: 30 },
    { id: 'g_sleep20', m: 'sleep', target: 20, label: 'Cho bé đi ngủ 20 lần', reward: 90 },
    { id: 'g_sleep50', m: 'sleep', target: 50, label: 'Cho bé đi ngủ 50 lần', reward: 180 },
    { id: 'g_care30', m: 'care', target: 30, label: 'Chăm bé tổng cộng 30 lần', reward: 60 },
    { id: 'g_care250', m: 'care', target: 250, label: 'Chăm bé tổng cộng 250 lần', reward: 250 },
    { id: 'g_care500', m: 'care', target: 500, label: 'Chăm bé tổng cộng 500 lần', reward: 400 },
    { id: 'g_bond2', m: 'bond', target: 2, label: 'Gắn kết đạt cấp 2', reward: 30 },
    { id: 'g_bond3', m: 'bond', target: 3, label: 'Gắn kết đạt cấp 3', reward: 50 },
    { id: 'g_bond8', m: 'bond', target: 8, label: 'Gắn kết đạt cấp 8', reward: 200 },
    { id: 'g_bond10', m: 'bond', target: 10, label: 'Gắn kết đạt cấp 10', reward: 300 },
    { id: 'g_game1', m: 'game', target: 1, label: 'Lần đầu chơi mini game', reward: 20 },
    { id: 'g_game60', m: 'game', target: 60, label: 'Chơi 60 ván mini game', reward: 250 },
    { id: 'g_catch5', m: 'g_catch', target: 5, label: 'Chơi Hứng bánh quy 5 ván', reward: 50 },
    { id: 'g_catch20', m: 'g_catch', target: 20, label: 'Chơi Hứng bánh quy 20 ván', reward: 130 },
    { id: 'g_mem5', m: 'g_memory', target: 5, label: 'Chơi Lật hình 5 ván', reward: 50 },
    { id: 'g_mem20', m: 'g_memory', target: 20, label: 'Chơi Lật hình 20 ván', reward: 130 },
    { id: 'g_whack5', m: 'g_whack', target: 5, label: 'Chơi Bắt chuột 5 ván', reward: 50 },
    { id: 'g_cook5', m: 'g_cook', target: 5, label: 'Chơi Bếp pate 5 ván', reward: 50 },
    { id: 'g_cook20', m: 'g_cook', target: 20, label: 'Chơi Bếp pate 20 ván', reward: 130 },
    { id: 'g_whack20', m: 'g_whack', target: 20, label: 'Chơi Bắt chuột 20 ván', reward: 130 },
    { id: 'g_gcoin200', m: 'gcoins', target: 200, label: 'Kiếm 200 xu từ mini game', reward: 70 },
    { id: 'g_gcoin1000', m: 'gcoins', target: 1000, label: 'Kiếm 1000 xu từ mini game', reward: 250 },
    { id: 'g_toys1', m: 'toys', target: 1, label: 'Sưu tầm món đồ chơi hiếm đầu tiên', reward: 60 },
    { id: 'g_toys6', m: 'toys', target: 6, label: 'Sưu tầm đủ 6 món đồ chơi hiếm', reward: 400 },
    { id: 'g_buy1', m: 'buy', target: 1, label: 'Mua món đồ đầu tiên', reward: 20 },
    { id: 'g_buy15', m: 'buy', target: 15, label: 'Mua 15 món ở cửa hàng', reward: 150 },
    { id: 'g_buy30', m: 'buy', target: 30, label: 'Mua 30 món ở cửa hàng', reward: 300 },
    { id: 'g_wealth300', m: 'wealth', target: 300, label: 'Tiết kiệm được 300 xu', reward: 50 },
    { id: 'g_wealth1000', m: 'wealth', target: 1000, label: 'Tiết kiệm được 1000 xu', reward: 150 },
    { id: 'g_chat1', m: 'chat', target: 1, label: 'Nhắn tin đầu tiên cho bạn đồng hành', reward: 15 },
    { id: 'g_chat30', m: 'chat', target: 30, label: 'Nhắn 30 tin cho bạn đồng hành', reward: 60 },
    { id: 'g_chat150', m: 'chat', target: 150, label: 'Nhắn 150 tin cho bạn đồng hành', reward: 140 },
    { id: 'g_equip1', m: 'equip', target: 1, label: 'Lần đầu thay đồ cho bé', reward: 20 },
    { id: 'g_equip15', m: 'equip', target: 15, label: 'Thay đồ cho bé 15 lần', reward: 80 },
    { id: 'g_home1', m: 'home', target: 1, label: 'Lần đầu sắp xếp lại nhà', reward: 20 },
    { id: 'g_home10', m: 'home', target: 10, label: 'Sắp xếp lại nhà 10 lần', reward: 90 },
  ];
  // xu nhận được mỗi lần chăm
  const REWARD = { feed: 4, feed_pate: 4, treat: 3, treat_bone: 3, water: 2, water_milk: 2, bath: 6, brush: 4, play: 4, cuddle: 2, walk: 10, sleep: 0 };
  // mini game: xu tối đa mỗi ván, hệ số điểm → xu, trần mỗi ngày
  const GAMES = { catch: { name: 'Hứng bánh quy', rate: 1, max: 35 }, memory: { name: 'Lật hình ghép đôi', rate: 0.4, max: 40 }, whack: { name: 'Bắt chuột nghịch ngợm', rate: 1, max: 35 }, cook: { name: 'Bếp pate cho mèo', rate: 0.35, max: 40 } };
  const GAME_DAILY_CAP = 150;
  const START_COINS = 120;
  // lớn lên theo thời gian thật: g = tuổi / days; mỗi mốc [id, tên, icon, g bắt đầu]
  const GROW = { days: 30, stages: [['baby', 'Sơ sinh', '🍼', 0], ['kid', 'Bé con', '🐣', .1], ['teen', 'Thiếu niên', '🐾', .33], ['adult', 'Trưởng thành', '⭐', .7]] };


  /* ---------- hồ sơ người chăm: avatar, khung, cấp độ ---------- */
  const AVATARS = [['bear', 'Gấu nâu', 1], ['bunny', 'Thỏ hồng', 1], ['chick', 'Gà con', 1], ['panda', 'Gấu trúc', 3], ['fox', 'Cáo cam', 5], ['frog', 'Ếch xanh', 7], ['penguin', 'Cánh cụt', 9], ['whale', 'Cá voi', 12], ['unicorn', 'Kỳ lân', 15], ['dragon', 'Rồng con', 20], ['astro', 'Phi hành gia', 25], ['crown', 'Hoàng tử mèo', 30]];
  const FRAMES = [['plain', 'Viền nâu', 1], ['mint', 'Viền bạc hà', 2], ['sun', 'Viền nắng', 6], ['gold', 'Viền vàng', 10], ['rose', 'Viền hoa hồng', 14], ['rainbow', 'Viền cầu vồng', 18], ['neon', 'Viền neon', 25]];
  const TITLES = [[1, 'Người mới nhập môn'], [3, 'Bạn nhỏ của bé'], [6, 'Bảo mẫu tập sự'], [10, 'Người chăm chỉ'], [14, 'Cha mẹ tâm lý'], [18, 'Chuyên gia thú cưng'], [22, 'Bậc thầy chăm bé'], [26, 'Huyền thoại'], [30, 'Thần hộ mệnh của bé']];
  const MAX_LEVEL = 30;
  const xpNeed = (lv) => 40 + 20 * lv;                 // xp để lên từ cấp lv lên lv+1
  const xpTotal = (lv) => { let s = 0; for (let i = 1; i < lv; i++) s += xpNeed(i); return s; };
  const levelOf = (xp) => { let L = 1; while (L < MAX_LEVEL && xp >= xpTotal(L + 1)) L++; return L; };
  const titleOf = (lv) => { let t = TITLES[0][1]; TITLES.forEach(x => { if (lv >= x[0]) t = x[1]; }); return t; };
  const levelReward = (lv) => ({ coins: 20 + lv * 10, toy: lv === 5 || lv === 12 || lv === 20 || lv === 28 });
  const PROFILE = { AVATARS, FRAMES, TITLES, MAX_LEVEL, xpNeed, xpTotal, levelOf, titleOf, levelReward };
  return { PROFILE, THEMES, WALL_COLORS, FLOORS, DECOR_SLOTS, WEAR_SLOTS, items, BY_ID, MISSIONS, GOALS, REWARD, GAMES, GAME_DAILY_CAP, START_COINS, GROW };
});
