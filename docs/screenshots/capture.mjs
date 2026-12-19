import { fileURLToPath } from 'node:url';
import { writeFile } from 'node:fs/promises';

// npm ci installs @playwright/test. The override supports managed workspaces.
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE_PATH || '@playwright/test');
const origin = 'https://stopped-both-sides.socialfabricsoftware.com';
const output = fileURLToPath(new URL('./', import.meta.url));
const browser = await chromium.launch({
  headless: true,
  ...(process.env.CHROMIUM_EXECUTABLE_PATH ? { executablePath: process.env.CHROMIUM_EXECUTABLE_PATH } : {}),
});
const captures = [];
const desktop = { width: 1440, height: 1000 };
const mobile = { width: 390, height: 844 };
const errors = [];

async function settle(page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].filter(image => {
      const box = image.getBoundingClientRect();
      return box.bottom > 0 && box.top < innerHeight && box.width > 0;
    }).map(image => image.decode().catch(() => {})));
  });
  await page.waitForTimeout(700);
  const missing = await page.locator('img').evaluateAll(images => images.filter(image => {
    const box = image.getBoundingClientRect();
    return box.bottom > 0 && box.top < innerHeight && box.width > 0 && (!image.complete || !image.naturalWidth);
  }).map(image => image.getAttribute('src')));
  if (missing.length) throw Error(`Visible artwork failed to load: ${missing.join(', ')}`);
}
async function open(page, path) {
  const response = await page.goto(origin + path, { waitUntil: 'networkidle' });
  if (response && !response.ok()) throw Error(`Live page returned ${response.status()}: ${page.url()}`);
  await page.locator('#main h1').first().waitFor();
}
async function scrollTo(page, locator) {
  await locator.evaluate(element => {
    const header = document.querySelector('.header')?.getBoundingClientRect().height || 0;
    window.scrollBy(0, element.getBoundingClientRect().top - header - 24);
  });
}
async function capture(page, name, state) {
  await settle(page);
  await page.screenshot({ path: `${output}${name}.png` });
  captures.push({ file: `${name}.png`, url: page.url(), title: await page.title(), viewport: page.viewportSize(), state, capturedAt: new Date().toISOString() });
  console.log(`Captured ${name}: ${state}`);
}

try {
  const context = await browser.newContext({ viewport: desktop, deviceScaleFactor: 1, reducedMotion: 'reduce', locale: 'en-IE' });
  const page = await context.newPage();
  page.on('pageerror', error => errors.push(error.message));
  await open(page, '/?lang=en#play');
  await page.locator('.poster-first-step').waitFor();
  await capture(page, 'home-desktop', 'Public homepage, first visit, top of page');

  await open(page, '/?lang=en#encounters/public');
  await capture(page, 'setup-desktop', 'First-situation setup: public starting role, Alex character, change-character action and learning-mode choice');

  await open(page, '/?lang=en#play');
  await page.locator('.poster-first-step').click();
  await page.locator('#choice-title').waitFor();
  await page.evaluate(() => window.scrollTo(0, 0));
  await capture(page, 'encounter-desktop', 'Stopped on the street: first public-perspective decision, before answering');

  await page.locator('[data-action="paired-answer"]').nth(1).click();
  await page.locator('#feedback').waitFor();
  await scrollTo(page, page.locator('#feedback'));
  await capture(page, 'feedback-desktop', 'Public response B selected; practical takeaway, explanation and next-step controls');

  await page.locator('[data-action="paired-guide-switch"]').click();
  await page.locator('[data-action="paired-answer"]').first().click();
  await page.locator('[data-action="paired-compare"]').click();
  await page.locator('.comparison-roles').waitFor();
  await scrollTo(page, page.locator('.decision-comparison'));
  await capture(page, 'comparison-desktop', 'First street decision with both answers retained; Compare this decision expanded in Garda perspective');

  await open(page, '/garda/?lang=en#pathways');
  await capture(page, 'pathways-desktop', 'Guided pathways on the Garda entry point, starting-role choice and learning goals');
  await open(page, '/?lang=en#play');
  await page.locator('#language-settings-trigger').click();
  await page.locator('#reading-dialog[open]').waitFor();
  await capture(page, 'reading-desktop', 'Language & reading dialog on desktop, default settings, no changes applied');
  await context.close();

  const mobileContext = await browser.newContext({ viewport: mobile, deviceScaleFactor: 1, reducedMotion: 'reduce', locale: 'en-IE' });
  const phone = await mobileContext.newPage();
  phone.on('pageerror', error => errors.push(error.message));
  await open(phone, '/?lang=en#play');
  await phone.locator('.poster-first-step').waitFor();
  await capture(phone, 'home-mobile', 'Public homepage at phone width, first visit, top of page');
  await mobileContext.close();

  if (errors.length) throw Error(`Page errors during capture: ${errors.join('; ')}`);
  await writeFile(`${output}captures.json`, JSON.stringify({ origin, browser: await browser.version(), deviceScaleFactor: 1, reducedMotion: 'reduce', locale: 'en-IE', captures, pageErrors: errors }, null, 2) + '\n');
} finally {
  await browser.close();
}
