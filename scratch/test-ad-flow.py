import subprocess,tempfile,time,json,urllib.request,pathlib,websocket,itertools
with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as d:
 p=subprocess.Popen([r'C:\Program Files\Google\Chrome\Application\chrome.exe','--headless','--remote-debugging-port=0','--user-data-dir='+d,'about:blank'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
 try:
  port=pathlib.Path(d)/'DevToolsActivePort'
  for _ in range(120):
   if port.exists():break
   time.sleep(.1)
  tabs=json.load(urllib.request.urlopen('http://127.0.0.1:'+port.read_text().splitlines()[0]+'/json/list'))
  ws=websocket.create_connection(tabs[0]['webSocketDebuggerUrl'],suppress_origin=True,timeout=20)
  ids=itertools.count(1)
  def call(m,args):
   i=next(ids);ws.send(json.dumps(dict(id=i,method=m,params=args)))
   while True:
    msg=json.loads(ws.recv())
    if msg.get('id')==i:return msg['result']
  def ev(s):
   r=call('Runtime.evaluate',dict(expression=s,returnByValue=True));assert 'exceptionDetails' not in r,r
   return r['result'].get('value')
  call('Page.enable',{})
  call('Page.addScriptToEvaluateOnNewDocument',dict(source="""window.y8Sdk={showAd(opts){window.ad=opts;return Promise.resolve()}};window.btn=id=>document.getElementById(id);window.tap=id=>btn(id).click();document.addEventListener('DOMContentLoaded',()=>{const ui=OrbitHeist.UI.createUIController;OrbitHeist.UI.createUIController=d=>{window.game=d.engine;return ui(d)}})"""))
  call('Page.navigate',dict(url=pathlib.Path('dist-y8/index.html').resolve().as_uri()))
  for _ in range(60):
   if ev("!!window.game"):break
   time.sleep(.1)
  ev("tap('btn-play');game.state.timeRemaining=0.001;game.state.runCrystals=3");time.sleep(.3)
  assert ev("game.state.phase")=='gameover'
  ev("tap('btn-revive');ad.beforeAd();ad.adViewed();tap('btn-retry')");time.sleep(.5)
  assert ev("game.state.phase==='gameover' && !game.state.reviveUsed")
  ev("ad.afterAd();ad.adBreakDone({breakStatus:'viewed'});ad.adViewed()");time.sleep(.5)
  assert ev("game.state.phase==='gameover' && btn('btn-revive').textContent==='CONTINUE FLIGHT'")
  ev("tap('btn-double-crystals');ad.beforeAd();ad.adDismissed();ad.afterAd();ad.adBreakDone({breakStatus:'dismissed'})")
  assert ev("btn('btn-double-crystals').textContent.includes('AGAIN')")
  ev("tap('btn-double-crystals');ad.adBreakDone({breakStatus:'noAdPreloaded'})")
  ev("tap('btn-double-crystals')");time.sleep(10.4)
  assert ev("btn('btn-double-crystals').textContent.includes('AGAIN') && game.state.phase==='gameover'")
  ev("tap('btn-double-crystals');ad.beforeAd();ad.adViewed();ad.afterAd();ad.adBreakDone({breakStatus:'viewed'})")
  assert ev("btn('btn-double-crystals').textContent.includes('DOUBLED')")
  ev("tap('btn-revive')")
  assert ev("game.state.phase==='playing' && game.state.reviveUsed")
  print('Delayed close, duplicates, skip, no-fill, silent blocker, double crystals and explicit resume passed.')
 finally:p.terminate();p.wait(5)
