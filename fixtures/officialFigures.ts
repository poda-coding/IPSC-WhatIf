// Test-side readers for the official STAGE and OVERALL fixtures: the figures the engine must
// reproduce. Numbers there are right-aligned, so a value belongs to the column whose header
// starts closest before its left edge, with some slack for wider numbers.
import type { DivisionCode } from '../src/engine/model.ts';
import type { TextPiece } from '../src/pdf/pdfText.ts';
import { readFixture } from './fixtures.ts';

/** One Competitor's line in a STAGE PDF: their figures on one Stage, within their Division. */
export interface OfficialStageFigure {
  division: DivisionCode;
  stage: number;
  competitorNumber: number;
  points: number;
  time: number;
  hitFactor: number;
  stagePoints: number;
  stagePercent: number;
}

/** One Competitor's line in an OVERALL PDF. OVERALL prints names only, never numbers. */
export interface OfficialOverallFigure {
  division: DivisionCode;
  position: number;
  percent: number;
  matchPoints: number;
  name: string;
}

export function readStageFigures(slug: string): OfficialStageFigure[] {
  const figures: OfficialStageFigure[] = [];
  let division = '';
  let stage = 0;
  for (const line of linesOf(readFixture(slug, 'stage'))) {
    const first = line[0]!.text;
    const title = / -- Overall Stage Results$/.exec(first);
    if (title) division = divisionCode(first.slice(0, title.index));
    else if (/^Stage \d+$/.test(first)) stage = Number(first.slice(6));
    else if (/^\d+$/.test(first)) {
      const cell = columnReader(line, {
        points: 50,
        time: 100,
        hitFactor: 159,
        stagePoints: 237,
        stagePercent: 308,
        competitor: 389,
      });
      figures.push({
        division,
        stage,
        competitorNumber: Number(cell('competitor').split(' ')[0]),
        points: number(cell('points')),
        time: number(cell('time')),
        hitFactor: number(cell('hitFactor')),
        stagePoints: number(cell('stagePoints')),
        stagePercent: number(cell('stagePercent')),
      });
    }
  }
  return figures;
}

export function readOverallFigures(slug: string): OfficialOverallFigure[] {
  const figures: OfficialOverallFigure[] = [];
  let division = '';
  for (const line of linesOf(readFixture(slug, 'overall'))) {
    const first = line[0]!.text;
    if (first === 'Disqualified Shooters') break;
    const title = / -- Overall Match Results$/.exec(first);
    if (title) division = divisionCode(first.slice(0, title.index));
    else if (/^\d+$/.test(first)) {
      const cell = columnReader(line, { percent: 50, matchPoints: 100, name: 160, category: 410 });
      figures.push({
        division,
        position: Number(first),
        percent: number(cell('percent')),
        matchPoints: number(cell('matchPoints')),
        name: cell('name'),
      });
    }
  }
  return figures;
}

/** Division titles as STAGE and OVERALL print them, to the codes VERIFY uses. */
const divisionCodes: Record<string, DivisionCode> = {
  PRODUCTION: 'P',
  STANDARD: 'S',
  OPEN: 'O',
  CLASSIC: 'C',
  REVOLVER: 'R',
  OPTICS: 'OP',
  'PRODUCTION OPTICS': 'PO',
  'PCC OPTICS': 'PCO',
  'PCC IRON': 'PCI',
};

function divisionCode(title: string): DivisionCode {
  const code = divisionCodes[title];
  if (!code) throw new Error(`Unknown Division title "${title}"`);
  return code;
}

/** Pieces grouped into printed lines, top to bottom, each sorted left to right. */
function linesOf(pieces: TextPiece[]): TextPiece[][] {
  const lines = new Map<string, TextPiece[]>();
  for (const piece of pieces) {
    const key = `${piece.page}|${piece.y}`;
    lines.set(key, [...(lines.get(key) ?? []), piece]);
  }
  return [...lines.values()]
    .sort((a, b) => a[0]!.page - b[0]!.page || b[0]!.y - a[0]!.y)
    .map((line) => line.sort((a, b) => a.x - b.x));
}

/** Reads a line's cells, given the x from which each column starts (in increasing order). */
function columnReader<Column extends string>(line: TextPiece[], starts: Record<Column, number>) {
  const columns = (Object.entries(starts) as [Column, number][]).sort((a, b) => a[1] - b[1]);
  return (column: Column): string => {
    const index = columns.findIndex(([name]) => name === column);
    const from = columns[index]![1];
    const to = columns[index + 1]?.[1] ?? Infinity;
    const piece = line.find(({ x }) => x >= from && x < to);
    if (!piece) throw new Error(`No ${column} in line "${line.map(({ text }) => text).join(' ')}"`);
    return piece.text;
  };
}

function number(text: string): number {
  return Number(text.replace(',', '.'));
}
