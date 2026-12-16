// The scoring engine's public interface: import and compute. Tests and the UI go through here.
import type { TextPiece } from '../pdf/pdfText';
import { computeScenarioResults } from './compute';
import { importVerify } from './importVerify';
import type { ImportResult, OfficialResults, Scenario, ScenarioResults } from './model';

export * from './model';

/** Positioned text pieces of a VERIFY PDF → Official Results, or a rejection. */
export function importMatch(verify: readonly TextPiece[]): ImportResult {
  return importVerify(verify);
}

/** Official Results + a Scenario → Scenario Results: Division rankings by Comstock rules. */
export function compute(official: OfficialResults, scenario: Scenario): ScenarioResults {
  return computeScenarioResults(official, scenario);
}
