import { chromium } from 'playwright-core';
import crypto from 'node:crypto';
import path from 'node:path';
import fs from 'node:fs';
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';

const dir = fs.realpathSync('dist');
const output = 'release/media';
fs.mkdirSync(output, { recursive: true });
const id = crypto.createHash('sha256').update(dir, process.platform === 'win32' ? 'utf16le' : 'utf8')
  .digest('hex').slice(0, 32).replace(/./g, c => String.fromCharCode(97 + parseInt(c, 16)));
const pdf = await PDFDocument.create();
const font = await pdf.embedFont(StandardFonts.Helvetica);
const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
const color = hex => rgb(...hex.match(/../g).map(pair => parseInt(pair, 16) / 255));
const titles = ['Quarterly overview', 'Visitor trends', 'New members', 'Trail network', 'Volunteer hours', 'Field notes',
  'Woodland walks', 'Wetland survey', 'Water quality', 'Bike routes', 'Upcoming events', 'Next steps'];
const palette = ['2463EB', '00867F', '6351CF', 'DC6740'];
for (const [i, title] of titles.entries()) {
  const page = pdf.addPage([680, 610]);
  const ink = '132848', accent = palette[i % 4];
  const box = (x, y, width, height, fill) => page.drawRectangle({ x, y, width, height, color: color(fill) });
  const label = (text, x, y, size, fill = ink, heavy = false) =>
    page.drawText(text, { x, y, size, color: color(fill), font: heavy ? bold : font });
  box(0, 434, 680, 176, i % 3 === 0 ? ink : accent);
  const primary = i % 3 === 0 ? '6AE2CF' : 'FFFFFF';
  label('NORTHBANK    /    PARKS & TRAILS', 40, 566, 12, primary, true);
  label('Q3    2026', 571, 566, 12, 'FFFFFF', true);
  label(title, 40, 500, 35, 'FFFFFF', true);
  label('Field report    /    July to September', 40, 467, 14, 'FFFFFF');
  for (let j = 0; j < 5; j++) page.drawCircle({ x: 555 + j * 12, y: 488, size: 37, borderWidth: 2, borderColor: color(primary) });
  for (const [j, metric] of ['Park visits', 'Trail distance', 'Volunteers'].entries()) {
    const x = 40 + j * 204;
    box(x, 319, 192, 87, 'F0F5FB');
    label(metric, x + 17, 378, 13, '55687E');
    label(['48,260', '126 km', '842'][j], x + 17, 338, 25, ink, true);
  }
  label('Weekly park visits', 40, 277, 19, ink, true);
  label('Visitors per week', 532, 278, 12, '526783');
  for (let k = 0; k < 4; k++) box(40, 110 + k * 43, 600, 1, 'DBE6F3');
  for (let k = 0; k < 12; k++) {
    const height = 55 + ((k * 17 + i * 29) % 46) + k * 4;
    box(52 + k * 50, 111, 28, height, k < 8 ? 'AACAF8' : accent);
  }
  ['July', 'August', 'September'].forEach((m, j) => label(m, 52 + j * 200, 86, 12, '526783'));
  label('Northbank  /  Field report', 40, 30, 11, '526783');
  label(String(i + 1).padStart(2, '0') + '   /   12', 587, 30, 11, ink, true);
}

const context = await chromium.launchPersistentContext('', {
  executablePath: chromium.executablePath(), headless: true, ignoreDefaultArgs: ['--disable-extensions'],
  args: ['--disable-extensions-except=' + dir, '--load-extension=' + dir], viewport: { width: 1280, height: 800 },
});
try {
  const page = context.pages()[0];
  const press = name => page.getByRole('button', { name, exact: true }).click();
  const shot = name => page.screenshot({ path: output + '/' + name + '.png' });
  await page.goto('chrome-extension://' + id + '/src/app/index.html');
  await page.locator('.drop-panel').waitFor();
  await shot('01-workspace');
  const art = await page.locator('.drop-panel svg').first().evaluate(svg => svg.outerHTML);
  await page.locator('input[type=file]').setInputFiles({
    name: 'Northbank - Field report.pdf', mimeType: 'application/pdf', buffer: Buffer.from(await pdf.save()),
  });
  await page.locator('canvas:visible').first().waitFor();
  await shot('03-reader');
  await press('Organize');
  await page.locator('article canvas:visible').nth(11).waitFor();
  for (const n of [1, 3, 4]) await page.getByLabel('Select page ' + n, { exact: true }).check();
  await shot('02-organize');
  await press('Extract text');
  await shot('04-extraction');
  await press('Start recognition');
  await page.locator('textarea').waitFor();
  await shot('05-results');

  const promo = await context.newPage();
  const logo = fs.readFileSync('public/icon-128.png').toString('base64');
  for (const [width, height] of [[440, 280], [1400, 560]]) {
    const wide = width > 500;
    await promo.setViewportSize({ width, height });
    await promo.setContent(`<style>
      body{margin:0;font:600 ${wide ? 34 : 19}px Segoe UI,sans-serif;color:#102040;
        background:radial-gradient(circle at 85% 50%,#d1e4ff,transparent 55%),#f5f9ff}
      main{padding:${wide ? '90px 102px' : '30px 26px'}}
      header{display:flex;align-items:center;gap:0.45em;font-weight:700;letter-spacing:-.03em}
      img{width:1.75em}b{color:#2463eb}h1{font-size:${wide ? 82 : 34}px;letter-spacing:-.045em;line-height:1.08;margin:.72em 0 .55em}
      svg{position:absolute;width:${wide ? 605 : 190}px;right:${wide ? 56 : 0}px;top:${wide ? 65 : 67}px}
      footer{font-size:.77em;color:#446186}
    </style><main><header><img src="data:image/png;base64,${logo}"><span>Simple Vault<b>PDF</b></span></header>
    <h1>Edit PDFs.<br><b>Stay offline.</b></h1><footer>Merge &nbsp; / &nbsp; Organize &nbsp; / &nbsp; Extract text</footer>${art}</main>`);
    await promo.screenshot({ path: output + '/promo-' + width + '.png' });
  }
} finally { await context.close(); }
