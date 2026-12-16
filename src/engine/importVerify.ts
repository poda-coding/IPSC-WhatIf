// Reads the text pieces of a WinMSS "Score Verification By Competitor" (VERIFY) PDF into
// Official Results. Stage rows are read by column position, not by token order: the OT column
// is always empty, so token order alone is ambiguous. Anything unexpected fails loudly.
import type { TextPiece } from '../pdf/pdfText';
import type {
  Category,
  Competitor,
  CompetitorClass,
  HitBreakdown,
  ImportResult,
  PowerFactor,
  Rejection,
  Stage,
  StageResult,
} from './model';

const title = 'Score Verification By Competitor';

class ImportError extends Error {
  readonly rejection: Rejection;
  constructor(reason: Rejection['reason'], detail: string) {
    super(detail);
    this.rejection = { reason, detail };
  }
}

export function importVerify(pieces: readonly TextPiece[]): ImportResult {
  try {
    return { ok: true, officialResults: readVerify(pieces) };
  } catch (error) {
    if (error instanceof ImportError) return { ok: false, rejection: error.rejection };
    throw error;
  }
}

function readVerify(pieces: readonly TextPiece[]) {
  const lines = linesOf(pieces);
  const titleAt = lines.findIndex((line) => textOf(line) === title);
  if (titleAt < 0) throw new ImportError('not-verify', `No "${title}" title`);
  const matchName = textOf(lines[titleAt + 1] ?? []);
  const printed = textOf(lines[titleAt + 2] ?? []);
  if (!matchName || !printed.startsWith('Printed ')) {
    throw new ImportError('unexpected-layout', 'No Match name and "Printed" line under the title');
  }
  const pageHeader = new Set([title, matchName, printed]);

  const competitors: Competitor[] = [];
  let columns: Map<string, number> | null = null;
  for (const line of lines) {
    const text = textOf(line);
    const first = line[0]!.text;
    if (pageHeader.has(text) || /^Page: \d+$/.test(text)) continue;
    if (line.some((piece) => piece.text.startsWith('DIV:'))) {
      competitors.push(readCompetitorHeader(line));
      columns = null;
    } else if (first === 'STG') {
      columns = new Map(line.map((piece) => [piece.text, piece.x]));
    } else if (/^Stage \d+$/.test(first)) {
      const competitor = competitors.at(-1);
      if (!competitor || !columns) {
        throw new ImportError('unexpected-layout', `Stage row outside a Competitor: "${text}"`);
      }
      const stageNumber = Number(first.slice('Stage '.length));
      if (stageNumber !== competitor.stageResults.length + 1) {
        throw new ImportError(
          'unexpected-layout',
          `Competitor ${competitor.number}: "${first}" out of order`,
        );
      }
      competitor.stageResults.push(readStageRow(line.slice(1), columns, text));
    } else {
      throw new ImportError('unexpected-layout', `Unrecognised line "${text}"`);
    }
  }

  if (competitors.length === 0) throw new ImportError('not-verify', 'No Competitors');
  const stageCount = competitors[0]!.stageResults.length;
  const short = competitors.find(({ stageResults }) => stageResults.length !== stageCount);
  if (stageCount === 0 || short) {
    throw new ImportError(
      'unexpected-layout',
      `Competitors with different numbers of Stages (${short?.number ?? ''})`,
    );
  }

  return { matchName, printed, stages: deriveStages(competitors, stageCount), competitors };
}

/** Scoring Hits from the first Competitor who shot the Stage: A + C + D + Miss. */
function deriveStages(competitors: Competitor[], stageCount: number): Stage[] {
  return Array.from({ length: stageCount }, (_, index) => {
    const scoringHits =
      competitors
        .map(({ stageResults }) => stageResults[index]!.hitBreakdown)
        .map(({ a, c, d, miss }) => a + c + d + miss)
        .find((hits) => hits > 0) ?? 0;
    return { number: index + 1, scoringHits, value: 5 * scoringHits };
  });
}

const classes: Record<string, CompetitorClass> = {
  G: 'GM',
  M: 'M',
  A: 'A',
  B: 'B',
  C: 'C',
  D: 'D',
};
const categories: readonly string[] = ['J', 'L', 'S', 'SS', 'GS', 'LS'] satisfies Category[];
const powerFactors: readonly string[] = ['Major', 'Minor'] satisfies PowerFactor[];

function readCompetitorHeader(line: TextPiece[]): Competitor {
  const [numberPiece, namePiece] = line;
  const number = Number(numberPiece?.text);
  if (!Number.isInteger(number) || !namePiece) {
    throw new ImportError('unexpected-layout', `Unreadable Competitor header "${textOf(line)}"`);
  }
  const field = (label: string) => {
    const piece = line.find(({ text }) => text.startsWith(`${label}:`));
    if (!piece) throw new ImportError('unexpected-layout', `Competitor ${number}: no ${label}`);
    return piece.text.slice(label.length + 1).trim();
  };

  const division = field('DIV');
  const classCode = field('CLASS');
  const powerFactor = field('FACTOR');
  const category = field('CATEGORY');
  if (!division) throw new ImportError('unexpected-layout', `Competitor ${number}: no Division`);
  if (classCode && !classes[classCode]) {
    throw new ImportError('unexpected-layout', `Competitor ${number}: Class "${classCode}"`);
  }
  if (!powerFactors.includes(powerFactor)) {
    throw new ImportError(
      'unexpected-layout',
      `Competitor ${number}: Power Factor "${powerFactor}"`,
    );
  }
  if (category && !categories.includes(category)) {
    throw new ImportError('unexpected-layout', `Competitor ${number}: Category "${category}"`);
  }

  return {
    number,
    name: namePiece.text,
    division,
    class: classCode ? classes[classCode]! : null,
    powerFactor: powerFactor as PowerFactor,
    category: category ? (category as Category) : null,
    stageResults: [],
  };
}

/** VERIFY prints each value at its column header's x. */
function readStageRow(cells: TextPiece[], columns: Map<string, number>, text: string): StageResult {
  const values = new Map<string, string>();
  for (const cell of cells) {
    let nearest: string | null = null;
    for (const [header, x] of columns) {
      if (
        Math.abs(cell.x - x) <= 15 &&
        (nearest === null || Math.abs(cell.x - x) < Math.abs(cell.x - columns.get(nearest)!))
      ) {
        nearest = header;
      }
    }
    if (!nearest || values.has(nearest)) {
      throw new ImportError('unexpected-layout', `Unplaceable value in "${text}"`);
    }
    values.set(nearest, cell.text);
  }
  const value = (header: string) => {
    const cell = values.get(header);
    if (cell === undefined || !/^\d+(,\d+)?$/.test(cell)) {
      throw new ImportError('unexpected-layout', `No ${header} in "${text}"`);
    }
    return Number(cell.replace(',', '.'));
  };

  const hitBreakdown: HitBreakdown = {
    a: value('A'),
    c: value('C'),
    d: value('D'),
    miss: value('MI'),
    noShoot: value('NS'),
    procedural: value('PE'),
  };
  return {
    hitBreakdown,
    specialPenaltyPercent: value('Ded.'),
    points: value('PTS'),
    time: value('Time'),
  };
}

/** Pieces grouped into printed lines, top to bottom and page by page, each left to right. */
function linesOf(pieces: readonly TextPiece[]): TextPiece[][] {
  const sorted = [...pieces].sort((a, b) => a.page - b.page || b.y - a.y || a.x - b.x);
  const lines: TextPiece[][] = [];
  for (const piece of sorted) {
    const line = lines.at(-1);
    const head = line?.[0];
    if (line && head && head.page === piece.page && Math.abs(head.y - piece.y) <= 2) {
      line.push(piece);
    } else lines.push([piece]);
  }
  return lines.map((line) => line.sort((a, b) => a.x - b.x));
}

function textOf(line: TextPiece[]): string {
  return line.map(({ text }) => text).join(' ');
}
