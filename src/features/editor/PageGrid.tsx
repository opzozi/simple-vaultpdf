import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, sortableKeyboardCoordinates, rectSortingStrategy } from '@dnd-kit/sortable';
import { CheckSquare, Download, Trash2, X } from 'lucide-react';
import { usePdfStore } from '@/lib/pdf/store';
import { savePdfToFile } from '@/lib/pdf/modifier';
import PageThumbnail from './PageThumbnail';

export default function PageGrid() {
  const { pages, selected, select, remove, move, setError } = usePdfStore();
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );
  async function extract() {
    usePdfStore.setState({ isLoading: true });
    try {
      await savePdfToFile(pages.filter(p => selected.has(p.id)), true);
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Extraction failed.');
    } finally {
      usePdfStore.setState({ isLoading: false });
    }
  }

  return (
    <section className="flex-1 overflow-y-auto p-4 sm:px-7">
      <div className="max-w-[1640px] mx-auto">
        <div className="flex flex-wrap gap-3 justify-between items-center py-3 mb-3">
          <h2 className="text-lg font-semibold">Organize pages</h2>
          <p className="text-sm text-slate-600">Drag to reorder · Click to select</p>
        </div>
        {selected.size > 0 && (
          <div className="sticky top-0 mb-5 z-20 rounded-xl shadow-lg flex flex-wrap items-center gap-2 p-2 pl-4 bg-slate-900 text-white text-sm">
            <span className="mr-auto font-medium">{selected.size} selected</span>
            <button className="action bg-white text-slate-900 hover:bg-blue-50" onClick={extract}>
              <Download size={16} /> Extract to New PDF
            </button>
            <button className="action hover:bg-slate-700" disabled={selected.size === pages.length}
              onClick={() => { remove(new Set(pages.filter(p => !selected.has(p.id)).map(p => p.id))); select([]); }}>
              <CheckSquare size={16} /> Keep only these
            </button>
            <button className="action hover:bg-red-600" disabled={selected.size === pages.length} onClick={() => remove(selected)}>
              <Trash2 size={16} /> Delete selected
            </button>
            <button className="action hover:bg-slate-700" title="Clear selection" onClick={() => select([])}><X size={16} /></button>
          </div>
        )}
        <DndContext sensors={sensors} collisionDetection={closestCenter}
          onDragEnd={({ active, over }) => { if (over) move(String(active.id), String(over.id)); }}>
          <SortableContext items={pages} strategy={rectSortingStrategy}>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {pages.map((page, i) => <PageThumbnail key={page.id} page={page} position={i + 1} />)}
            </div>
          </SortableContext>
        </DndContext>
      </div>
    </section>
  );
}
