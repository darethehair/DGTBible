"""Run with Playwright against a served repository or the published lab."""
import os
import sys
from playwright.sync_api import sync_playwright

url = sys.argv[1]
with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    for width in (320, 390, 800, 1280):
        page = browser.new_page(viewport={"width":width,"height":850}, has_touch=width<900)
        errors = []
        page.on("pageerror", lambda err: errors.append(str(err)))
        page.goto(url)
        page.wait_for_selector(".verse")
        def paper():
            return page.evaluate("getComputedStyle(document.body).backgroundColor")

        page.emulate_media(color_scheme="dark")
        page.wait_for_selector('html[data-theme="dark"]')
        assert paper() == "rgb(21, 21, 21)"
        page.click('#aa')
        page.select_option('#theme', label='White')
        page.keyboard.press('Escape')
        page.reload()
        page.wait_for_selector(".verse")
        assert paper() == "rgb(255, 255, 255)"
        page.click('#aa')
        page.select_option('#theme', 'System')
        page.keyboard.press('Escape')
        assert paper() == "rgb(21, 21, 21)"
        page.emulate_media(color_scheme="light")
        page.wait_for_selector('html[data-theme="light"]')
        assert paper() == "rgb(255, 255, 255)"
        assert 'In the beginning' in page.inner_text('article')
        for mode in ('parallel','focus','read'):
            page.click(f'[data-layout="{mode}"]')
            assert page.evaluate('document.body.scrollWidth') <= width
            assert page.locator('article').bounding_box()['y'] < 300
        page.click('#pick')
        assert not page.is_visible('#trad')
        page.fill('#range','1–3')
        page.click('form .primary')
        page.wait_for_selector('h1:text("John 1:1-3")')
        assert page.locator('.verse').count()==3
        second=page.locator('.verse').nth(1)
        if width < 900:
            second.tap()
        else:
            second.press('Enter')
        page.click('#links button')
        assert page.inner_text('h1')=='John 1:2'
        page.locator('[data-ids]').first.focus()
        assert page.locator('.active').count()>=2
        page.click('#aa')
        page.select_option('#theme','Dark')
        page.keyboard.press('Escape')
        page.reload()
        page.wait_for_selector('h1:text("John 1:2")')
        assert page.get_attribute('html','data-theme')=='dark'
        assert not errors, errors
        print(width, 'passed')
        page.close()
