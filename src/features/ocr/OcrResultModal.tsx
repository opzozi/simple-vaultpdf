import { useState } from 'react';
import { Copy, Download } from 'lucide-react';
import { download } from '@/lib/pdf/modifier';
import Modal from '@/components/Modal';

export default function OcrResultModal({ text, confidence, count, native, close }: {
  text: string; confidence: number; count: number; native: number; close: () => void;
}) {
  const [value, setValue] = useState(text);
  const [message, setMessage] = useState('');
  return (
    <Modal title="Recognized text" close={close}>
      <p className="text-slate-600">{count} {count === 1 ? 'page' : 'pages'} · {native} from PDF text{count > native && ' · OCR confidence ' + confidence + '%'}. Review and correct the text before using it.</p>
      <textarea className="w-full border rounded-xl p-4 h-[36vh] bg-slate-50" aria-label="Recognized text"
        placeholder="No text detected. Try a different language." value={value}
        onChange={e => { setValue(e.target.value); setMessage(''); }} />
      <div className="flex gap-2 flex-wrap justify-end">
        <button className="action bg-slate-100" disabled={!value} onClick={async () => {
          try { await navigator.clipboard.writeText(value); setMessage('Copied to clipboard.'); }
          catch { setMessage('Clipboard unavailable. Select the text and copy it manually.'); }
        }}><Copy size={16} /> Copy text</button>
        <button className="action bg-blue-600 text-white" disabled={!value}
          onClick={() => download(new Blob([value], { type: 'text/plain;charset=utf-8' }), 'recognized-text.txt')}>
          <Download size={16} /> Save TXT
        </button>
      </div>
      {message && <p role="status">{message}</p>}
    </Modal>
  );
}
