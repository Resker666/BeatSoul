"""Smoke test the single-file release in a browser with network access disabled."""
from playwright.sync_api import expect, sync_playwright
from browser import APP, RELEASE, import_character, pulse


def check_portraits(page):
    assert page.locator('.portrait img').evaluate_all("""async images => {
        await Promise.all(images.map(img => img.decode()))
        const c = document.createElement('canvas')
        c.width = c.height = 32
        const ctx = c.getContext('2d', { willReadFrequently: true })
        return images.length === 16 && new Set(images.map(img => img.src)).size === 16 &&
            images.every(img => {
                ctx.clearRect(0, 0, 32, 32)
                ctx.drawImage(img, 0, 0, 32, 32)
                return ctx.getImageData(0, 0, 32, 32).data.some((v, i) => i % 4 === 3 && v > 192)
            })
    }"""), 'Missing, blank or repeated action portrait'


def check_release(browser):
    assert RELEASE.is_file(), f"Missing release at {RELEASE}"
    assert not (APP / 'release' / 'BeatSoul.html').exists(), 'Duplicate release within app/'
    url = RELEASE.as_uri()
    page = browser.new_page(offline=True, viewport={'width': 1366, 'height': 768})
    page.set_default_timeout(45000)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.on('request', lambda request: errors.append(request.url[:120])
            if request.url.startswith(('http:', 'https:', 'file:')) and request.url != url else None)
    page.goto(url)
    assert page.locator('#performer').count() == 1, 'Expected the frame player in release/BeatSoul.html'
    page.wait_for_selector('#play:enabled')
    expect(page.locator('[data-character]')).to_have_count(1)
    expect(page.locator('#character-name')).to_have_text('ChatGPT')
    expect(page.locator('#music')).to_have_attribute('aria-pressed', 'true')
    expect(page.locator('#performer')).to_have_attribute('data-pose', 'base')
    expect(page.locator('[data-select]')).to_have_count(17)
    assert page.evaluate("""async () => {
        const bg = new Image()
        bg.src = document.querySelector('#backdrop').style.backgroundImage.slice(5, -2)
        await bg.decode()
        return bg.naturalWidth >= 1280
    }""")
    page.click('#mute')
    page.click('#play')
    page.wait_for_function("document.querySelector('audio').currentTime > .6")
    page.click('#next')
    expect(page.locator('#title')).to_have_text('Velvet Orbit')
    page.wait_for_function("document.querySelector('audio').currentTime > 1")
    page.click('#expand')
    page.wait_for_function('document.fullscreenElement !== null')
    page.click('#expand')
    page.wait_for_function('document.fullscreenElement === null')
    check_portraits(page)
    page.set_input_files('#file', pulse(duration=36))
    expect(page.locator('#title')).to_have_text('120 BPM.wav')
    page.wait_for_function("document.querySelector('audio').currentTime > 5")
    bpm = int(page.inner_text('#tempo').split()[0])
    assert 117 <= bpm <= 123, bpm
    # Switching packs must preserve the playing track, detected beat and audio clock.
    for name in ('DeepSeek', 'Gemini'):
        before = page.eval_on_selector('audio', 'a=>a.currentTime')
        import_character(page, name.lower())
        expect(page.locator('#character-name')).to_have_text(name, timeout=30000)
        expect(page.locator('[data-select]')).to_have_count(17)
        expect(page.locator('#title')).to_have_text('120 BPM.wav')
        expect(page.locator('audio')).to_have_js_property('paused', False)
        assert page.eval_on_selector('audio', 'a=>a.currentTime') >= before
        assert 117 <= int(page.inner_text('#tempo').split()[0]) <= 123
        check_portraits(page)
    for action, key in [('peace','p09'), ('wave','v07'), ('cheer','h06'), ('wings','w08')]:
        page.click(f'[data-select={action}]')
        page.wait_for_function("pose=>document.querySelector('#performer').dataset.pose===pose", arg=key, timeout=5000)
    page.click('[data-select=auto]')
    page.eval_on_selector('audio','a=>a.currentTime=a.duration-2.6')
    page.wait_for_function("document.querySelector('#performer').dataset.pose==='f07'", timeout=3000)
    # Importing while rehearsing must switch back to the live clock and forget the previous tempo.
    page.click('#rehearse')
    expect(page.locator('audio')).to_have_js_property('paused', True)
    page.set_input_files('#file', pulse(90))
    expect(page.locator('#music')).to_have_attribute('aria-pressed', 'true')
    expect(page.locator('#title')).to_have_text('90 BPM.wav')
    expect(page.locator('#strip')).to_be_hidden()
    page.wait_for_function("document.querySelector('audio').currentTime > 5")
    assert 87 <= int(page.inner_text('#tempo').split()[0]) <= 93
    assert not errors, errors
    assert [p.name for p in RELEASE.parent.glob('*.html')] == ['BeatSoul.html']
    print(browser.version, 'white-only HTML + two imported packs, fullscreen, both songs, import, BPM:', bpm)
    page.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        chromium = pw.chromium.launch(channel='chromium')
        check_release(chromium)
        chromium.close()
