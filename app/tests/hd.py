"""Exercise HD playback, frame geometry and desktop/mobile controls offline and via Vite."""
import os
from playwright.sync_api import sync_playwright, expect
from browser import APP, RELEASE, import_character

site = os.getenv('BEATSOUL_URL', 'http://127.0.0.1:4173').rstrip('/') + '/'
local = RELEASE.as_uri()

def measure(page, names):
    return page.evaluate("""names=>{
      const c=document.querySelector('#performer'),w=c.width,h=c.height
      const ctx=c.getContext('2d')
      const seen=new Map(), previews=new Map(), widths=[], floors=[], counts=[]
      function checkPixels(cache,pose,data){
        const u32=new Uint32Array(data.buffer)
        let hash=0
        for (let i=0;i<u32.length;i++) hash=(Math.imul(hash,31)+u32[i])|0
        if(cache.has(pose)&&cache.get(pose)!==hash)throw Error('Changed on return: '+pose)
        cache.set(pose,hash)
      }
      function checkPose(thumb){
        const pose=c.dataset.pose
        const data=ctx.getImageData(0,0,w,h).data
        checkPixels(seen,pose,data)
        checkPixels(previews,pose,thumb.getContext('2d').getImageData(0,0,thumb.width,thumb.height).data)
        if(data[3]||data[(w*h-1)*4+3])throw Error('Lost transparency')
        function width(y) {
          let count=0
          for(let x=0;x<w;x++) count+=data[4*(y*w+x)+3]>192?1:0
          return count
        }
        for(let y=h-1;y>.9*h;y--) if(width(y)>.65*w) {
          floors.push(y)
          widths.push(Math.max(...Array.from({length:Math.round(.018*w)},(_,i)=>width(y-i))))
          break
        }
      }
      for(const name of names){
        document.querySelector('[data-select='+name+']')?.click()
        const buttons=document.querySelectorAll('#strip button')
        counts.push(buttons.length)
        const poses=[]
        for(const [i,b] of buttons.entries()){
          b.click()
          const thumb=b.querySelector('canvas')
          if(c.dataset.clip!==name || +c.dataset.frame!==i || c.dataset.pose!==thumb.dataset.pose ||
             b.getAttribute('aria-current')!=='true')throw Error('Out of sync: '+name+' '+i)
          checkPose(thumb)
          poses.push(c.dataset.pose)
        }
        if(poses[0]!=='base'||poses.at(-1)!=='base')throw Error('Bad handoff: '+name)
        if(['nod','listen','mix','monitor','left','scratch','peace','wings','bow'].includes(name)&&!poses.every((v,i)=>v===poses[poses.length-1-i]))
          throw Error('Mismatched return: '+name)
      }
      if(new Set(previews.values()).size!==seen.size)throw Error('Different poses share a thumbnail')
      const range=ns=>Math.max(...ns)-Math.min(...ns)
      return {counts,unique:new Set(seen.values()).size,n:floors.length,width:range(widths),
              floor:range(floors),ratio:w/c.clientWidth/window.devicePixelRatio}
    }""", names)

def check(page, offline):
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    if offline:
        page.on("request", lambda r: errors.append(r.url[:120])
                if r.url != local and r.url.startswith(('file:', 'http')) else None)
    page.goto(local if offline else site)
    assert page.locator('#performer').count() == 1, 'Expected the frame player at the main entry'
    page.wait_for_selector("#play:enabled")
    expect(page.locator('#music')).to_have_attribute('aria-pressed','true')
    art = page.locator('#performer')
    expect(art).to_have_attribute('data-pose','base')
    expect(page.locator('#strip button')).to_have_count(0)
    expect(page.locator('#tempo')).to_have_text('待播放')
    page.click('#mute')
    page.click('#rehearse')
    page.wait_for_timeout(180)
    moves = ['idle','listen','monitor','dream','left','scratch','duet','mix','nod',
             'sway','toss','cheer','peace','wave','wings','bow']
    metrics=measure(page, moves)
    print(('offline' if offline else 'web'),metrics,flush=True)
    assert metrics["counts"] == [13,27,25,13,15,15,17,25,15,23,23,27,23,27,27,19], metrics
    assert metrics["unique"] == 127 and metrics["n"] == sum(metrics["counts"]), metrics
    assert metrics["width"]<=4 and metrics["floor"]<=3 and abs(metrics['ratio']-1)<.02, metrics
    # The same pose IDs must render different artwork for each character.
    page.click('[data-select=nod]')
    thumb = page.locator('#strip canvas').first
    original = thumb.evaluate('c=>c.toDataURL()')
    previews = {original}
    for name, label in [('Gemini', '猫爪欢呼'), ('DeepSeek', '鲸跃欢呼')]:
        builtin = page.locator(f'[data-character="{name.lower()}"]')
        if not offline and builtin.count():
            builtin.click()
        else:
            import_character(page, name.lower())
        expect(page.locator('#character-name')).to_have_text(name, timeout=30000)
        expect(page.locator('aside')).to_be_visible()
        expect(art).to_have_attribute('data-clip','idle')
        expect(page.locator('#strip button')).to_have_count(13)
        assert page.locator('aside button').evaluate_all('bs=>bs.map(b=>b.dataset.select)') == ['auto', *moves]
        expect(page.locator('[data-select=wings]')).to_have_text(label)
        base = thumb.evaluate('c=>c.toDataURL()')
        assert base not in previews
        previews.add(base)
        result = measure(page, moves)
        print(name, result, flush=True)
        assert result['unique'] == 127 and result['n'] == 334, result
        assert result['counts'] == metrics['counts'], result
        assert result['floor']<=3 and result['width']<=4, result
        page.keyboard.press('ArrowRight')
        expect(art).to_have_attribute('data-frame','0')
    page.keyboard.press('ArrowLeft')
    expect(art).to_have_attribute('data-frame','18')
    page.click('[data-select=auto]')
    page.keyboard.press('ArrowLeft')
    expect(art).to_have_attribute('data-clip','bow')
    expect(art).to_have_attribute('data-frame','18')
    page.keyboard.press('ArrowRight')
    expect(art).to_have_attribute('data-clip','idle')
    for clip, index, key in [('left', 7, 'l06'), ('scratch', 7, 's04'), ('duet', 8, 'b07'),
                             ('mix', 7, 'm03'), ('mix', 12, 'm05'), ('monitor', 12, 'd11'),
                             ('listen', 13, 'e12'), ('sway', 6, 'r04'),
                             ('sway', 17, 'a05'), ('toss', 13, 't07'), ('peace', 11, 'p09'),
                             ('wave', 9, 'v07'), ('wave', 16, 'v07'), ('dream', 8, 'c04'),
                             ('cheer', 13, 'h06'), ('wings', 13, 'w08'), ('bow', 9, 'f07')]:
        page.click(f'[data-select={clip}]')
        page.locator('#strip button').nth(index).click()
        expect(art).to_have_attribute('data-pose', key)
    page.set_viewport_size({'width':375,'height':667})
    page.wait_for_timeout(160)
    assert art.bounding_box()['width'] >= 340, 'Keep the mobile stage legible above the action grid'
    page.set_viewport_size({'width':1440,'height':900})
    page.click('[data-character=chatgpt]')
    expect(page.locator('#character-name')).to_have_text('ChatGPT', timeout=45000)
    expect(page.locator('[data-select=wings]')).to_have_text('展翼欢呼')
    expect(page.locator('#strip button')).to_have_count(13)
    assert thumb.evaluate('c=>c.toDataURL()') == original
    page.click('[data-select=auto]')
    page.keyboard.press('ArrowLeft')
    expect(art).to_have_attribute('data-clip','bow')
    expect(art).to_have_attribute('data-frame','18')
    page.keyboard.press('ArrowRight')
    expect(art).to_have_attribute('data-clip','idle')
    expect(art).to_have_attribute('data-frame','0')
    page.click('[data-speed="150"]')
    page.click('#play')
    page.wait_for_function("document.querySelector('#performer').dataset.pose==='c02'")
    page.click('#play')
    page.click('[data-select=peace]')
    page.locator('#strip button').nth(11).click()
    expect(art).to_have_attribute('data-pose','p09')
    page.click('[data-select=duet]')
    page.locator('#strip button').nth(8).click()
    expect(art).to_have_attribute('data-pose','b07')
    page.click('[data-select=monitor]')
    page.locator('#strip button').nth(12).click()
    for w,h in [(320,568),(375,667),(390,844),(768,1024),(568,320),(667,375),(844,390),(1024,768),(1280,720),(1440,810),(800,600),(1194,834),(1536,864),(1920,1080),(1440,900)]:
        page.set_viewport_size({'width':w,'height':h})
        page.wait_for_timeout(160)
        expect(art).to_have_attribute('data-pose','d11')
        assert page.eval_on_selector('#character-list', 'list=>list.scrollWidth <= list.clientWidth + 1'), (w,h)
        assert page.evaluate("""()=>Array.from(document.querySelectorAll(
          '#performer,#play,#strip button,aside button,nav button,#characters button'
        )).every(e=>{
          const r=e.getBoundingClientRect()
          return r.left>=-1 && r.top>=-1 && r.width>0 && r.height>0 &&
            r.bottom<=innerHeight+1 && r.right<=innerWidth+1
        })"""), (w,h)
        assert page.evaluate("""()=>{
          const controls=[...document.querySelectorAll('aside button')]
          const deck=document.querySelector('#performer').getBoundingClientRect()
          return controls.length===17 && controls.every(b=>{
            const r=b.getBoundingClientRect()
            return b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)) &&
              (r.y>=deck.bottom-1 || r.left>=deck.right-deck.width*.06)
          })
        }"""), ('covered action or illustration',w,h)
    page.click('[data-select=auto]')
    page.click('#music')
    page.wait_for_function("document.querySelector('audio').currentTime>.4")
    page.eval_on_selector('audio','a=>a.currentTime=31')
    page.wait_for_function("document.querySelector('#tempo').textContent.includes('BPM')")
    detected = page.evaluate("""async()=>{
        const seen=new Set(), deadline=performance.now()+24000, a=document.querySelector('audio')
        await new Promise(resolve=>{
          const read=()=>{
            const key=document.querySelector('#performer').dataset.clip
            if(key!=='idle')seen.add(key)
            if(a.currentTime>53 || seen.size===13 || performance.now()>deadline)resolve()
            else requestAnimationFrame(read)
          }
          read()
        })
        return [...seen]
    }""")
    print('Tidal Bloom',detected,flush=True)
    assert len(detected)>=8 and 'sway' in detected and 'bow' not in detected,detected
    page.click('#play')
    expect(page.locator('audio')).to_have_js_property('paused', True)
    assert page.evaluate("""async()=>{
      const c=document.querySelector('#performer'),before=c.toDataURL()
      await new Promise(r=>setTimeout(r,350))
      return before===c.toDataURL()
    }""")
    # Seek into the last few seconds, then seek back mid-bow. Both should finish cleanly.
    page.eval_on_selector('audio','a=>a.currentTime=a.duration-2.6')
    page.click('#play')
    page.wait_for_function("document.querySelector('#performer').dataset.pose==='f07'", timeout=3000)
    page.eval_on_selector('audio','a=>a.currentTime=a.duration-5')
    page.wait_for_function("document.querySelector('audio').duration-document.querySelector('audio').currentTime>3 && document.querySelector('#performer').dataset.pose!=='f07'")
    page.wait_for_function("document.querySelector('#performer').dataset.pose==='f07'", timeout=6500)
    expect(page.locator('#title')).to_have_text('Velvet Orbit')
    page.click('#play')
    page.click('#prev')
    page.click('#next')
    expect(page.locator('#title')).to_have_text('Velvet Orbit')
    expect(art).to_have_attribute('data-pose','base')
    page.set_input_files('#file',str(APP / 'public/music/orbit.mp3'))
    expect(page.locator('#title')).to_have_text('orbit.mp3')
    page.wait_for_function("document.querySelector('audio').currentTime>.3")
    page.click('#rehearse')
    expect(page.locator('audio')).to_have_js_property('paused', True)
    expect(page.locator("#strip button")).to_have_count(13)
    expect(page.locator("#strip button").first).to_have_attribute("aria-current", "true")
    assert not errors,errors
    print('OK: handoff, seek, music, pause, local file, mobile',flush=True)

with sync_playwright() as pw:
    browser=pw.chromium.launch(channel="chromium")
    for offline in ((False,True) if os.getenv('BEATSOUL_URL') else (True,)):
        p=browser.new_page(offline=offline,reduced_motion="reduce",
                           viewport={"width":1440,"height":900},device_scale_factor=2 if offline else 1)
        p.set_default_timeout(45000)
        check(p,offline)
        p.close()
    browser.close()
