import { tools } from './tools';
import { useEffect, useRef, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { ArrowUpRight, FolderOpen, HelpCircle, Loader2, LockKeyhole, ShieldCheck, X } from 'lucide-react';
import { loadPDFIntoStore, usePdfStore } from '@/lib/pdf';
import { Brand } from '@/components/Brand';
import { DocumentArt } from './DocumentArt';

const help = {
  title: 'Getting started', icon: HelpCircle, color: 'bg-blue-50 text-blue-600', mode: 'reader',
  description: 'Open a PDF from your device. Switch between Read and Organize at any time. Choose Save PDF to download your changes before opening a new file.',
} as const;

export default function Dropzone() {
  const { isLoading, error, setError, setViewMode } = usePdfStore();
  const dialog = useRef<HTMLDialogElement>(null);
  const [guide, setGuide] = useState<typeof help | typeof tools[number]>(help);
  const intent = useRef<typeof guide>(help);

  useEffect(() => {
    const target = tools.find(tool => tool.title === new URLSearchParams(location.search).get('tool'));
    if (target) {
      setGuide(target);
      dialog.current?.showModal();
      history.replaceState(null, '', location.pathname);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    accept: { 'application/pdf': ['.pdf'] },
    multiple: true,
    disabled: isLoading,
    noClick: true,
    noKeyboard: true,
    onDropRejected: () => setError('Choose PDF files only.'),
    onDrop: async (files, rejected, event) => {
      if (rejected.length || !files.length) return;
      const target = 'type' in event && event.type === 'drop' ? help : intent.current;
      try {
        usePdfStore.setState({ launchOcr: target.title === 'Extract text' });
        setViewMode(files.length > 1 ? 'grid' : target.mode);
        await loadPDFIntoStore(...files);
      } catch {
        // The loader provides the error shown below.
      }
    },
  });

  function browse(target: typeof guide) {
    intent.current = target;
    dialog.current?.close();
    open();
  }

  return (
    <div className="workspace min-h-screen flex flex-col text-slate-900">
      <header className="flex items-center justify-between bg-white border-b border-slate-200 px-[4%] py-4">
        <Brand />
        <div className="flex items-center gap-5">
          <span className="hidden sm:flex items-center gap-2 text-sm font-medium text-emerald-700">
            <ShieldCheck size={18} /> Local processing
          </span>
          <button className="flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-blue-600 sm:border-l sm:pl-5"
            onClick={() => { setGuide(help); dialog.current?.showModal(); }}>
            <HelpCircle size={18} /> Help
          </button>
        </div>
      </header>

      <main className="w-full max-w-[920px] px-5 my-auto mx-auto py-6">
        <div {...getRootProps()} className={`drop-panel ${isDragActive ? 'dragging' : ''}`}>
          <input {...getInputProps()} />
          <button type="button" className="flex flex-col items-center w-full py-9 sm:py-12 px-3 rounded-2xl group"
            disabled={isLoading} onClick={() => browse(help)}>
            <DocumentArt />
            <span className="text-3xl sm:text-4xl font-bold tracking-tight mt-4">
              {isLoading ? 'Opening PDF…' : isDragActive ? 'Drop your PDF here' : 'Open a PDF'}
            </span>
            <span className="mt-2 text-base text-slate-500">Drop a PDF here or select multiple files to merge</span>
            <span className="primary-action mt-6 group-hover:bg-blue-700">
              {isLoading ? <Loader2 className="animate-spin" size={20} /> : <FolderOpen size={20} />}
              Choose PDF
            </span>
          </button>
          {error && <p role="alert" className="text-red-700 text-center text-sm pb-5 px-4 break-words">{error}</p>}
        </div>
        <h2 className="mt-8 mb-3 font-semibold text-base">PDF tools</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {tools.map(tool => (
            <button key={tool.title} disabled={isLoading} onClick={() => { setGuide(tool); dialog.current?.showModal(); }}
              className="tool-card group">
              <span className={`p-2.5 rounded-xl ${tool.color}`}><tool.icon size={22} /></span>
              <ArrowUpRight size={17} className="absolute right-4 top-4 text-slate-400 group-hover:text-blue-600" />
              {tool.title}
            </button>
          ))}
        </div>
      </main>
      <footer className="flex justify-center items-center gap-2 px-4 pb-6 text-[13px] text-slate-500">
        <LockKeyhole size={15} /> Your files stay on this device. No uploads.
      </footer>

      <dialog ref={dialog} aria-labelledby="guide-title" className="m-auto w-[min(90%,420px)] p-7 rounded-2xl shadow-xl backdrop:bg-slate-950/40">
        <button aria-label="Close" onClick={() => dialog.current?.close()} className="absolute right-5 top-5 p-2 rounded-lg hover:bg-slate-100"><X size={18} /></button>
        <guide.icon size={44} className={`p-2 rounded-xl ${guide.color}`} />
        <h2 id="guide-title" className="text-xl font-bold mt-4">{guide.title}</h2>
        <p className="mt-2 mb-6 text-base text-slate-600">{guide.description}</p>
        <button className="primary-action hover:bg-blue-700" disabled={isLoading} onClick={() => browse(guide)}>
          <FolderOpen size={18} /> {guide.title === 'Merge PDFs' ? 'Choose PDFs' : 'Choose PDF'}
        </button>
      </dialog>
    </div>
  );
}
