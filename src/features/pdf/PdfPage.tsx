import { useEffect, useRef, useState } from 'react';
import type { RenderTask } from 'pdfjs-dist';
import type { PageConfig } from '@/lib/pdf/store';

interface Props {
  page: PageConfig;
  position: number;
  scale?: number;
  thumbnail?: boolean;
}

export default function PdfPage({ page, position, scale = 1, thumbnail = false }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const surface = useRef<HTMLCanvasElement>(null);
  const [visible, setVisible] = useState(false);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [size, setSize] = useState({ width: 595, height: 842 });

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting),
      { rootMargin: '550px 0px' });
    observer.observe(box.current!);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) return;
    let active = true;
    let task: RenderTask | undefined;
    const canvas = surface.current!;
    setStatus('loading');
    async function paint() {
      const pdfPage = await page.source.doc.getPage(page.pageNumber);
      if (!active) return;
      const rotation = (pdfPage.rotate + page.rotation) % 360;
      const { width, height } = pdfPage.getViewport({ scale: 1, rotation });
      setSize({ width, height });
      const desired = thumbnail ? 420 / Math.max(width, height) : scale * window.devicePixelRatio;
      const viewport = pdfPage.getViewport({ rotation, scale: Math.min(desired,
        Math.sqrt(12000000 / (width * height)), 12000 / Math.max(width, height)) });
      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);
      task = pdfPage.render({ canvasContext: canvas.getContext('2d')!, viewport });
      await task.promise;
      if (active) setStatus('ready');
    }
    paint().catch(() => { if (active) setStatus('error'); });
    return () => {
      active = false;
      task?.cancel();
      canvas.width = canvas.height = 0;
    };
  }, [page, scale, visible, thumbnail]);

  return (
    <div ref={box} data-position={position}
      className={thumbnail ? 'h-full w-full grid place-items-center' : 'relative bg-white shadow-md mx-auto mb-6'}
      style={thumbnail ? undefined : {
        width: 'min(' + size.width * scale + 'px, ' + scale * 100 + 'cqw)',
        aspectRatio: size.width + ' / ' + size.height,
      }}>
      <canvas ref={surface} aria-label={'Page ' + position}
        className={'w-full h-full ' + (thumbnail ? 'object-contain absolute inset-0 p-3 ' : 'absolute inset-0 ') +
          (visible && status === 'ready' ? '' : 'invisible')} />
      {!thumbnail && <span className="absolute right-2 bottom-2 bg-slate-900/70 text-white rounded px-2 py-1 text-xs">{position}</span>}
      {visible && status !== 'ready' && (
        <span className="absolute inset-0 grid place-items-center text-sm text-slate-500">
          {status === 'error' ? 'Cannot render page ' + position : 'Loading…'}
        </span>
      )}
    </div>
  );
}
