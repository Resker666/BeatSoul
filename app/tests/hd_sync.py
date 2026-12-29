"""Observe first exposure of each full-size gesture relative to known WAV clicks."""
import json
import os
import sys
from statistics import median
from playwright.sync_api import sync_playwright
from browser import APP, OUT, RELEASE, import_character, pulse

site = os.getenv("BEATSOUL_URL")
url = site.rstrip('/') + '/' if site else RELEASE.as_uri()
character = sys.argv[1] if len(sys.argv) > 1 else 'chatgpt'
manifest = APP / 'public' / 'characters' / character / 'character.json'
pack = json.loads(manifest.read_text(encoding='utf-8'))
accents = {
    'nod': ['nod'], 'mix': ['m03', 'm05'], 'listen': ['e12'], 'scratch': ['s04'],
    'cheer': ['h06'], 'monitor': ['d11'], 'duet': ['b07'], 'peace': ['p09'],
    'idle': ['c02'], 'dream': ['c04'], 'left': ['l06'], 'sway': ['r04', 'a05'],
    'toss': ['t07'], 'wave': ['v07'], 'wings': ['w08'], 'bow': ['f07'],
}
targets = {key: poses for key, poses in accents.items() if key in pack['actions']}
assert targets.keys() == pack['actions'].keys()
expected = {pose for poses in targets.values() for pose in poses}
results = {}
with sync_playwright() as pw:
    browser = pw.chromium.launch(channel="chromium")
    p = browser.new_page(offline=not site,viewport={"width": 1366, "height": 820})
    p.goto(url + '#' + character)
    p.wait_for_selector("#play:enabled")
    if character != 'chatgpt' and not p.locator(f'[data-character="{character}"]').count():
        import_character(p, character)
    assert p.inner_text('#character-name') == pack['name']
    p.click("#mute")
    print("Chromium", browser.version, pack['name'], flush=True)
    for bpm in [90, 120, 150]:
        if len(targets) > 1:
            p.click(f'[data-select={next(iter(targets))}]')
        p.set_input_files("#file", pulse(bpm, duration=48))
        p.wait_for_function("document.querySelector('audio').currentTime>.1")
        hits = p.evaluate("""async accents => {
          const art=document.querySelector('#performer'), audio=document.querySelector('audio')
          const hits=[]
          const actions=Object.keys(accents)
          const pending=new Set(Object.values(accents).flat())
          let prev='',lastAction=''
          await new Promise((resolve,reject)=>{
            const timeout=setTimeout(()=>reject(Error('Stopped playback')),50500)
            function read(){
              const t=audio.currentTime, pose=art.dataset.pose
              const clip=art.dataset.clip
              if(t>2 && pose!==prev && accents[clip]?.includes(pose)) {
                hits.push([t,pose,parseFloat(document.querySelector('#tempo').textContent)])
                pending.delete(pose)
                if(clip!==lastAction){
                  const next=actions[actions.indexOf(clip)+1]
                  if(next)document.querySelector('[data-select='+next+']').click()
                  lastAction=clip
                }
              }
              prev=pose
              if(pending.size && t<46 && !audio.ended) requestAnimationFrame(read)
              else {clearTimeout(timeout);resolve()}
            }
            read()
          })
          return hits
        }""", targets)
        p.click('#play')
        period = 60 / bpm
        offsets = [1000*(t-.25-round((t-.25)/period)*period) for t, _, _ in hits]
        assert {key for _, key, _ in hits} == expected, (bpm, hits)
        rec = results[bpm] = {
            "count": len(offsets),
            "bpm": median(rate for _, _, rate in hits if rate),
            "medianAbsMs": round(median(map(abs, offsets)), 2),
            "maxAbsMs": round(max(map(abs, offsets)), 2),
        }
        print(bpm, rec, flush=True)
        assert abs(rec["bpm"]-bpm) <= 2 and rec["medianAbsMs"] < 35 and rec["maxAbsMs"] < 80, hits
    report = "hd-sync.json" if character == 'chatgpt' else f"hd-sync-{character}.json"
    (OUT / report).write_text(json.dumps(results, indent=2), encoding="utf-8")
    browser.close()
