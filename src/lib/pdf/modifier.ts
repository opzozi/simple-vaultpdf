import type { PDFPage } from 'pdf-lib';
import type { PageConfig, Source } from './store';
import { renderImage } from '@/features/pdf/imageExport';

export function download(blob: Blob, name: string) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 60000);
}

export async function savePdf(pages: PageConfig[], allowImages?: (file: File) => boolean) {
  if (!pages.length) throw new Error('No pages to save.');
  const { degrees, PDFDocument, PDFPage } = await import('pdf-lib');
  const result = await PDFDocument.create();
  const copies = new Map<string, PDFPage>();
  const groups = new Map<Source, PageConfig[]>();
  for (const page of pages) {
    if (!groups.has(page.source)) groups.set(page.source, []);
    groups.get(page.source)!.push(page);
  }

  for (const [source, group] of groups) {
    try {
      const original = await PDFDocument.load(await source.file.arrayBuffer());
      const copied = await result.copyPages(original, group.map(p => p.pageNumber - 1));
      group.forEach((p, i) => {
        const page = copied[i];
        page.setRotation(degrees((page.getRotation().angle + p.rotation + 360) % 360));
        copies.set(p.id, page);
      });
    } catch {
      if (!allowImages?.(source.file)) throw new Error('Could not copy ' + source.file.name + '. No PDF was saved.');
      // Only rasterize with consent. A single failed page aborts the entire export.
      for (const config of group) {
        const { blob, width, height } = await renderImage(config, 'jpg', 2);
        const image = await result.embedJpg(await blob.arrayBuffer());
        const page = PDFPage.create(result);
        page.setSize(width, height);
        page.drawImage(image, { x: 0, y: 0, width, height });
        copies.set(config.id, page);
      }
    }
  }
  for (const page of pages) result.addPage(copies.get(page.id)!);
  return result.save();
}

type SavePicker = (options: { suggestedName: string; types: { description: string; accept: Record<string, string[]> }[] }) => Promise<FileSystemFileHandle>;

export async function savePdfToFile(pages: PageConfig[], extract = false) {
  const stem = pages.some(p => p.source !== pages[0].source) ? 'Merged_document' : pages[0].source.file.name.replace(/\.pdf$/i, '');
  const name = stem + (extract ? '_extracted.pdf' : '_modified.pdf');
  const picker = (window as Window & { showSaveFilePicker?: SavePicker }).showSaveFilePicker;
  const bytes = await savePdf(pages, file => window.confirm(
    file.name + ' cannot be copied directly. Convert its pages to images? Selectable text, links and forms will be lost.'
  ));
  const blob = new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
  if (!extract && picker && navigator.userActivation.isActive) {
    try {
      const handle = await picker.call(window, { suggestedName: name,
        types: [{ description: 'PDF', accept: { 'application/pdf': ['.pdf'] } }] });
      const writable = await handle.createWritable();
      await writable.write(blob);
      await writable.close();
      return true;
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return false;
      if (!(error instanceof DOMException && error.name === 'SecurityError')) throw error;
    }
  }
  download(blob, name);
  return true;
}
