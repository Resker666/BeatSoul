"""Exercise the local directory workflow with real Chromium filesystem handles, offline."""
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile

from playwright.sync_api import expect, sync_playwright
from browser import OUT, PACKS, RELEASE, pulse
from character_pack import short_pack


def choose(page, directory):
    # Headless Chromium cannot click the OS picker. Supply a real read grant via drag-and-drop.
    page.evaluate("""() => {
      window.addEventListener('dragover', e => e.preventDefault(), {once:true, capture:true})
      window.addEventListener('drop', e => {
        e.stopImmediatePropagation()
        e.preventDefault()
        window.directory = e.dataTransfer.items[0].getAsFileSystemHandle()
      }, {once:true, capture:true})
      window.showDirectoryPicker = options => {
        window.pickerMode = options.mode
        return window.directory
      }
    }""")
    session = page.context.new_cdp_session(page)
    data = dict(items=[], files=[str(directory.resolve())], dragOperationsMask=1)
    for event in ('dragEnter', 'dragOver', 'drop'):
        session.send('Input.dispatchDragEvent', dict(type=event, x=20, y=20, data=data))
    session.detach()
    page.click('#folder')
    page.click('#choose-folder')
    page.wait_for_selector('#folder:enabled')
    assert page.evaluate('pickerMode') == 'read'


def check(page, directory):
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.set_default_timeout(45000)
    page.goto(RELEASE.as_uri())
    page.wait_for_selector('#folder:enabled')
    page.evaluate("""() => {
      window.reads = []
      const read = File.prototype.arrayBuffer
      File.prototype.arrayBuffer = function() {
        if (this.name.endsWith('.beatsoul')) reads.push(this.name)
        return read.call(this)
      }
    }""")
    choose(page, PACKS)
    roles = page.locator('[data-character]')
    expect(roles).to_have_count(3)
    assert page.evaluate('reads') == []
    page.click('[data-character="pack:gemini"]')
    page.wait_for_selector('#folder:enabled')
    expect(page.locator('#character-name')).to_have_text('Gemini')
    assert page.evaluate('reads') == ['gemini.beatsoul']
    page.reload()
    page.wait_for_selector('#folder:enabled')
    expect(page.locator('#character-name')).to_have_text('Gemini')
    expect(roles).to_have_count(3)
    saved = page.evaluate("""() => new Promise((resolve, reject) => {
      const db = indexedDB.open('beatsoul-folders')
      db.onerror = () => reject(db.error)
      db.onsuccess = () => {
        const read = db.result.transaction('links').objectStore('links').get(location.pathname)
        read.onsuccess = () => resolve([Object.keys(read.result).sort(), read.result.handle.kind, read.result.selected])
        read.onerror = () => reject(read.error)
        db.result.close()
      }
    })""")
    assert saved == [['handle', 'selected'], 'directory', 'gemini'], saved
    # Simulate a browser asking again, without popping up a native permission dialog in CI.
    page.add_init_script("""{
      FileSystemDirectoryHandle.prototype.queryPermission = async () => 'prompt'
    }""")
    page.reload()
    page.wait_for_selector('#folder:enabled')
    expect(roles).to_have_count(1)
    page.click('#folder')
    expect(page.locator('#refresh-folder')).to_have_text('重新授权')
    page.click('#refresh-folder')
    page.wait_for_selector('#folder:enabled')
    expect(page.locator('#character-name')).to_have_text('Gemini')
    page.evaluate('delete FileSystemDirectoryHandle.prototype.queryPermission')
    print('OK: read-only folder, lazy selection, saved handle, reload, permission prompt', flush=True)

    with ZipFile(PACKS / 'gemini.beatsoul') as archive:
        mini = short_pack(archive)['buffer']
        broken = short_pack(archive, 'missing')['buffer']
    (directory / 'nested').mkdir()
    (directory / 'nested/ignore.beatsoul').write_bytes(mini)
    (directory / 'ignore.txt').write_bytes(b'')
    (directory / 'bad.beatsoul').write_bytes(b'bad')
    choose(page, directory)
    expect(roles).to_have_count(1)
    expect(page.locator('#folder-state')).to_contain_text('0 个角色，跳过 1')
    first = directory / 'a.BEATSOUL'
    copy = directory / 'b.beatsoul'
    first.write_bytes(mini)
    copy.write_bytes(broken)
    page.click('#refresh-folder')
    expect(roles).to_have_count(2)
    expect(page.locator('#folder-state')).to_contain_text('1 个角色，跳过 2')
    page.click('#mute')
    page.set_input_files('#file', pulse(duration=60))
    page.wait_for_function("document.querySelector('audio').currentTime > 0.5")
    audio = page.locator('audio')
    before = audio.evaluate('a=>a.currentTime')
    page.click('[data-character="pack:chatgpt"]')
    expect(page.locator('#character-name')).to_have_text('Mini')
    page.click('#folder')
    page.evaluate("() => { window.showDirectoryPicker = () => Promise.reject(new DOMException('', 'AbortError')) }")
    page.click('#choose-folder')
    expect(page.locator('#character-name')).to_have_text('Mini')
    first.unlink()
    page.click('#refresh-folder')
    page.wait_for_selector('#folder:enabled')
    expect(page.locator('#character-name')).to_have_text('ChatGPT')
    expect(roles).to_have_count(1)
    assert audio.evaluate('a=>!a.paused && a.currentTime') > before
    copy.write_bytes(mini)
    page.click('#refresh-folder')
    expect(roles).to_have_count(2)
    page.click('#folder')
    page.click('#forget-folder')
    expect(roles).to_have_count(1)
    assert copy.read_bytes() == mini
    page.reload()
    page.wait_for_selector('#folder:enabled')
    expect(roles).to_have_count(1)
    expect(page.locator('#folder')).not_to_have_attribute('data-linked', '')
    page.evaluate('delete window.showDirectoryPicker')
    page.click('#folder')
    page.click('#choose-folder')
    expect(page.locator('#folder-state')).to_contain_text('不支持目录授权')
    page.keyboard.press('Escape')
    expect(page.locator('#import-character')).to_be_enabled()
    assert not errors, errors
    print('OK: refresh, duplicate, corrupt pack, cancel, audio continuity, disconnect', flush=True)


if __name__ == '__main__':
    with TemporaryDirectory(dir=OUT) as temp, sync_playwright() as pw:
        browser = pw.chromium.launch(channel='chromium')
        check(browser.new_page(offline=True, reduced_motion='reduce'), Path(temp))
        browser.close()
