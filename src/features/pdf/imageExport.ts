import type { PageConfig } from '@/lib/pdf/store';

export async function renderCanvas(config: PageConfig, scale: number) {
  const page = await config.source.doc.getPage(config.pageNumber);
  const rotation = (page.rotate + config.rotation) % 360;
  const { width, height } = page.getViewport({ scale: 1, rotation });
  const viewport = page.getViewport({ scale: Math.min(scale, Math.sqrt(24000000 / (width * height)), 16000 / Math.max(width, height)), rotation });
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(viewport.width);
  canvas.height = Math.ceil(viewport.height);
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas unavailable.');
  await page.render({ canvasContext: context, viewport }).promise;
  return { canvas, width, height };
}

export async function renderImage(config: PageConfig, format: 'png' | 'jpg', scale: number) {
  const { canvas, width, height } = await renderCanvas(config, scale);
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(data => data ? resolve(data) : reject(new Error('Image export failed.')),
      format === 'jpg' ? 'image/jpeg' : 'image/png', 0.95);
  });
  return { blob, width, height };
}
