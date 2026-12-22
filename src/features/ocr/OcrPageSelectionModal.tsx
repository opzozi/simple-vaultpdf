import { useState } from 'react';
import Modal from '@/components/Modal';
import { usePdfStore } from '@/lib/pdf/store';

export default function OcrPageSelectionModal({ close, confirm }: {
  close: () => void; confirm: (numbers: number[], force: boolean) => void;
}) {
  const { pages, selected } = usePdfStore();
  const [numbers, setNumbers] = useState(() => new Set(pages.flatMap((page, i) =>
    !selected.size || selected.has(page.id) ? [i + 1] : [])));
  const [force, setForce] = useState(false);
  const all = numbers.size === pages.length;
  return (
    <Modal title="Extract text" close={close}>
      <div className="flex justify-between">
        <span className="text-slate-600">{numbers.size} of {pages.length} pages selected</span>
        <button className="font-semibold text-blue-700"
          onClick={() => setNumbers(new Set(all ? [] : pages.map((_, i) => i + 1)))}>
          {all ? 'Clear selection' : 'Select all'}
        </button>
      </div>
      <div className="grid grid-cols-5 sm:grid-cols-8 gap-2 max-h-[42vh] overflow-auto p-1">
        {pages.map((page, i) => (
          <button key={page.id} aria-pressed={numbers.has(i + 1)}
            className="rounded-lg min-h-11 bg-slate-100 aria-pressed:bg-blue-600 aria-pressed:text-white font-medium"
            onClick={() => {
              const next = new Set(numbers);
              if (next.has(i + 1)) next.delete(i + 1);
              else next.add(i + 1);
              setNumbers(next);
            }}>{i + 1}</button>
        ))}
      </div>
      <label className="block rounded-xl bg-slate-50 p-4">
        <input type="checkbox" checked={force} onChange={e => setForce(e.target.checked)} className="mr-2" />
        Force OCR
        <span className="block mt-1 text-slate-600">By default, use embedded text when available and recognize scanned pages locally.</span>
      </label>
      <button className="primary-action w-full" disabled={!numbers.size}
        onClick={() => confirm([...numbers].sort((a, b) => a - b), force)}>Start recognition</button>
    </Modal>
  );
}
