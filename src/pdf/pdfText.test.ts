import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { extractTextPieces } from './pdfText';

const synthetic = new Uint8Array(
  readFileSync(new URL('./__fixtures__/synthetic.pdf', import.meta.url)),
);

describe('PDF text adapter', () => {
  it('returns the positioned text pieces of every page', async () => {
    const pieces = await extractTextPieces(synthetic);

    expect(pieces).toEqual([
      { page: 1, x: 20, y: 787.25, text: 'Score Verification By Competitor' },
      { page: 1, x: 55.5, y: 723.6, text: 'COMPETITOR 7' },
      { page: 2, x: 35, y: 683, text: 'Stage 1' },
      { page: 2, x: 515, y: 683, text: '20,06' },
    ]);
  });
});
