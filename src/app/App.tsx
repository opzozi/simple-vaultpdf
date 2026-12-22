import { useEffect } from 'react';
import { X, Loader2 } from 'lucide-react';
import { usePdfStore } from '@/lib/pdf/store';
import Dropzone from '@/features/pdf/Dropzone';
import PdfViewer from '@/features/pdf/PdfViewer';
import PageGrid from '@/features/editor/PageGrid';
import { DocumentToolbar } from '@/components/DocumentToolbar';
import Modal from '@/components/Modal';

export default function App() {
  const { pages, saved, viewMode, error, setError, isLoading } = usePdfStore();
  const dirty = pages.length > 0 && saved !== pages;
  useEffect(() => {
    if (!dirty) return;
    function warn(e: BeforeUnloadEvent) {
      e.preventDefault();
      e.returnValue = true;
    }
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  if (!pages.length) return <Dropzone />;
  return (
    <main className="workspace h-screen flex flex-col text-slate-900">
      <DocumentToolbar />
      {error && (
        <div role="alert" className="flex items-center px-5 py-2 text-sm text-red-800 bg-red-50 border-b border-red-200">
          <span className="mr-auto break-all">{error}</span>
          <button className="icon-btn" aria-label="Dismiss error" onClick={() => setError(null)}><X size={18} /></button>
        </div>
      )}
      {viewMode === 'reader' ? <PdfViewer /> : <PageGrid />}
      {isLoading && <Modal title="Processing PDF"><Loader2 className="animate-spin mx-auto text-blue-600" /></Modal>}
    </main>
  );
}
