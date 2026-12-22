import { useEffect, useState } from 'react';
import { Trash2, Upload } from 'lucide-react';
import Modal from '@/components/Modal';
import { available, bundled, importLanguage, names, removeLanguage, saveLanguages, selectedLanguages } from '@/lib/ocr/storage';

export default function LanguageDownloadModal({ close }: { close: () => void }) {
  const [installed, setInstalled] = useState<string[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function run(action: () => Promise<void>) {
    setError('');
    setBusy(true);
    try { await action(); }
    catch (e) { setError(e instanceof Error ? e.message : 'Language settings unavailable.'); }
    finally { setBusy(false); }
  }
  useEffect(() => {
    void run(async () => { setInstalled(await available()); setSelected(await selectedLanguages()); });
  }, []);
  return (
    <Modal title="Recognition languages" close={busy ? undefined : close}>
      <p className="text-slate-600">Choose the languages used in your document. Recognition runs on this device.</p>
      <fieldset disabled={busy} className="divide-y border rounded-xl">
        {installed.map(code => (
          <div className="flex items-center px-4" key={code}>
            <label className="flex flex-1 items-center gap-3 py-4 cursor-pointer font-medium">
              <input type="checkbox" className="size-4" checked={selected.includes(code)}
                onChange={e => setSelected(e.target.checked ? [...selected, code] : selected.filter(c => c !== code))} />
              {names[code] || code}
            </label>
            {bundled.includes(code) ? <span className="text-xs text-slate-500">Built in</span> :
              <button title="Remove model" className="icon-btn" onClick={() => run(async () => {
                await removeLanguage(code);
                setInstalled(await available());
                setSelected(selected.filter(c => c !== code));
              })}><Trash2 size={16} /></button>}
          </div>
        ))}
      </fieldset>
      <div className="bg-slate-50 p-4 rounded-xl">
        <label className="action cursor-pointer text-blue-700 bg-white border">
          <Upload size={16} /> Import language
          <input type="file" className="sr-only" accept=".traineddata,.gz" disabled={busy}
            onChange={e => {
              const file = e.target.files?.[0];
              e.target.value = '';
              if (file) void run(async () => {
                const code = await importLanguage(file);
                setInstalled(await available());
                setSelected([...new Set([...selected, code])]);
              });
            }} />
        </label>
        <p className="text-slate-500 mt-3">Download a .traineddata file from the <a target="_blank" rel="noreferrer"
          className="text-blue-700 underline" href="https://github.com/tesseract-ocr/tessdata_fast">Tesseract repository</a> and import it here.</p>
      </div>
      {error && <p role="alert" className="text-red-700">{error}</p>}
      <button className="primary-action w-full" disabled={busy || !selected.length}
        onClick={() => run(async () => { await saveLanguages(selected); close(); })}>Save languages</button>
    </Modal>
  );
}
