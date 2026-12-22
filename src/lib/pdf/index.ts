import { usePdfStore, type Source } from './store';
export { usePdfStore };

export async function loadPDFIntoStore(...files: File[]) {
  const { setError, append, isLoading } = usePdfStore.getState();
  if (isLoading) return;
  usePdfStore.setState({ isLoading: true, error: null });
  const pending: Source[] = [];
  try {
    const { pdfjsLib } = await import('./init');
    for (const file of files) {
      const task = pdfjsLib.getDocument({ data: await file.arrayBuffer(), isEvalSupported: false });
      try {
        const doc = await task.promise;
        if (!doc.numPages) throw new Error('No pages found.');
        pending.push({ file, doc });
      } catch (error) {
        await task.destroy();
        const reason = error instanceof Error ? error.message : 'Invalid PDF';
        throw new Error(file.name + ' — ' + reason);
      }
    }
    append(pending);
  } catch (error) {
    for (const source of pending) void source.doc.destroy();
    setError(error instanceof Error ? error.message : 'Could not open PDF.');
    throw error;
  } finally {
    usePdfStore.setState({ isLoading: false });
  }
}
