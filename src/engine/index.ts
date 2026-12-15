// The scoring engine's public interface: import and compute. Tests and the UI go through here.
import type { TextPiece } from '../pdf/pdfText';
import { computeOfficialRankings } from './compute';
import { importVerify } from './importVerify';
import type { ImportResult, OfficialResults, Scenario, ScenarioResults } from './model';

export * from './model';

/** Positioned text pieces of a VERIFY PDF → Official Results, or a rejection. */
export function importMatch(verify: readonly TextPiece[]): ImportResult {
  return importVerify(verify);
}

/** Official Results + a Scenario → Scenario Results: Division rankings by Comstock rules. */
export function compute(official: OfficialResults, scenario: Scenario): ScenarioResults {
  void scenario; // Only the empty Scenario exists so far: nothing to apply.
  return computeOfficialRankings(official);
}
