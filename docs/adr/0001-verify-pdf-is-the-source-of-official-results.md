# VERIFY PDF is the single source of Official Results

FITDS publishes several PDFs per Match (OVERALL, STAGE, VERIFY, COMPETITOR, TURNI). We import Official Results only from the WinMSS "Score Verification By Competitor" (VERIFY) PDF, and recompute Hit Factors, Stage Points, Match Points and rankings ourselves. VERIFY is the only file that holds each Competitor's Hit Breakdown, Time, Division, Class, Category and Power Factor. Stage Values are derived as 5 × Scoring Hits, which every sample Match confirms. STAGE and OVERALL may be supplied optionally, but only to check that our recomputation reproduces the official numbers.

## Consequences

- Disqualified Competitors are absent from VERIFY, so they never appear in Official or Scenario Results.
- VERIFY files that are not Comstock score sheets (e.g. Steel Challenge "Review Results") must be rejected on import.
- A future PractiScore importer must produce the same Official Results model, not feed the engine a different shape.
