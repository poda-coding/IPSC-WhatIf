// Upload flow: PDF bytes → text pieces → Official Results → Division rankings. All on the device.
import {
  compute,
  emptyScenario,
  importMatch,
  type OfficialResults,
  type Rejection,
  type ScenarioResults,
} from '../engine';

export type LoadedMatch =
  | { ok: true; officialResults: OfficialResults; results: ScenarioResults }
  | { ok: false; problem: 'unreadable-pdf' | 'failed' | Rejection['reason'] };

export async function loadMatch(file: Blob): Promise<LoadedMatch> {
  let pieces;
  try {
    // pdf.js is large: fetch it on the first upload, not with the app.
    const { extractTextPieces } = await import('../pdf/pdfText');
    pieces = await extractTextPieces(new Uint8Array(await file.arrayBuffer()));
  } catch {
    return { ok: false, problem: 'unreadable-pdf' };
  }
  try {
    const imported = importMatch(pieces);
    if (!imported.ok) return { ok: false, problem: imported.rejection.reason };
    return {
      ok: true,
      officialResults: imported.officialResults,
      results: compute(imported.officialResults, emptyScenario),
    };
  } catch (error) {
    console.error(error); // A bug, not a bad file: keep the details for whoever reports it.
    return { ok: false, problem: 'failed' };
  }
}
