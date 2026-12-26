import subprocess,sys,time
from playwright.sync_api import sync_playwright
s=subprocess.Popen(['node','test/mappa.mjs']);time.sleep(2)
try:
  with sync_playwright() as p:
    b=p.chromium.launch(**({'executable_path':sys.argv[1]} if len(sys.argv)>1 else {}));pg=b.new_page(viewport={'width':1100,'height':800});pg.on('pageerror',lambda e:print('HIBA',e))
    m=lambda t:print(t,pg.locator('#mappak button').all_inner_texts(),'képek:',pg.locator('#kepek .db').count(),pg.inner_text('#keret'))
    pg.goto('http://127.0.0.1:8792/');pg.fill('#kod','elefant-proba');pg.click('#bef button');pg.wait_for_selector('#s1:not([hidden])');pg.wait_for_timeout(600);m('kezdet')
    pg.click('#arch');pg.fill('#archn','1. film – London');pg.click('#archf .fo');pg.wait_for_timeout(600);m('archiválva')
    pg.wait_for_timeout(500);pg.click('#kgo');pg.wait_for_timeout(1200);m('új képek');pg.screenshot(path='/tmp/m.png')
    pg.locator('#mappak button').nth(1).click();pg.wait_for_timeout(300);m('régi mappa');pg.click('#arch');pg.fill('#archn','London');pg.click('#archf .fo');pg.wait_for_timeout(500);m('átnevezve')
    pg.reload();pg.wait_for_timeout(1000);m('újratöltve');b.close()
finally:s.kill()
