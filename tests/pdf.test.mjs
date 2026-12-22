import { test, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { PDFDocument, degrees } from 'pdf-lib';
import { createServer } from 'vite';

const vite = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
  resolve: { alias: { '@': path.resolve('src') } },
});
after(() => vite.close());
const { savePdf } = await vite.ssrLoadModule('/src/lib/pdf/modifier.ts');
const { usePdfStore: store } = await vite.ssrLoadModule('/src/lib/pdf/store.ts');
const state = store.getState;
beforeEach(() => state().reset());

async function fixture(widths, angle = 0) {
  const pdf = await PDFDocument.create();
  for (const width of widths) pdf.addPage([width, 800]).setRotation(degrees(angle));
  const file = new File([await pdf.save()], 'fixture.pdf', { type: 'application/pdf' });
  return { file, doc: { numPages: widths.length, destroy() {} } };
}

async function output(pages = state().pages) {
  const pdf = await PDFDocument.load(await savePdf(pages));
  return pdf.getPages().map(p => [p.getWidth(), p.getRotation().angle]);
}

test('reorder, rotate and delete survive merging and interleaving sources', async () => {
  state().append([await fixture([301, 302, 303])]);
  const [a, b, c] = state().pages;
  state().move(c.id, a.id);
  state().rotate(c.id);
  state().remove(new Set([b.id]));
  state().append([await fixture([304, 305])]);
  state().move(state().pages[2].id, a.id);
  assert.deepEqual(await output(), [[303, 90], [304, 0], [301, 0], [305, 0]]);
});

test('extraction and saving normalize 270 + 90 to zero', async () => {
  state().append([await fixture([410, 411], 270)]);
  state().rotate(state().pages[0].id);
  assert.deepEqual(await output(), [[410, 0], [411, 270]]);
  assert.deepEqual(await output(state().pages.slice(0, 1)), [[410, 0]]);
});

test('deletion prunes selection and cannot remove the last page', async () => {
  state().append([await fixture([500, 501])]);
  const [a, b] = state().pages;
  state().select([a.id, b.id]);
  state().remove(new Set([a.id]));
  assert.deepEqual([...state().selected], [b.id]);
  state().remove(state().selected);
  assert.deepEqual(await output(), [[501, 0]]);
  await assert.rejects(savePdf([]), /No pages/);
});

test('undo and redo restore merged files and invalidate the abandoned branch', async () => {
  state().append([await fixture([320])]);
  state().append([await fixture([330])]);
  state().undo();
  assert.equal(state().pages, state().saved);
  state().redo();
  assert.deepEqual(await output(), [[320, 0], [330, 0]]);
  state().undo();
  state().rotate(state().pages[0].id);
  state().redo();
  assert.deepEqual(await output(), [[320, 90]]);
});

test('a failed source aborts the export instead of dropping pages', async () => {
  state().append([await fixture([360]), { file: new File(['invalid'], 'bad.pdf'), doc: { numPages: 1, destroy() {} } }]);
  await assert.rejects(savePdf(state().pages), /bad.pdf/);
});
