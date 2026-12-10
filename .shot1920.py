import os,pathlib,sys
for c in (pathlib.Path('/workspace/pwlibs'), pathlib.Path.home()/'pwlibs'):
    if c.exists(): os.environ['LD_LIBRARY_PATH']=str(c)+':'+os.environ.get('LD_LIBRARY_PATH','')
sys.path.insert(0,str(pathlib.Path('scripts').resolve()))
import sandbox_browser as sb
from playwright.sync_api import sync_playwright
url='https://changgi.github.io/memorymark/'
with sync_playwright() as p:
    b=sb.launch(p, attempts=5, retry_wait=(0.5,1.0,2.0))
    ctx=b.new_context(viewport={'width':1920,'height':1080}, device_scale_factor=1)
    for q,name in [('', 'memorymark-ko-1920.png'),('?lang=en','memorymark-en-1920.png')]:
        pg=ctx.new_page(); pg.goto(url+q, wait_until='load')
        pg.wait_for_function("document.querySelector('#score').textContent.trim() !== '—'", timeout=30000)
        pg.wait_for_timeout(600)
        pg.screenshot(path='shots1920/'+name, full_page=True)
        print(name, pg.inner_text('#score'), pg.inner_text('#grade'))
        pg.close()
    b.close()
