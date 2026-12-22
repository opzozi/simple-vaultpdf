import { clearBundledTesseractCache, seedTesseractCache } from './languagePacks';
import type { Worker } from 'tesseract.js';
import { cachePath, selectedLanguages } from './storage';

export async function startWorker(progress: (percentage: number) => void) {
  const { createWorker } = await import('tesseract.js');
  const languages = await selectedLanguages();
  await clearBundledTesseractCache();
  await seedTesseractCache(languages);
  const base = new URL('/tesseract/', location.href).href;
  return new Promise<Worker>((resolve, reject) => {
    let finished = false;
    const timer = setTimeout(() => {
      finished = true;
      reject(new Error('Language loading timed out.'));
    }, 120000);
    const fail = (error: unknown) => {
      finished = true;
      clearTimeout(timer);
      reject(new Error('Could not initialize OCR. Check your language settings. ' + String(error)));
    };
    createWorker(languages.join('+'), 1, {
      corePath: base + 'tesseract-core-lstm.wasm.js', workerPath: base + 'worker.min.js',
      workerBlobURL: false, langPath: base, cacheMethod: 'readOnly', cachePath,
      logger: message => {
        if (!finished && message.status === 'recognizing text') progress(message.progress);
      },
      errorHandler: fail,
    }).then(worker => {
      clearTimeout(timer);
      if (finished) void worker.terminate();
      else resolve(worker);
    }, fail);
  });
}
