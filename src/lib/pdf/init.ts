import * as pdfjsLib from 'pdfjs-dist';

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL('/pdf.worker.min.mjs', location.href).href;
export { pdfjsLib };
