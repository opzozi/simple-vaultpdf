import { usePdfStore } from '@/lib/pdf/store';
import PdfPage from './PdfPage';

export default function PdfViewer() {
  const { pages, scale } = usePdfStore();
  return (
    <section id="reader" className="flex-1 overflow-auto p-5 [container-type:inline-size]">
      <div className="w-max min-w-full">
        {pages.map((page, i) => <PdfPage key={page.id} page={page} scale={scale} position={i + 1} />)}
      </div>
    </section>
  );
}
