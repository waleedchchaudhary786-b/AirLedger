"""Render og.jpg and the app icons from the built site itself, so they always match. Run `npm run build`, serve dist on port 4181, then run this. Needs playwright and Chrome."""
import pathlib
from playwright.sync_api import sync_playwright
P = pathlib.Path(__file__).resolve().parent.parent / 'public'
K = '<path d="M21 2 37 18 21 34 5 18Z" fill="#b8323a"/><path d="M21 2 27.6 8.6 21 15.2 14.4 8.6Z" fill="#fff6e4"/><path d="M21 2V34M5 18Q21 6.5 37 18" fill="none" stroke="#17352f" stroke-width="1.6"/><path d="M21 32.5 26.5 41H15.5Z" fill="#17352f"/>'
(P / 'favicon.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 42 42">{K}</svg>\n')
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--disable-gpu'])
    c = b.new_context(viewport={'width': 1200, 'height': 680}); c.add_init_script("sessionStorage.setItem('lal-smoke','1')")
    g = c.new_page(); g.goto('http://localhost:4181/'); g.wait_for_timeout(500)
    g.add_style_tag(content='''.nav,.kline,.kh-m,.to-top{display:none!important}.kh-sky{height:680px!important}.kh-say{top:150px!important}.kh-say h1{font-size:4rem!important}.kh-roof{bottom:-40px!important}
      #ogb{position:absolute;z-index:9;left:32px;top:38px;display:flex;align-items:center;gap:14px;font:2.5rem/1 'Young Serif';color:#17352f}#ogb i{font:2.5rem/1 Gulzar;translate:0 -6px}''')
    g.evaluate(f'''document.querySelector('.kh-sky').insertAdjacentHTML('beforeend','<div id="ogb"><svg width="62" height="62" viewBox="0 0 42 42">{K}</svg>Khula Aasman <i>کھلا آسمان</i></div>')''')
    g.wait_for_timeout(4500); g.screenshot(path=str(P / 'og.jpg'), type='jpeg', quality=88, clip={'x': 0, 'y': 0, 'width': 1200, 'height': 630})
    sky = g.evaluate("document.querySelector('.sky canvas').toDataURL('image/jpeg',.9)")
    for n, s in (('icon-192', 192), ('icon-512', 512), ('apple-touch-icon', 180)):
        q = b.new_page(viewport={'width': s, 'height': s})
        q.set_content(f'<style>*{{margin:0}}body{{height:100vh;display:grid;place-items:center;background:url({sky}) 60% 20%/420%}}</style><svg width="{s*.62}" height="{s*.62}" viewBox="0 0 42 42">{K}</svg>'); q.wait_for_timeout(200)
        q.screenshot(path=str(P / f'{n}.png'))
    b.close()
