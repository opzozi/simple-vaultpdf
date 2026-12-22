import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

export default function Modal({ title, children, close }: {
  title: string; children: React.ReactNode; close?: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = ref.current!;
    element.showModal();
    return () => element.close();
  }, []);
  return (
    <dialog ref={ref} aria-label={title} onCancel={e => { e.preventDefault(); close?.(); }}
      className="m-auto w-[min(94%,560px)] max-h-[90vh] rounded-2xl shadow-2xl text-slate-900 backdrop:bg-slate-950/40 backdrop:backdrop-blur-sm">
      <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between z-10">
        <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
        {close && <button className="icon-btn" aria-label="Close" onClick={close}><X size={19} /></button>}
      </div>
      <div className="p-6 text-sm space-y-5">{children}</div>
    </dialog>
  );
}
