import { create } from 'zustand';
import type { PDFDocumentProxy } from 'pdfjs-dist';

export interface Source {
  file: File;
  doc: PDFDocumentProxy;
}

export interface PageConfig {
  id: string;
  source: Source;
  pageNumber: number;
  rotation: number;
}

export type ViewMode = 'reader' | 'grid';

interface State {
  pages: PageConfig[];
  past: PageConfig[][];
  future: PageConfig[][];
  saved: PageConfig[];
  selected: Set<string>;
  launchOcr: boolean;
  viewMode: ViewMode;
  scale: number;
  error: string | null;
  isLoading: boolean;
  setError: (message: string | null) => void;
  setViewMode: (mode: ViewMode) => void;
  setScale: (scale: number) => void;
  append: (sources: Source[]) => void;
  rotate: (id: string) => void;
  remove: (ids: Set<string>) => void;
  move: (id: string, target: string) => void;
  select: (ids: string[]) => void;
  undo: () => void;
  redo: () => void;
  reset: () => void;
}

const initial = {
  pages: [], saved: [], past: [], future: [], selected: new Set<string>(),
  launchOcr: false, viewMode: 'reader' as ViewMode, scale: 1, error: null, isLoading: false,
};

let nextId = 0;
export const usePdfStore = create<State>((set, get) => {
  // History stores immutable page lists. Source files and PDF.js documents are shared.
  function edit(pages: PageConfig[]) {
    const state = get();
    if (!pages.length) {
      set({ error: 'Keep at least one page in the document.' });
      return;
    }
    set({
      past: [...state.past.slice(-49), state.pages], future: [], pages, error: null,
      selected: new Set(pages.filter(p => state.selected.has(p.id)).map(p => p.id)),
    });
  }

  return {
    ...initial,
    setError: error => set({ error }),
    setViewMode: viewMode => set({ viewMode }),
    setScale: scale => set({ scale }),
    append(sources) {
      const additions = sources.flatMap(source => Array.from({ length: source.doc.numPages }, (_, i) => ({
        source, pageNumber: i + 1, id: 'page-' + ++nextId, rotation: 0,
      })));
      if (!additions.length) throw new Error('No pages found.');
      if (get().pages.length) edit([...get().pages, ...additions]);
      else set({ pages: additions, saved: sources.length > 1 ? [] : additions });
    },
    rotate(id) {
      edit(get().pages.map(p => p.id === id ? { ...p, rotation: (p.rotation + 90) % 360 } : p));
    },
    remove(ids) {
      edit(get().pages.filter(p => !ids.has(p.id)));
    },
    move(id, target) {
      const pages = [...get().pages];
      const from = pages.findIndex(p => p.id === id);
      const to = pages.findIndex(p => p.id === target);
      if (from < 0 || to < 0 || from === to) return;
      pages.splice(to, 0, ...pages.splice(from, 1));
      edit(pages);
    },
    select(ids) { set({ selected: new Set(ids) }); },
    undo() {
      const { pages, past, future } = get();
      if (past.length) set({ pages: past[past.length - 1], past: past.slice(0, -1),
        future: [pages, ...future], selected: new Set(), error: null });
    },
    redo() {
      const { pages, past, future } = get();
      if (future.length) set({ pages: future[0], past: [...past, pages],
        future: future.slice(1), selected: new Set(), error: null });
    },
    reset: () => set(initial),
  };
});

function documents(state: State) {
  const sources = new Set<Source>();
  for (const list of [state.pages, ...state.past, ...state.future]) {
    for (const page of list) sources.add(page.source);
  }
  return sources;
}

usePdfStore.subscribe((state, previous) => {
  if (state.pages === previous.pages) return;
  const retained = documents(state);
  for (const source of documents(previous)) {
    if (!retained.has(source)) void source.doc.destroy();
  }
});
