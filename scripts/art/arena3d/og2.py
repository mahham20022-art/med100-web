import base64
from playwright.sync_api import sync_playwright
R='/home/claude/med100-web/'
b64=lambda p:base64.b64encode(open(p,'rb').read()).decode()
F=f"@font-face{{font-family:Arena;src:url(data:font/woff;base64,{b64(R+'fonts/BarlowCondensed-ExtraBoldItalic.woff')})}}*{{margin:0}}.t{{font:150px/.9 Arena;text-transform:uppercase;color:transparent;background:linear-gradient(180deg,#fff 18%,#ffe1a1 46%,#ff9a3a 54%,#ffd27a 88%);-webkit-background-clip:text;padding:0 .1em;filter:drop-shadow(0 6px 18px #000)}}"
with sync_playwright() as pw:
    b=pw.chromium.launch();p=b.new_page(viewport={'width':1200,'height':630})
    p.set_content(f"<style>{F}</style><body style='background:url(data:image/png;base64,{b64('/tmp/a3/og2.png')});width:1200px;height:630px;position:relative'><div style='position:absolute;inset:0;background:linear-gradient(transparent 55%,rgba(4,6,14,.85))'></div><div style='position:absolute;left:40px;bottom:66px' class=t>Mortal Rounds</div><div style='position:absolute;left:56px;bottom:26px;font:34px Arena;color:#fff;letter-spacing:.02em'>Medical quiz duels, live, against doctors worldwide · med100.thetract.org</div>")
    p.wait_for_timeout(400);p.screenshot(path=R+'media/mortal-rounds-og.jpg',type='jpeg',quality=88);b.close()
import cv2
s=cv2.imread('/tmp/ad/h_shot.jpg') if 0 else None
