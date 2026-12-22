import { useEffect, useRef, useState } from 'react';
import { BookOpen, Grid3x3, Languages, Download, ScanText, FolderOpen, ZoomIn, ZoomOut, ImageDown,
  Undo2, Redo2, FilePlus2, CheckSquare, X } from 'lucide-react';
import { usePdfStore, loadPDFIntoStore } from '@/lib/pdf';
import { download, savePdfToFile } from '@/lib/pdf/modifier';
import { renderImage } from '@/features/pdf/imageExport';
import { useOcr } from '@/features/ocr/useOcr';
import OcrResultModal from '@/features/ocr/OcrResultModal';
import LanguageDownloadModal from '@/features/ocr/LanguageDownloadModal';
import OcrPageSelectionModal from '@/features/ocr/OcrPageSelectionModal';
import Modal from './Modal';

function visiblePage() {
  const reader = document.getElementById('reader');
  if (!reader) return 1;
  const { top, bottom } = reader.getBoundingClientRect();
  let best = 0;
  let number = 1;
  reader.querySelectorAll<HTMLElement>('[data-position]').forEach(box => {
    const rect = box.getBoundingClientRect();
    const height = Math.min(bottom, rect.bottom) - Math.max(top, rect.top);
    if (height > best) {
      best = height;
      number = Number(box.dataset.position);
    }
  });
  return number;
}

export function DocumentToolbar() {
  const { pages, saved, viewMode, setViewMode, reset, past, future, undo, redo, scale, setScale,
    selected, select, setError, isLoading } = usePdfStore();
  const [dialog, setDialog] = useState<'language' | 'ocr' | 'image' | 'discard' | null>(usePdfStore.getState().launchOcr ? 'ocr' : null);
  const [current, setCurrent] = useState(1);
  const [position, setPosition] = useState(1);
  const [saving, setSaving] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const ocr = useOcr();
  const close = () => setDialog(null);
  const dirty = saved !== pages;
  const file = pages[0].source.file;
  const multiple = pages.some(p => p.source !== pages[0].source);
  const name = multiple ? 'Merged document.pdf' : file.name;
  const all = selected.size === pages.length;
  const reading = viewMode === 'reader';

  useEffect(() => {
    const reader = document.getElementById('reader');
    if (!reader) return;
    const update = () => setCurrent(visiblePage());
    const observer = new ResizeObserver(update);
    observer.observe(reader.firstElementChild!);
    reader.addEventListener('scroll', update);
    return () => {
      observer.disconnect();
      reader.removeEventListener('scroll', update);
    };
  }, [reading, pages]);

  useEffect(() => {
    function keyboard(e: KeyboardEvent) {
      if (document.querySelector('dialog[open]') || isLoading || saving || !(e.ctrlKey || e.metaKey)) return;
      const key = e.key.toLowerCase();
      if (key !== 'z' && key !== 'y') return;
      e.preventDefault();
      if (key === 'y' || e.shiftKey) redo();
      else undo();
    }
    window.addEventListener('keydown', keyboard);
    return () => window.removeEventListener('keydown', keyboard);
  }, [isLoading, saving, undo, redo]);

  async function save() {
    setSaving(true);
    setError(null);
    try {
      if (await savePdfToFile(pages)) usePdfStore.setState({ saved: pages });
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Could not save this document.');
    } finally { setSaving(false); }
  }

  async function exportImage(format: 'png' | 'jpg') {
    close();
    usePdfStore.setState({ isLoading: true, error: null });
    try {
      const { blob } = await renderImage(pages[position - 1], format, format === 'png' ? 3 : 2.5);
      download(blob, 'page-' + position + '.' + format);
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Could not save this image.');
    } finally { usePdfStore.setState({ isLoading: false }); }
  }

  return (
    <>
      <header className="bg-white shadow-sm border-b text-slate-600">
        <div className="px-4 sm:px-6 py-3 flex items-center gap-3 flex-wrap border-b">
          <img src="/icon-48.png" width="32" height="32" alt="Simple VaultPDF" />
          <div className="flex-1 min-w-0">
            <h1 className="truncate text-slate-900 font-semibold text-[15px]" title={name}>{name}</h1>
            <p className="text-xs text-slate-500 truncate">{reading ? 'Page ' + current + ' of ' + pages.length : pages.length + (pages.length === 1 ? ' page' : ' pages')}
              {dirty && <span className="text-amber-700"> · Unsaved<span className="hidden sm:inline"> changes</span></span>}</p>
          </div>
          <button className="action hover:bg-slate-100" title="Open a new PDF" onClick={() => dirty ? setDialog('discard') : reset()}>
            <FolderOpen size={17} /><span className="hidden sm:inline">New PDF</span>
          </button>
          <button className="action bg-blue-600 text-white hover:bg-blue-700 shadow-sm" onClick={save}>
            <Download size={17} /> Save PDF
          </button>
        </div>
        <div className="document-toolbar">
          <div className="flex bg-slate-100 rounded-xl p-1">
            <button aria-pressed={reading} onClick={() => setViewMode('reader')}><BookOpen size={16} /> Read</button>
            <button aria-pressed={!reading} onClick={() => setViewMode('grid')}><Grid3x3 size={16} /> Organize</button>
          </div>
          <div className="flex gap-1">
            <button title="Undo (Ctrl+Z)" disabled={!past.length} onClick={undo}><Undo2 size={17} /></button>
            <button title="Redo (Ctrl+Y)" disabled={!future.length} onClick={redo}><Redo2 size={17} /></button>
          </div>
          {reading ? (
            <div className="flex flex-wrap items-center gap-1">
              <button disabled={scale <= 0.5} onClick={() => setScale(scale - 0.25)} title="Zoom out"><ZoomOut size={18} /></button>
              <button className="tabular-nums" title="Fit within window" onClick={() => setScale(1)}>{scale * 100}%</button>
              <button disabled={scale >= 3} onClick={() => setScale(scale + 0.25)} title="Zoom in"><ZoomIn size={18} /></button>
              <button onClick={() => { setPosition(visiblePage()); setDialog('image'); }}><ImageDown size={17} /> Export image</button>
            </div>
          ) : (
            <div className="flex gap-1">
              <button onClick={() => select(all ? [] : pages.map(p => p.id))}><CheckSquare size={16} /> {all ? 'Deselect all' : 'Select all'}</button>
              <button className="text-blue-700 bg-blue-50" onClick={() => input.current?.click()}><FilePlus2 size={16} /> Add PDF</button>
              <input ref={input} hidden type="file" accept=".pdf" multiple onChange={async event => {
                const files = Array.from(event.target.files || []);
                event.target.value = '';
                if (files.length) await loadPDFIntoStore(...files).catch(() => { /* Displayed by App */ });
              }} />
            </div>
          )}
          <div className="flex gap-1 sm:ml-auto">
            <button onClick={() => setDialog('ocr')}><ScanText size={17} /> Extract text</button>
            <button title="Recognition languages" onClick={() => setDialog('language')}><Languages size={18} /></button>
          </div>
        </div>
      </header>
      {dialog === 'discard' && <Modal title="Discard unsaved changes?" close={close}>
        <p>Opening another document will discard your changes to {name}.</p>
        <div className="flex flex-wrap gap-2 justify-end">
          <button className="action bg-slate-100" onClick={close}>Keep editing</button>
          <button className="action bg-red-600 text-white" onClick={reset}><X size={16} /> Discard changes</button>
        </div>
      </Modal>}
      {dialog === 'image' && <Modal title={'Export page ' + position} close={close}>
        <div className="grid grid-cols-2 gap-3">
          {(['png', 'jpg'] as const).map(format => (
            <button key={format} className="tool-card" aria-label={'Save as ' + format.toUpperCase()} onClick={() => exportImage(format)}>
              <ImageDown className="text-blue-600" /> Save as {format.toUpperCase()}
              <span className="text-xs font-normal text-slate-500">{format === 'png' ? 'Lossless image' : 'Smaller file'}</span>
            </button>
          ))}
        </div>
      </Modal>}
      {dialog === 'language' && <LanguageDownloadModal close={close} />}
      {dialog === 'ocr' && <OcrPageSelectionModal close={close} confirm={(numbers, force) => { close(); void ocr.processPages(numbers, force); }} />}
      {ocr.progress !== null && <Modal title="Recognizing text" close={ocr.cancel}>
        <p role="status">{ocr.current} · {ocr.progress}%</p>
        <progress className="w-full accent-blue-600" value={ocr.progress} max={100} />
        <button className="action bg-slate-100" onClick={ocr.cancel}>Cancel recognition</button>
      </Modal>}
      {ocr.result && <OcrResultModal {...ocr.result} close={ocr.clearResult} />}
      {saving && <Modal title="Saving PDF"><p>Preparing {pages.length} pages…</p></Modal>}
    </>
  );
}
