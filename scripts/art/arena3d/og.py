import subprocess,json,base64
from playwright.sync_api import sync_playwright
subprocess.run(['python3','/tmp/a3/shot.py','/tmp/a3/og.png','1200','630','2',json.dumps(dict(stage=4,op='omega',pre=dict(scene='idle'),show=dict(scene='trade',a='side'),at=[.47,.52,.58]))],check=True)
import cv2;i=cv2.imread('/tmp/a3/og.png')
for k in range(3): cv2.imwrite(f'/tmp/a3/og{k}.png',i[:,k*1200:(k+1)*1200])
