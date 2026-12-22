import { extractNativePageText } from '@/lib/pdf/extractText';
import { useRef, useState } from 'react';
import { usePdfStore } from '@/lib/pdf/store';
import { renderCanvas } from '@/features/pdf/imageExport';
import { startWorker } from '@/lib/ocr/tesseractConfig';

interface Result { text: string; confidence: number; count: number; native: number }

export function useOcr() {
  const run = useRef<AbortController | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [current, setCurrent] = useState('');
  async function processPages(numbers: number[], force: boolean) {
    const { pages, setError } = usePdfStore.getState();
    let worker: Awaited<ReturnType<typeof startWorker>> | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const controller = new AbortController();
    run.current = controller;
    const { signal } = controller;
    const cancelled = new Promise<never>((_, reject) => {
      signal.addEventListener('abort', () => reject(signal.reason), { once: true });
    });
    let index = 0;
    setError(null);
    setProgress(0);
    setCurrent('Checking pages…');
    try {
      let native = 0;
      const text: string[] = [];
      let confidence = 0;
      for (const number of numbers) {
        setCurrent('Page ' + number + ' · ' + (index + 1) + ' of ' + numbers.length);
        const config = pages[number - 1];
        if (!force) {
          const embedded = await Promise.race([
            extractNativePageText(config.source.doc, config.pageNumber).catch(() => null), cancelled,
          ]);
          if (embedded?.usable) {
            text.push((numbers.length > 1 ? '— Page ' + number + ' (PDF text) —\n' : '') + embedded.text);
            native++;
            setProgress(Math.round(++index / numbers.length * 100));
            continue;
          }
        }
        if (!worker) {
          const pending = startWorker(fraction => {
            if (run.current === controller && !signal.aborted) setProgress(Math.round((index + fraction) / numbers.length * 100));
          });
          void pending.then(w => { if (signal.aborted) void w.terminate(); }, () => {});
          worker = await Promise.race([pending, cancelled]);
        }
        const { canvas } = await Promise.race([renderCanvas(pages[number - 1], 2), cancelled]);
        const { data } = await Promise.race([
          worker.recognize(canvas), cancelled,
          new Promise<never>((_, reject) => {
            timer = setTimeout(() => reject(new Error('OCR timed out on page ' + number)), 180000);
          }),
        ]);
        clearTimeout(timer);
        canvas.width = canvas.height = 0;
        text.push((numbers.length > 1 ? '— Page ' + number + ' —\n' : '') + data.text);
        confidence += data.confidence;
        index++;
      }
      setResult({ text: text.join('\n'), confidence: Math.round(confidence / Math.max(1, index - native)), count: index, native });
    } catch (error) {
      if (!signal.aborted) setError(error instanceof Error ? error.message : 'OCR failed. Check the language settings.');
    } finally {
      clearTimeout(timer);
      run.current = null;
      setProgress(null);
      await worker?.terminate();
    }
  }
  return { processPages, cancel: () => run.current?.abort(), result, progress, current, clearResult: () => setResult(null) };
}
