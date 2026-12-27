"""Exercise the portable release with the installed Windows browsers."""
from playwright.sync_api import sync_playwright
from offline import check_release

with sync_playwright() as pw:
    for channel in ('chrome', 'msedge'):
        browser = pw.chromium.launch(channel=channel, headless=True)
        print(channel, flush=True)
        check_release(browser)
        browser.close()
