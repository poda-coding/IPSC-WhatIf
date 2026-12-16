// Regenerates the pseudonymised fixtures (see ADR 0002) from the real sample PDFs in the git-ignored doc/ folder.
// Run on the maintainer's machine: npm run fixtures
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fixturePath, formatFixture } from '../fixtures/fixtures.ts';
import { sampleMatches, type FixtureKind } from '../fixtures/manifest.ts';
import { extractTextPieces, type TextPiece } from '../src/pdf/pdfText.ts';
import { pseudonymise, type SamplePdfs } from './pseudonymise.ts';

for (const { slug, sources } of sampleMatches) {
  const pdfs: Partial<SamplePdfs> = {};
  for (const [kind, path] of Object.entries(sources) as [FixtureKind, string][]) {
    pdfs[kind] = await extractTextPieces(new Uint8Array(readFileSync(path)));
  }
  if (!pdfs.verify) throw new Error(`${slug}: a VERIFY PDF is required`);

  const pseudonymised = pseudonymise(pdfs as SamplePdfs);
  for (const [kind, pieces] of Object.entries(pseudonymised) as [FixtureKind, TextPiece[]][]) {
    const target = fixturePath(slug, kind);
    mkdirSync(new URL('.', target), { recursive: true });
    writeFileSync(target, formatFixture(pieces));
    console.log(`${slug}/${kind}.json: ${pieces.length} pieces`);
  }
}
