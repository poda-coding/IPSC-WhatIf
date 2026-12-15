// The pseudonymised sample Matches committed as test fixtures, and the local PDFs they come
// from. The PDFs live in the git-ignored doc/ folder on the maintainer's machine (ADR 0002).
export type FixtureKind = 'verify' | 'stage' | 'overall';

export interface SampleMatch {
  slug: string;
  sources: Partial<Record<FixtureKind, string>>;
}

export const sampleMatches: SampleMatch[] = [
  {
    slug: 'winter-championship-ma3-3',
    sources: { verify: 'doc/verify.pdf', stage: 'doc/stage.pdf', overall: 'doc/overall.pdf' },
  },
  {
    slug: 'campionato-italiano-1',
    sources: { verify: 'doc/samples/1627/verify.pdf', stage: 'doc/samples/1627/stage.pdf' },
  },
  {
    slug: 'master-series-elite',
    sources: { verify: 'doc/samples/1686/verify.pdf', stage: 'doc/samples/1686/stage.pdf' },
  },
  {
    slug: 'pcc-rifle-event-1',
    sources: { verify: 'doc/samples/1670/verify.pdf', stage: 'doc/samples/1670/stage.pdf' },
  },
  {
    // Not a Comstock score sheet: used to test rejection on import.
    slug: 'steel-challenge',
    sources: { verify: 'doc/samples/1559/verify.pdf' },
  },
];
