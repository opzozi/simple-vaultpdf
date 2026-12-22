import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, RotateCw, Trash2 } from 'lucide-react';
import { usePdfStore, type PageConfig } from '@/lib/pdf/store';
import PdfPage from '@/features/pdf/PdfPage';

export default function PageThumbnail({ page, position }: { page: PageConfig; position: number }) {
  const { id } = page;
  const { selected, select, rotate, remove, pages } = usePdfStore();
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });
  const checked = selected.has(id);
  function toggle() {
    const next = new Set(selected);
    if (checked) next.delete(id);
    else next.add(id);
    select([...next]);
  }
  return (
    <article ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition }}
      className={'relative rounded-2xl bg-white shadow-sm border ' +
        (checked ? 'border-blue-600 ring-2 ring-blue-200 ' : 'border-slate-200 hover:border-blue-300 ') +
        (isDragging ? 'z-10 shadow-xl' : '')}>
      <input type="checkbox" checked={checked} onChange={toggle} aria-label={'Select page ' + position}
        className="absolute top-3 left-3 z-10 size-5 cursor-pointer shadow-sm" />
      <div {...attributes} {...listeners} aria-label={'Move page ' + position}
        title={page.source.file.name + ' · Page ' + page.pageNumber}
        onClick={toggle} className="relative aspect-[4/5] touch-none cursor-grab active:cursor-grabbing">
        <PdfPage page={page} position={position} thumbnail />
      </div>
      <div className="border-t flex items-center p-1.5 text-sm text-slate-600 gap-1">
        <GripVertical size={15} className="text-slate-400 hidden sm:block" />
        <span className="mr-auto ml-1 font-semibold">{position}</span>
        <button className="icon-btn" title="Rotate clockwise" onClick={() => rotate(id)}><RotateCw size={16} /></button>
        <button className="icon-btn hover:text-red-600" disabled={pages.length === 1}
          title="Delete page" onClick={() => remove(new Set([id]))}><Trash2 size={16} /></button>
      </div>
    </article>
  );
}
