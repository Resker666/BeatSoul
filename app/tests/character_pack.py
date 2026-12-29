"""Check the split release, then import its packs with the network disabled."""
from base64 import b64decode
from io import BytesIO
import json
import re
from zipfile import ZipFile, ZIP_DEFLATED

from playwright.sync_api import expect, sync_playwright
from browser import APP, RELEASE, pulse

PACK = RELEASE.with_name('gemini.beatsoul')


def check_files():
    public = APP / 'public'
    dist = APP / 'dist'
    white = public / 'characters/chatgpt'
    manifest = json.loads((white / 'character.json').read_text(encoding='utf-8'))
    media = {manifest['background'], 'music/orbit.mp3', 'music/tidal.mp3'}
    media.update('characters/chatgpt/' + f['file'] for f in manifest['frames'].values())
    assert {p.relative_to(dist).as_posix() for folder in ('music', 'characters', 'stages')
            for p in (dist / folder).rglob('*') if p.is_file()} == media
    # Read one media block at a time, as emitted by portable.mjs.
    with RELEASE.open('rb') as page:
        for line in page:
            for path, data in re.findall(rb'<script id="packed:([^"]+)" type="application/octet-stream">([^<]*)</script>', line):
                name = path.decode()
                media.remove(name)
                assert b64decode(data, validate=True) == (public / name).read_bytes() == (dist / name).read_bytes()
    assert not media, media
    for role in ('gemini', 'deepseek'):
        root = public / 'characters' / role
        expected = json.loads((root / 'character.json').read_text(encoding='utf-8'))
        expected.update(id=role, formatVersion=1, version=expected.get('version', '1.0.0'))
        with ZipFile(RELEASE.with_name(role + '.beatsoul')) as archive:
            assert json.loads(archive.read('character.json')) == expected
            assert len(archive.namelist()) == len(expected['frames']) + 2
            stage = expected['background']
            assert archive.read(stage) == (public / stage).read_bytes()
            for frame in expected['frames'].values():
                assert archive.read(frame['file']) == (root / frame['file']).read_bytes()
    print('OK: white-only HTML and dist, both standalone packs match source media', flush=True)


def short_pack(archive, variant='valid'):
    manifest = json.loads(archive.read('character.json'))
    # A different pack may share the built-in ID without replacing the built-in.
    manifest.update(id='chatgpt', name='Mini')
    manifest['actions'] = {'idle': manifest['actions']['idle']}
    manifest['frames'] = {k: manifest['frames'][k] for k in ('base', 'n01', 'n05', 'c01', 'c02')}
    buffer = BytesIO()
    with ZipFile(buffer, 'w') as result:
        result.writestr('character.json', json.dumps(manifest),
                        compress_type=ZIP_DEFLATED if variant == 'deflate' else 0)
        stage = manifest['background']
        if variant != 'missing':
            result.writestr(stage, archive.read(stage))
        for frame in manifest['frames'].values():
            path = frame['file']
            data = archive.read(path)
            if variant == 'decode' and path == 'frames/base.webp':
                # Valid archive and dimensions, corrupt image payload.
                offset = data.index(b'VP8 ') + 11
                data = data[:offset] + b'bad' + data[offset + 3:]
            result.writestr(path, data)
        if variant == 'path':
            result.writestr('../extra.js', b'')
    data = buffer.getvalue()
    if variant == 'crc':
        data = data[:80] + bytes([data[80] ^ 1]) + data[81:]
    return dict(name='mini.beatsoul', mimeType='application/zip', buffer=data)


def check(page):
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('request', lambda r: errors.append(r.url[:100])
            if r.url.startswith(('http:', 'https:', 'file:')) and r.url != RELEASE.as_uri() else None)
    page.goto(RELEASE.as_uri())
    page.wait_for_selector('#play:enabled')
    expect(page.locator('[data-character]')).to_have_count(1)
    expect(page.locator('[data-character=chatgpt]')).to_have_attribute('aria-pressed', 'true')
    page.click('#mute')
    page.set_input_files('#file', pulse(duration=60))
    page.wait_for_function("document.querySelector('audio').currentTime > 1")
    audio = page.locator('audio')
    before = audio.evaluate('a=>a.currentTime')
    imported = page.locator('[data-character="pack:gemini"]')
    with page.expect_file_chooser() as chooser:
        page.click('#import-character')
    chooser.value.set_files(str(PACK))
    expect(imported).to_have_attribute('aria-pressed', 'true', timeout=45000)
    expect(page.locator('#title')).to_have_text('120 BPM.wav')
    assert audio.evaluate('a=>!a.paused && a.currentTime') > before
    expect(page.locator('[data-select]')).to_have_count(17)
    expect(page.locator('[data-select=wings]')).to_have_text('猫爪欢呼')
    page.click('#rehearse')
    original = page.locator('#strip canvas').first.evaluate('c=>c.toDataURL()')
    page.click('[data-select=wings]')
    page.locator('#strip button').nth(13).click()
    expect(page.locator('#performer')).to_have_attribute('data-pose', 'w08')
    page.set_input_files('#pack-file', str(PACK))
    expect(page.locator('#notice')).to_contain_text('已导入')
    expect(imported).to_have_count(1)

    with ZipFile(PACK) as archive:
        for variant in ['crc', 'path', 'deflate', 'missing', 'decode']:
            page.set_input_files('#pack-file', short_pack(archive, variant))
            expect(page.locator('#import-character')).to_be_enabled()
            expect(page.locator('#notice')).to_contain_text('导入失败')
            expect(page.locator('#performer')).to_have_attribute('data-pose', 'w08')
            expect(page.locator('[data-character]')).to_have_count(2)

        # Drop a partial pack through the same handler that accepts local songs.
        page.evaluate("""() => {
          const input = document.createElement('input')
          input.type = 'file'
          input.id = 'drop-test'
          input.hidden = true
          document.body.append(input)
        }""")
        page.set_input_files('#drop-test', short_pack(archive))
        page.eval_on_selector('#drop-test', """input => {
          const dataTransfer = new DataTransfer()
          dataTransfer.items.add(input.files[0])
          document.dispatchEvent(new DragEvent('drop', {dataTransfer}))
        }""")
    expect(page.locator('#character-name')).to_have_text('Mini', timeout=15000)
    expect(page.locator('aside')).to_be_hidden()
    expect(page.locator('#strip button')).to_have_count(13)
    expect(audio).to_have_js_property('paused', True)
    page.click('[data-character=chatgpt]')
    expect(page.locator('[data-character=chatgpt]')).to_have_attribute('aria-pressed', 'true', timeout=45000)
    assert page.locator('#strip canvas').first.evaluate('c=>c.toDataURL()') != original
    imported.click()
    expect(imported).to_have_attribute('aria-pressed', 'true', timeout=45000)
    assert page.locator('#strip canvas').first.evaluate('c=>c.toDataURL()') == original
    page.reload()
    page.wait_for_selector('#play:enabled')
    expect(page.locator('[data-character]')).to_have_count(1)
    expect(page.locator('[data-character=chatgpt]')).to_have_attribute('aria-pressed', 'true')
    assert not errors, errors
    print('OK: Gemini, audio continuity, duplicates, invalid packs, drop, partial set, switch, reload')


if __name__ == '__main__':
    check_files()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel='chromium')
        check(browser.new_page(offline=True, reduced_motion='reduce'))
        browser.close()
