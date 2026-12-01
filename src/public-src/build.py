#!/usr/bin/env python3
"""Build the public (Firebase) version of the game from game.html.
Run again after any change to game.html:
    python3 src/public-src/build.py            -> src/public/index.html
    python3 src/public-src/build.py index.html -> any other output path (the repo root is the live site)"""
import json, pathlib, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
src = (ROOT / 'game.html').read_text()
shim = (ROOT / 'public-src' / 'firebase-shim.js').read_text()
cfg_file = ROOT / 'public-src' / 'firebase-config.json'
cfg = json.loads(cfg_file.read_text()) if cfg_file.exists() else {'apiKey': 'PASTE_API_KEY', 'projectId': 'demo-gohat'}

def rep(old, new, count=1):
    global src
    if old not in src:
        sys.exit('build: pattern not found: ' + old[:70])
    src = src.replace(old, new, count)

# a real page skeleton (the artifact host adds one on claude.ai)
rep('<meta charset="utf-8">\n', '<!doctype html>\n<html lang="vi">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n')
rep('<meta name="claude:viewport-fit-sides" content="cover">\n', '')
# link previews (Messenger, Zalo, Facebook) and the home-screen icon
SITE = 'https://gohatorgohome-null-xmas.vercel.app/'
rep('<title>Go Hat or Go Home</title>\n', '''<title>Go Hat or Go Home</title>
<meta name="description" content="Ném mũ Noel lên logo, cứu ông già Noel, nhận vé thưởng. Xmas game by THE NULL.">
<meta property="og:type" content="website">
<meta property="og:title" content="Go Hat or Go Home">
<meta property="og:description" content="Ném mũ Noel lên logo, cứu ông già Noel, nhận vé thưởng. Xmas game by THE NULL.">
<meta property="og:url" content="''' + SITE + '''">
<meta property="og:image" content="''' + SITE + '''og.jpg">
<meta property="og:image:width" content="1024">
<meta property="og:image:height" content="1024">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="''' + SITE + '''og.jpg">
<meta name="theme-color" content="#0b1030">
<link rel="icon" type="image/png" href="favicon.png">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<link rel="manifest" href="manifest.webmanifest">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Go Hat">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
''')
rep('<style>\n', '<style>\nhtml, body { margin: 0; height: 100%; background: #04050a; }\n', 1)

# name + PIN on the first screen
rep('<label for="nick">Tên của bạn trên bảng xếp hạng</label>', '<label for="nick">Tên + mã PIN 4 số (dùng lại để chơi tiếp trên máy khác)</label>')
rep('aria-describedby="nickErr">', 'aria-describedby="nickErr">\n      <input id="pin" name="pin" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off" placeholder="PIN 4 số" aria-label="Mã PIN 4 số" aria-describedby="nickErr">')
rep('.namebox input:focus {', '.namebox #pin { flex: 0 0 116px; letter-spacing: .3em; }\n.namebox #pin::placeholder { letter-spacing: 0; }\n.namebox input:focus {')
rep("""  $('nickErr').textContent = ''; $('nick').removeAttribute('aria-invalid'); $('nick').value = n;
  playerName = n;""", """  $('nickErr').textContent = ''; $('nick').removeAttribute('aria-invalid'); $('nick').value = n;
  if (window.__fbLogin) {
    const btn = $('btnNext'); btn.disabled = true; $('nickErr').textContent = 'Đang kiểm tra…';
    const r = await window.__fbLogin(n, $('pin').value.trim()); btn.disabled = false;
    if (!r.ok) {
      $('nickErr').textContent = r.why === 'pin' ? 'Đặt mã PIN 4 số. Lần sau nhập đúng tên + PIN này để chơi tiếp trên máy khác.'
        : r.why === 'badpin' ? 'Tên này đã có người dùng. Nhập đúng mã PIN của tên này, hoặc chọn tên khác.'
        : 'Chưa kết nối được máy chủ. Kiểm tra mạng rồi thử lại.';
      $('pin').value = ''; $('pin').focus(); return;
    }
    $('nickErr').textContent = '';
  }
  playerName = n;""")
rep("$('nameForm').addEventListener('submit', e => {", "$('nameForm').addEventListener('submit', async e => {")
rep("$('nick').value = store.get('nem-mu-name') || '';", """$('nick').value = store.get('nem-mu-name') || '';
if (!window.__fbLogin) $('pin').hidden = true;
else {   // this device already proved the PIN for the saved name: no PIN needed
  const known = async () => { const n = $('nick').value.trim(); const ok = n && await window.__fbKnownDevice(n); if (n === $('nick').value.trim()) $('pin').placeholder = ok ? 'Đã nhớ máy' : 'PIN 4 số'; };
  known(); let kt = 0; $('nick').addEventListener('input', () => { clearTimeout(kt); kt = setTimeout(known, 400); });
}""")

# subscribe to the board before the player has signed in, then attach the player's own rows
rep("  uid = u ? await u.id() : null; db = d;\n", "  db = d;\n")
rep("  if (uid) db.doc('scores/' + uid).onSnapshot(s => {", "  uid = u ? await u.id() : null; renderBoards();\n  if (uid) db.doc('scores/' + uid).onSnapshot(s => {")

# wording that pointed at claude.ai
rep("'Bảng xếp hạng chỉ hiện khi mở game trên claude.ai và đã đăng nhập.'", "'Chưa kết nối được máy chủ bảng xếp hạng.'")
rep("'Mở game trên claude.ai và đăng nhập để nhận vé.'", "'Vào game bằng tên + mã PIN để nhận vé.'")
rep("'Mở game trên claude.ai và đăng nhập để thấy ai đang chơi.'", "'Chưa kết nối được máy chủ.'")
rep("'Điểm chỉ lưu trên máy này. Mở game trên claude.ai và đăng nhập để lên bảng xếp hạng.'", "'Điểm chỉ lưu trên máy này (chưa kết nối máy chủ).'")
rep("""e?.code === 'invalid_argument'
      ? 'Bạn đang chỉ có quyền xem nên điểm không được lưu. Nhờ chủ game cấp quyền Contributor.'""", """e?.code === 'permission-denied'
      ? 'Máy này chưa được xác nhận cho tên này. Vào lại bằng tên + mã PIN.'""")
rep("const GAME_URL = 'https://claude.ai/artifact/EK6jHA1Y6CrBUhpwHX78td';", "const GAME_URL = location.origin + location.pathname;")

# Firebase: config + the backend shim, loaded before the game module
rep('<script type="importmap">', '<script>window.FIREBASE_CONFIG = ' + json.dumps(cfg) + ';</script>\n<script type="module">\n' + shim + '\n</script>\n<script type="importmap">')
src = src.rstrip() + '\n</body>\n</html>\n' if '</html>' not in src else src

out = pathlib.Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else ROOT / 'public' / 'index.html'
out.parent.mkdir(exist_ok=True)
out.write_text(src)

print('built', out, len(src), 'bytes', '(config: %s)' % cfg.get('projectId'))
