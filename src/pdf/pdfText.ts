// PDF text adapter: turns a PDF into positioned text pieces. It holds no IPSC knowledge.
// The legacy build runs in browsers and in Node (the modern build needs Uint8Array.toHex).
import { getDocument, GlobalWorkerOptions, VerbosityLevel } from 'pdfjs-dist/legacy/build/pdf.mjs';

/** One run of text on a page. x and y are PDF units from the page's bottom-left corner. */
export interface TextPiece {
  page: number;
  x: number;
  y: number;
  text: string;
}

/**
 * Every non-blank text piece of every page, in page order and, within a page, in the
 * PDF's content order. Positions are rounded to 2 decimals.
 */
export async function extractTextPieces(pdf: Uint8Array): Promise<TextPiece[]> {
  await configureBrowserWorker();
  // pdf.js takes ownership of the buffer it is given, so hand it a copy.
  const loadingTask = getDocument({ data: pdf.slice(), verbosity: VerbosityLevel.ERRORS });
  try {
    const pdfDocument = await loadingTask.promise;
    const pieces: TextPiece[] = [];
    for (let page = 1; page <= pdfDocument.numPages; page++) {
      const content = await (await pdfDocument.getPage(page)).getTextContent();
      for (const item of content.items) {
        if (!('str' in item) || item.str.trim() === '') continue;
        pieces.push({
          page,
          x: round2(item.transform[4]),
          y: round2(item.transform[5]),
          text: item.str,
        });
      }
    }
    return pieces;
  } finally {
    await loadingTask.destroy();
  }
}

/** Browsers parse in a Web Worker; Node (tests, fixture generator) parses in-process. */
async function configureBrowserWorker(): Promise<void> {
  if (typeof window === 'undefined' || GlobalWorkerOptions.workerSrc) return;
  const worker = await import('pdfjs-dist/legacy/build/pdf.worker.min.mjs?url');
  GlobalWorkerOptions.workerSrc = worker.default;
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}
