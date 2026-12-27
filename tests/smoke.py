"""Run against a local server on port 8080. Optional argument overrides the URL."""

import os
import sys
from playwright.sync_api import sync_playwright


def click(selector):
    page.locator(selector).first.click()


def text(selector):
    return page.locator(selector).first.inner_text()


def download(selector):
    with page.expect_download() as event:
        click(selector)
    assert event.value.path().stat().st_size > 0


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
    page = browser.new_page(viewport={"width": 1360, "height": 910})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8080/")
    assert text("#percent") == "20%"
    click('[data-dot="4"]')
    assert page.get_attribute('[data-dot="4"]', "aria-pressed") == "true"
    click("#done")
    assert text("#percent") == "40%"
    click('[data-id="4"]')
    click('[data-ans="0"]')
    assert "focal" in text("#hint")
    click('[data-ans="1"]')
    click('[data-ans="0"]')
    assert text("#percent") == "60%"
    click('[data-view="teacher"]')
    page.fill("#title", "Exercise")
    page.fill("#body", "Arrange three elements.")
    click("#add button")
    click('[data-view="0"]')
    assert text("#percent") == "50%"
    click('[data-view="1"]')
    assert text("#percent") == "0%"
    page.reload()
    assert text("#percent") == "50%"
    download("#report")
    page.set_viewport_size({"width": 385, "height": 840})
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    assert not errors, errors
    browser.close()
    print("Browser checks passed")
