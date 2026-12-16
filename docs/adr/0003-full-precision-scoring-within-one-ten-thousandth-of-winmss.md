# Full-precision scoring, matching WinMSS to within 0.0001

The engine computes Hit Factors, Stage Points and Match Points at full (double) precision, and rounds only when it reports a figure: 4 decimals for Hit Factor, Stage Points and Match Points, 2 for Stage and Division percentages. Match Points are the sum of the _unrounded_ Stage Points. We accept that some of our 4-decimal figures differ from WinMSS's by one in the last place, because WinMSS's own printed figures carry that noise and no consistent rounding rule reproduces them.

On the Winter MA3 sample (1,190 STAGE rows, 203 OVERALL rows), recomputing from VERIFY gives:

- **Stage and Division percentages, and positions:** all identical.
- **Hit Factor:** 2 rows one off in the 4th decimal (e.g. 152 / 31,13 = 4,88274997…, printed 4,8828).
- **Stage Points:** about 5% of rows one off in the 4th decimal, in both directions.
- **Match Points:** 37 of 203 one off in the 4th decimal.

The misses look like reduced-precision arithmetic somewhere inside WinMSS (relative errors around 10⁻⁷), not like a rule we could copy.

## Considered Options

None of these did better than full precision; each gave from about 30 to over 1,000 mismatches on the same sample:

- Rounding or truncating the Hit Factor to 4 decimals before dividing.
- Rounding or truncating Stage Points instead of rounding half up.
- Single-precision (float32) arithmetic at various steps, with nearest, toward-zero or upward rounding.
- Rounding the Hit Factor ratio or the percentage to a fixed number of decimals before scaling by the Stage Value.
- Summing rounded Stage Points into Match Points: 98 mismatches, against 37 with unrounded ones.

## Consequences

- Regression tests compare percentages and positions exactly. They allow ±0.0001 on Hit Factor, Stage Points and Match Points.
- A Competitor comparing the app with the official PDF may see the 4th decimal of a Stage Points or Match Points figure differ by one. Positions and percentages always agree.
- The per-Stage Stage Points shown at 4 decimals may not add up exactly to the Match Points shown.
- The STAGE/OVERALL cross-check (#6) must use the same ±0.0001 tolerance, or it would report false mismatches on almost every Match.
- We will ask FITDS how WinMSS rounds. If an exact rule turns up, we adopt it and tighten the tests.
