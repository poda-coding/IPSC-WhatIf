// Builds the text pieces of a small VERIFY PDF laid out the way WinMSS prints it, for engine
// tests that need a situation the sample Matches don't have (e.g. tied Match Points).
import type { Category, CompetitorClass, DivisionCode, PowerFactor } from '../src/engine/model.ts';
import type { TextPiece } from '../src/pdf/pdfText.ts';

export interface SyntheticStageRow {
  a: number;
  c: number;
  d: number;
  miss: number;
  noShoot?: number;
  procedural?: number;
  specialPenaltyPercent?: number;
  points: number;
  time: number;
}

export interface SyntheticCompetitor {
  number: number;
  division?: DivisionCode;
  class?: CompetitorClass;
  powerFactor?: PowerFactor;
  category?: Category;
  stages: SyntheticStageRow[];
}

const columns = {
  stage: 35,
  hitFactor: 90,
  points: 162,
  a: 205,
  c: 235,
  d: 275,
  specialPenaltyPercent: 310,
  miss: 355,
  noShoot: 395,
  procedural: 435,
  ot: 475,
  time: 515,
};

export function syntheticVerify(
  matchName: string,
  competitors: SyntheticCompetitor[],
): TextPiece[] {
  const pieces: TextPiece[] = [];
  const at = (y: number, x: number, text: string) => pieces.push({ page: 1, x, y, text });

  at(787.25, 20, 'Score Verification By Competitor');
  at(775.43, 20, matchName);
  at(763.43, 20, 'Printed 1 gen 2026 a 10:00');

  let y = 723.61;
  for (const competitor of competitors) {
    at(y, 25, String(competitor.number));
    at(y, 55.53, `COMPETITOR ${competitor.number}`);
    at(y, 250, `DIV: ${competitor.division ?? 'P'}`);
    at(y, 320, `CLASS: ${competitor.class ?? ''}`.trim());
    at(y, 390, `FACTOR: ${competitor.powerFactor ?? 'Minor'}`);
    at(y, 480, `CATEGORY: ${competitor.category ?? ''}`.trim());
    y -= 26.61;
    const headers = ['STG', 'FACTOR', 'PTS', 'A', 'C', 'D', 'Ded.', 'MI', 'NS', 'PE', 'OT', 'Time'];
    Object.values(columns).forEach((x, i) => at(y, x, headers[i]!));
    competitor.stages.forEach((row, i) => {
      y -= 13;
      const hitFactor = row.time > 0 ? row.points / row.time : 0;
      at(y, columns.stage, `Stage ${i + 1}`);
      at(y, columns.hitFactor, comma(hitFactor, 4));
      at(y, columns.points, String(row.points));
      at(y, columns.a, String(row.a));
      at(y, columns.c, String(row.c));
      at(y, columns.d, String(row.d));
      at(y, columns.specialPenaltyPercent, String(row.specialPenaltyPercent ?? 0));
      at(y, columns.miss, String(row.miss));
      at(y, columns.noShoot, String(row.noShoot ?? 0));
      at(y, columns.procedural, String(row.procedural ?? 0));
      at(y, columns.time, comma(row.time, 2));
    });
    y -= 30;
  }
  at(40, 525, 'Page: 1');
  return pieces;
}

function comma(value: number, decimals: number): string {
  return value.toFixed(decimals).replace('.', ',');
}
