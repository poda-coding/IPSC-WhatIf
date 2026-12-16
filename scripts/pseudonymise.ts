// Replaces every person in a sample Match's PDFs with "COMPETITOR <number>", leaving every
// other text piece (numbers, Division, Class, Category, Power Factor, hits, times) untouched.
// Names are found by their place in the layout, then a final check refuses any leftover name.
import { realNamePattern } from '../fixtures/realNamePattern.ts';
import type { TextPiece } from '../src/pdf/pdfText.ts';

export interface SamplePdfs {
  verify: TextPiece[];
  stage?: TextPiece[];
  overall?: TextPiece[];
}

const integer = /^\d+$/;
export function pseudonymise(pdfs: SamplePdfs): SamplePdfs {
  const numberByName = new Map<string, number>();
  const isComstock = pdfs.verify.some(isCompetitorHeader);

  const result: SamplePdfs = {
    verify: isComstock
      ? pseudonymiseComstockVerify(pdfs.verify, numberByName)
      : pseudonymiseSteelChallenge(pdfs.verify, numberByName),
  };
  if (pdfs.stage) result.stage = pseudonymiseStage(pdfs.stage, numberByName);
  if (pdfs.overall) result.overall = pseudonymiseOverall(pdfs.overall, numberByName);

  for (const pieces of Object.values(result) as TextPiece[][])
    assertNoNamesLeft(pieces, numberByName);
  return result;
}

/** VERIFY header row: "<number>  SURNAME, NAME  DIV: P  CLASS: …". */
function pseudonymiseComstockVerify(
  pieces: TextPiece[],
  numberByName: Map<string, number>,
): TextPiece[] {
  const replacements = new Map<TextPiece, string>();
  for (const division of pieces.filter(isCompetitorHeader)) {
    const row = rowOf(pieces, division);
    const number = leftmostInteger(row);
    const names = row.filter((piece) => piece.x > number.x && piece.x < division.x);
    if (names.length !== 1) {
      throw new Error(`VERIFY p${division.page}: expected one name next to ${number.text}`);
    }
    const name = names[0]!;
    remember(numberByName, name.text, Number(number.text));
    replacements.set(name, competitor(Number(number.text)));
  }
  return replace(pieces, replacements);
}

/** Steel Challenge review: rows of "Name, USPSA#, Class, …" with no competitor numbers. */
function pseudonymiseSteelChallenge(
  pieces: TextPiece[],
  numberByName: Map<string, number>,
): TextPiece[] {
  const headers = pieces.filter((piece) => piece.text === 'Name');
  if (headers.length === 0) {
    throw new Error('Unknown VERIFY layout: no Competitor header and no Name column');
  }
  const dataRows = headers
    .flatMap((header) =>
      groupRows(pieces.filter((piece) => piece.page === header.page && piece.y < header.y)),
    )
    .filter((row) => row.length >= 4)
    .map((row) => [...row].sort((a, b) => a.x - b.x));

  const membershipColumnX = dataRows[0]?.[1]?.x;
  const replacements = new Map<TextPiece, string>();
  for (const [name, member] of dataRows as [TextPiece, TextPiece][]) {
    if (membershipColumnX === undefined || Math.abs(member.x - membershipColumnX) > 1) {
      throw new Error(`Steel row at y=${name.y}: no membership number`);
    }
    // Numbered by first appearance; one person can shoot several Divisions.
    if (!numberByName.has(name.text)) numberByName.set(name.text, numberByName.size + 1);
    const number = numberByName.get(name.text)!;
    replacements.set(name, competitor(number));
    replacements.set(member, `MEMBER ${number}`);
  }
  return replace(pieces, replacements);
}

/** STAGE name column: "<number> SURNAME, NAME". */
function pseudonymiseStage(pieces: TextPiece[], numberByName: Map<string, number>): TextPiece[] {
  const nameByNumber = new Map([...numberByName].map(([name, number]) => [number, name]));
  const replacements = new Map<TextPiece, string>();
  for (const piece of pieces) {
    const match = /^(\d+) (.+)$/.exec(piece.text);
    if (!match) continue;
    const number = Number(match[1]);
    const name = nameByNumber.get(number);
    if (name === undefined) continue;
    if (name !== match[2]) {
      throw new Error(`STAGE p${piece.page}: ${number} is not the VERIFY Competitor`);
    }
    replacements.set(piece, `${number} ${competitor(number)}`);
  }
  return replace(pieces, replacements);
}

/** OVERALL lists names without numbers; disqualified Competitors (not in VERIFY) carry a "No.". */
function pseudonymiseOverall(pieces: TextPiece[], numberByName: Map<string, number>): TextPiece[] {
  const replacements = new Map<TextPiece, string>();
  for (const piece of pieces) {
    const number = numberByName.get(piece.text);
    if (number !== undefined) replacements.set(piece, competitor(number));
  }
  for (const heading of pieces.filter((piece) => piece.text === 'Disqualified Shooters')) {
    const nameHeader = pieces.find(
      (p) => p.page === heading.page && p.text === 'Name' && p.y < heading.y,
    );
    if (!nameHeader) {
      throw new Error(`OVERALL p${heading.page}: disqualified list has no Name column`);
    }
    const names = pieces.filter(
      (p) => p.page === heading.page && p.x === nameHeader.x && p.y < nameHeader.y,
    );
    for (const name of names) {
      const number = Number(leftmostInteger(rowOf(pieces, name)).text);
      remember(numberByName, name.text, number);
      replacements.set(name, competitor(number));
    }
  }
  return replace(pieces, replacements);
}

function assertNoNamesLeft(pieces: TextPiece[], numberByName: Map<string, number>): void {
  for (const piece of pieces) {
    const leak =
      realNamePattern.test(piece.text) ||
      [...numberByName.keys()].some((name) => piece.text.includes(name));
    if (leak) {
      throw new Error(`A real name is left on page ${piece.page} at (${piece.x}, ${piece.y})`);
    }
  }
}

function isCompetitorHeader(piece: TextPiece): boolean {
  return piece.text.startsWith('DIV: ');
}

function competitor(number: number): string {
  return `COMPETITOR ${number}`;
}

function remember(numberByName: Map<string, number>, name: string, number: number): void {
  const known = numberByName.get(name);
  if (known !== undefined && known !== number) {
    throw new Error(`One name has two numbers: ${known} and ${number}`);
  }
  numberByName.set(name, number);
}

function rowKey(piece: TextPiece): string {
  return `${piece.page}:${piece.y}`;
}

function rowOf(pieces: TextPiece[], piece: TextPiece): TextPiece[] {
  return pieces.filter((other) => rowKey(other) === rowKey(piece));
}

function groupRows(pieces: TextPiece[]): TextPiece[][] {
  const rows = new Map<string, TextPiece[]>();
  for (const piece of pieces) {
    rows.set(rowKey(piece), [...(rows.get(rowKey(piece)) ?? []), piece]);
  }
  return [...rows.values()];
}

function leftmostInteger(row: TextPiece[]): TextPiece {
  const numbers = row.filter((piece) => integer.test(piece.text)).sort((a, b) => a.x - b.x);
  if (!numbers[0]) throw new Error(`No competitor number on the row at y=${row[0]?.y}`);
  return numbers[0];
}

function replace(pieces: TextPiece[], replacements: Map<TextPiece, string>): TextPiece[] {
  return pieces.map((piece) => {
    const text = replacements.get(piece);
    return text === undefined ? piece : { ...piece, text };
  });
}
