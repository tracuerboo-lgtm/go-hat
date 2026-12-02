# Chung Một Bé 🐾 (Pet Duo)

Game nuôi thú cưng **real-time cho 2 người**: cùng nuôi chung **một bé mèo hoặc chó**, mỗi người giữ một vai và chỉ thấy số liệu của vai mình.
Phong cách: nhân vật mập tròn kiểu nhãn dán hoạt hình (viền nâu dày, màu phẳng, tô bóng một tông), giao diện kem + tím tro, chữ tiêu đề trắng viền nâu. Cảnh phòng đổi sáng/chiều/tối theo giờ thật trên máy.

## Chạy thử

```bash
cd pet-duo
node server.js            # mở http://localhost:3000  (cần Node >= 18, không cần cài thư viện)
```

- Thử một mình: mở 2 cửa sổ trình duyệt (một cửa sổ thường + một cửa sổ ẩn danh), người 1 tạo bé, người 2 nhập mã phòng.
- Chơi với người khác: cần chạy server ở nơi cả hai truy cập được (cùng Wi-Fi: dùng `http://<IP máy>:3000`, hoặc đưa lên một host chạy Node như Render/Railway/Fly...). Không chạy được trên host tĩnh (GitHub Pages/Vercel tĩnh) vì cần server giữ trạng thái.
- `PORT=8080 node server.js` đổi cổng. `PET_SPEED=60 node server.js` cho thời gian chạy nhanh 60 lần (để thử). Mặc định là tốc độ thật.
- Dữ liệu lưu ở `data/rooms.json` (bị `.gitignore`).

## Bản chơi thử 1 file (không cần server)

```bash
python3 demo/build-demo.py chung-mot-be-demo.html   # dựng 1 file HTML chạy ngay trong trình duyệt
```
Server được giả lập trong trang (`demo/demo-shim.js`), bạn đồng hành là bot "Bạn Mochi", thời gian chạy nhanh ×30. Dùng để xem thử hoặc đưa lên host tĩnh. Luật trong shim phải khớp `server.js`.

## Mở đầu (phim + tiệm thú cưng)

Bấm **Đến tiệm thú cưng**: phim ngắn bạn đi dọc phố và bước vào tiệm → cô chủ tiệm chào, bạn chọn **Khu Chó** hoặc **Khu Mèo** → mỗi khu có **6 chiếc lồng, 6 giống khác nhau** (bấm "Xem lô thú khác" để tiệm đổi lô) → chọn bé, **đặt tên** (đổi dòng màu, phụ kiện) → **hướng dẫn chơi** → chọn vai và đón bé về nhà. Có nút **Bỏ qua** phần phim. Người được mời vào phòng sẽ xem hướng dẫn một lần. Muốn chọn nhanh trong cả 25 giống: link "Chọn nhanh" ở trang chủ.

## Luật chơi

| Vai | Chăm | Chỉ số (chỉ người giữ vai thấy số) |
|---|---|---|
| 🍖 Quản gia bụng | Cho ăn, bánh thưởng, uống nước, tắm, chải lông | No bụng · Nước uống · Sạch sẽ |
| 💗 Bạn đồng hành | Chơi, vuốt ve, đi dạo, ru ngủ / đánh thức | Vui vẻ · Năng lượng · Được yêu |

- Chỉ số **giảm theo đồng hồ thật, cả khi không ai online** (đói sau ~10 giờ, khát ~8 giờ, thức 14 giờ thì kiệt sức...). Bé ngủ thì giảm chậm và hồi năng lượng (~6 giờ).
- Hai vai **phụ thuộc nhau**: đi dạo làm bé khát và bẩn (người kia phải cho uống/tắm), bánh thưởng làm bé vui, tắm làm bé hơi giận, bé ngủ thì người lo bụng không cho ăn được...
- Bạn không thấy số của vai kia, chỉ thấy **bé biểu hiện ra sao** (bụng kêu, bốc mùi, rơi nước mắt, ngáp...) và nhắn tin / bấm "nhắc" để phối hợp.
- **Tính cách** hình thành theo cách hai bạn chăm: bỏ bê phần của ai thì bé lệch về hướng đó (Thiên thần, Quý tộc lạnh lùng, Cậu ấm đòi ăn, Nhóc hoang dã, Ủ dột...).
- **Gắn kết**: tăng khi cả hai cùng online và khi chăm phối hợp trong 10 phút.
- Chưa có người thứ 2 vào phòng thì chỉ số của vai còn trống đứng yên.

## Thú cưng

25 giống (10 mèo, 15 chó) và nhiều dòng màu mỗi giống: Mèo ta, Anh lông ngắn, Ba Tư, Xiêm, Maine Coon, Scottish Fold, Bengal, Ragdoll, Sphynx, Munchkin; Shiba, Corgi, Golden, Labrador, Husky, Pug, Poodle, Chihuahua, Dalmatian, Béc-giê Đức, Phú Quốc, Samoyed, Bulldog Pháp, Beagle, chó ta.
Tự pha màu lông / vằn / mắt, chọn hoa văn và phụ kiện. Toàn bộ vẽ bằng SVG trong `public/pets.js` (phụ kiện: vòng cổ, nơ, khăn, kính, mũ lưỡi trai, mũ chong chóng, mũ ngủ, vương miện, hoa, mũ Noel).

## Cấu trúc

- `server.js` — server Node thuần (HTTP + SSE), mô phỏng theo thời gian thật, lưu JSON.
- `public/pets.js` — dữ liệu giống loài + bộ vẽ SVG. `public/pet.css` — biểu cảm/hoạt ảnh.
- `public/index.html`, `style.css`, `app.js` — giao diện và logic phía client. `public/intro.js`, `intro.css` — phim mở đầu, tiệm thú cưng, hướng dẫn.
