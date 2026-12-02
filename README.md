# Go Hat or Go Home

Game ném mũ Noel 3D. Xmas game by THE NULL.

**Chơi ngay:** https://gohatorgohome-null-xmas.vercel.app

(Link dự phòng: https://tracuerboo-lgtm.github.io/go-hat/)

Đặt tên + mã PIN 4 số để lưu kỷ lục, mũ, map và hòm vé. Nhập lại đúng tên + PIN ở máy khác là chơi tiếp.

## Cấu trúc

| Đường dẫn | Nội dung |
|---|---|
| `index.html` | Bản game công khai đang chạy (được dựng từ `src/`, đừng sửa tay) |
| `og.jpg`, `icon-*.png`, `favicon.png`, `manifest.webmanifest` | Ảnh xem trước khi gửi link, icon màn hình chính |
| `src/game.html` | Mã nguồn game gốc (bản chạy trên claude.ai) |
| `src/public-src/build.py` | Dựng bản công khai: thêm đăng nhập tên + PIN, nối Firebase |
| `src/public-src/firebase-shim.js` | Lớp nối Firebase (Firestore + đăng nhập ẩn danh) |
| `src/public-src/firestore.rules` | Luật bảo mật Firestore (dán vào Firebase console → Firestore → Rules) |
| `src/public-src/firebase-config.json` | Config Firebase của project `go-hat-or-go-home` (công khai, không phải mật khẩu) |
| `src/public-src/thumbnail.html` | File thiết kế thumbnail |
| `src/backup/` | Các bản sao lưu game qua từng phiên bản |
| `src/design/` | Ảnh thiết kế (thumbnail, vé, phương án giao diện) |

## Cập nhật game

```bash
# Tự động: sửa src/game.html (kể cả sửa trực tiếp trên GitHub) là GitHub Actions tự dựng lại index.html,
# rồi Vercel và GitHub Pages tự cập nhật. Muốn dựng tay trên máy:
python3 src/public-src/build.py index.html
git add -A && git commit -m "Cập nhật game" && git push
```

GitHub Pages tự cập nhật link sau 1–2 phút.

## Dữ liệu người chơi

Firebase console → Firestore → Data:
- `scores`: bảng xếp hạng
- `ticketNo`: số vé 01–20 đã phát và người giữ
- `tickets`: hòm vé của từng người chơi

## PIXEL FORCE (`null-shooter-m.html`) — phát triển bởi THE NULL

Game dọc cho điện thoại, một file duy nhất. Bảng xếp hạng online dùng Firestore của project `go-hat-or-go-home`:
- Cần dán lại `src/public-src/firestore.rules` vào Firebase console → Firestore → Rules (đã thêm `nullScores` và `nullDaily`). Chưa dán thì game tự chuyển sang bảng lưu trên máy.
- `nullScores/{uid}`: điểm cao nhất của từng máy. `nullDaily/{ngày}/scores/{uid}`: bảng thử thách ngày.
- Thêm `#nolb` vào đường dẫn để tắt hẳn online khi thử.
