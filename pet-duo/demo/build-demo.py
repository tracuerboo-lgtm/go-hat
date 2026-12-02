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
js = ''.join(f'<script>\n{read(p)}\n</script>\n' for p in (root / 'demo' / 'demo-shim.js', pub / 'pets.js', pub / 'app.js', pub / 'intro.js'))
out.write_text(f'<title>Chung Một Bé</title>\n<link rel="stylesheet" href="{fonts}">\n<style>\n{css}\n</style>\n{body}\n{js}', encoding='utf8')
print(out, round(out.stat().st_size / 1024), 'KB')
