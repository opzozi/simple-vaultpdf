import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import path from 'node:path';
import fs from 'node:fs';
import { PDFDocument } from 'pdf-lib';
import { chromium } from 'playwright-core';

const dir = fs.realpathSync('dist');
const encoding = process.platform === 'win32' ? 'utf16le' : 'utf8';
const id = crypto.createHash('sha256').update(dir, encoding).digest('hex').slice(0, 32)
  .replace(/./g, c => String.fromCharCode(97 + parseInt(c, 16)));

fs.mkdirSync('.cache', { recursive: true });
const context = await chromium.launchPersistentContext('', {
  executablePath: process.env.TEST_BROWSER || chromium.executablePath(),
  headless: true,
  ignoreDefaultArgs: ['--disable-extensions'],
  args: ['--disable-extensions-except=' + dir, '--load-extension=' + dir],
  viewport: { width: 1280, height: 800 },
});
context.setDefaultTimeout(15000);
const errors = [];
context.on('weberror', event => errors.push(event.error().message));
const popup = context.pages()[0];
let page = popup;
const snap = name => page.screenshot({ path: '.cache/' + name + '.png' });
const click = name => page.getByRole('button', { name, exact: !name.startsWith('Save as') }).click();

async function openTool(name) {
  const [tab] = await Promise.all([
    context.waitForEvent('page'),
    popup.getByRole('button', { name, exact: true }).click(),
  ]);
  page = tab;
}

async function output(name) {
  const [download] = await Promise.all([page.waitForEvent('download'), click(name)]);
  const bytes = fs.readFileSync(await download.path());
  assert.ok(bytes.length > 0);
  return bytes;
}

async function file(count) {
  const pdf = await PDFDocument.create();
  for (let i = 1; i <= count; i++) {
    const sheet = pdf.addPage([600 + i, 780]);
    sheet.drawText('INVOICE ' + i, { x: 65, y: 650, size: 30 });
    sheet.drawText('Simple VaultPDF sample document', { x: 65, y: 590, size: 21 });
  }
  return { name: 'Report.pdf', mimeType: 'application/pdf', buffer: Buffer.from(await pdf.save()) };
}

try {
  await popup.goto('chrome-extension://' + id + '/src/popup/index.html');
  await popup.locator('#root > div').screenshot({ path: '.cache/popup-new.png' });
  await popup.getByTitle('Settings & support').click();
  await popup.locator('#root > div').screenshot({ path: '.cache/settings-new.png' });
  await click('Settings & support');
  await openTool('Open workspace');
  await page.locator('.drop-panel').waitFor();
  await snap('start-new');
  await page.locator('input[type=file]').setInputFiles(await file(3));
  await page.locator('canvas:visible').first().waitFor();
  await snap('read-new');
  await click('Organize');
  await page.locator('canvas:visible').first().waitFor();
  await page.getByTitle('Rotate clockwise').first().click();
  await page.getByTitle('Delete page').nth(1).click();
  await page.getByTitle('Undo (Ctrl+Z)').click();
  await page.getByTitle('Redo (Ctrl+Y)').click();

  const invalid = { name: 'bad.pdf', mimeType: 'application/pdf', buffer: Buffer.from('bad') };
  await page.locator('input[type=file]').setInputFiles([await file(1), invalid]);
  await page.getByRole('alert').waitFor();
  assert.equal(await page.locator('article').count(), 2);
  await click('Dismiss error');
  await page.locator('input[type=file]').setInputFiles(await file(2));
  await page.locator('article').nth(3).waitFor();
  await page.locator('input[type=checkbox]').first().check();
  await snap('grid-new');
  const extract = await PDFDocument.load(await output('Extract to New PDF'));
  assert.equal(extract.getPages()[0].getRotation().angle, 90);
  await click('Clear selection');
  await click('Read');
  await page.locator('canvas:visible').first().waitFor();
  await click('Export image');
  const png = await output('Save as PNG');
  assert.equal(png.readUInt32BE(16), 780 * 3);
  assert.equal(png.readUInt32BE(20), 601 * 3);
  await click('Export image');
  assert.equal((await output('Save as JPG')).readUInt16BE(), 0xffd8);
  console.log('Passed merge, error recovery, undo, redo, extraction and image exports.');

  await page.getByTitle('Recognition languages').click();
  await page.getByLabel('Hungarian').check();
  await click('Save languages');
  await click('Extract text');
  await click('Clear selection');
  await click('2');
  await click('3');
  await page.getByLabel('Force OCR').check();
  await snap('ocr-select');
  await click('Start recognition');
  await page.locator('textarea').waitFor({ timeout: 60000 });
  await snap('ocr-new');
  const result = await page.locator('textarea').inputValue();
  assert.match(result, /INVOICE 3[\s\S]*INVOICE 1/i);
  assert.equal((await output('Save TXT')).toString(), result);
  await click('Close');
  await click('New PDF');
  await click('Keep editing');
  // Exercise cancellation and the download fallback without opening a native dialog.
  await page.evaluate(() => {
    window.showSaveFilePicker = async () => { throw new DOMException('Cancelled', 'AbortError'); };
  });
  await click('Save PDF');
  await page.getByText('Unsaved', { exact: false }).waitFor();
  await page.evaluate(() => { window.showSaveFilePicker = undefined; });
  const saved = await PDFDocument.load(await output('Save PDF'));
  assert.deepEqual(saved.getPages().map(p => p.getWidth()), [601, 603, 601, 602]);
  console.log('Passed multilingual OCR, TXT export and saved PDF checks.');

  await click('New PDF');
  await page.setViewportSize({ width: 370, height: 740 });
  await page.locator('input[type=file]').setInputFiles([await file(2), await file(1)]);
  await page.locator('article').nth(2).waitFor();
  await snap('grid-mobile');
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 370);
  await click('Read');
  await page.locator('canvas:visible').first().waitFor();
  await snap('read-mobile');
  assert.ok(await page.locator('#reader').evaluate(el => el.scrollWidth <= el.clientWidth));
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 370);
  await page.setViewportSize({ width: 1250, height: 768 });
  await click('Organize');
  await page.getByLabel('Move page 1', { exact: true }).focus();
  await page.keyboard.press('Space');
  await page.locator('article.z-10').waitFor();
  await page.waitForTimeout(120);
  await page.keyboard.press('ArrowRight');
  await page.waitForFunction(() => document.querySelectorAll('article')[1].getBoundingClientRect().left < 100);
  await page.keyboard.press('Space');
  await page.locator('article.z-10').waitFor({ state: 'detached' });
  const moved = await PDFDocument.load(await output('Save PDF'));
  assert.deepEqual(moved.getPages().map(p => p.getWidth()), [602, 601, 601]);
  console.log('Passed narrow layouts and keyboard sorting.');

  await openTool('Extract text');
  const [chooser] = await Promise.all([
    page.waitForEvent('filechooser'), page.locator('dialog').getByText('Choose PDF').click(),
  ]);
  await chooser.setFiles(await file(1));
  await click('Start recognition');
  await page.getByText(/1 from PDF text/).waitFor();
  await click('Close');
  await click('Extract text');
  await page.getByLabel('Force OCR').check();
  await click('Start recognition');
  await click('Cancel recognition');
  await page.getByTitle('Recognition languages').click();
  await page.locator('dialog input[type=file]').setInputFiles({
    name: 'demo.traineddata.gz', mimeType: 'application/gzip',
    buffer: fs.readFileSync('public/tesseract/eng.traineddata.gz'),
  });
  await page.getByLabel('demo').waitFor();
  await page.getByLabel('English').uncheck();
  await page.getByLabel('Hungarian').uncheck();
  await click('Save languages');
  await click('Extract text');
  await page.getByLabel('Force OCR').check();
  await click('Start recognition');
  await page.locator('textarea').waitFor({ timeout: 60000 });
  assert.match(await page.locator('textarea').inputValue(), /INVOICE 1/);
  await click('Close');
  await page.getByTitle('Recognition languages').click();
  await page.getByTitle('Remove model').click();
  await page.getByLabel('English').check();
  await click('Save languages');
  await click('New PDF');
  await page.locator('input[type=file]').setInputFiles(await file(100));
  await page.locator('canvas:visible').first().waitFor();
  await page.waitForTimeout(600);
  assert.ok(await page.locator('canvas:visible').count() < 6);
  assert.deepEqual(errors, []);
  console.log('Passed popup shortcut, OCR cancellation, local model import and 100-page rendering.');
} catch (error) {
  await snap('failure');
  throw error;
} finally {
  await context.close();
}
