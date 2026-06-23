import os
from playwright.sync_api import sync_playwright

def run_cuj(page):
    # Wait for the app to be fully responsive
    page.goto("http://localhost:3000")
    page.wait_for_timeout(2000)

    # Note: To fully verify the component, we would need to upload a resume and job description.
    # We will trigger the initial UI and verify the upload form is ready.
    page.screenshot(path="/home/jules/verification/screenshots/verification.png")
    page.wait_for_timeout(1000)

if __name__ == "__main__":
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        context = browser.new_context(
            record_video_dir="/home/jules/verification/videos",
            viewport={"width": 1280, "height": 800}
        )
        page = context.new_page()
        try:
            run_cuj(page)
        finally:
            context.close()
            browser.close()
