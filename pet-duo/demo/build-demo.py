#!/usr/bin/env python3
"""Dựng bản chơi thử 1 file (không cần server): python3 demo/build-demo.py <file ra>"""
import re, sys, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
pub = root / 'public'
out = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else 'chung-mot-be-demo.html')
read = lambda p: p.read_text(encoding='utf8')
html = read(pub / 'index.html')
fonts = re.search(r'<link href="(https://fonts\.googleapis\.com[^"]+)" rel="stylesheet">', html).group(1)
body = html[html.index('<main id="app">'):html.index('<script src=')]
css = ''.join(read(pub / f) for f in ('pet.css', 'style.css', 'intro.css'))
css += '\n.demo-note{position:fixed;left:50%;bottom:calc(8px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:70;background:#4b2d29;color:#fff6e6;font:700 12px/1.2 "Baloo 2",system-ui,sans-serif;padding:6px 12px;border-radius:999px;box-shadow:0 3px 0 rgba(0,0,0,.25);pointer-events:none;white-space:nowrap;max-width:94vw;overflow:hidden;text-overflow:ellipsis}\n'
js = ''.join(f'<script>\n{read(p)}\n</script>\n' for p in (root / 'demo' / 'demo-shim.js', pub / 'pets.js', pub / 'app.js', pub / 'intro.js'))
out.write_text(f'<title>Chung Một Bé</title>\n<link rel="stylesheet" href="{fonts}">\n<style>\n{css}\n</style>\n{body}\n{js}', encoding='utf8')
print(out, round(out.stat().st_size / 1024), 'KB')
