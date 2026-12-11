# IPSC What-If

A calculator for IPSC match results scored with the Comstock system: it rebuilds a Match's official results and lets a Competitor change a Stage result to see how the ranking would have changed.

## Language

### Match structure

**Match**:
One IPSC competition with one set of published results (one VERIFY PDF), e.g. "3^ Prova Winter Championship - MA3". It is made of several Stages and shot in several Divisions. An event published as several result sets (e.g. a PCC session and a Rifle session) is several Matches.
_Avoid_: Competition, race, gara (in code/docs)

**Match Type**:
The FITDS series a Match belongs to (Winter Championship, Campionato Italiano, Campionato Federale, Summer Race…).
_Avoid_: Tipologia, competition type

**Macro Area**:
The FITDS geographic area a regional Match is held for (MA1…MA9).
_Avoid_: Region, zone

**Division**:
An equipment group (Production, Standard, Open, Classic, Revolver, Optics, Production Optics, PCC Optics, PCC Iron, MiniRifle…). Competitors are ranked only against others in the same Division.
_Avoid_: Category, class (they mean other things)

**Stage**:
One course of fire within a Match. Each Stage is scored on its own, Division by Division.
_Avoid_: Esercizio, course (in code/docs)

**Stage Value**:
The maximum points available on a Stage (e.g. 60, 120, 160): five times its Scoring Hits. It is the Stage Points the Stage winner gets.
_Avoid_: Max points, stage max

**Scoring Hits**:
The number of hits a Stage asks for (two per paper target, one per steel). Every Competitor's A + C + D + Miss on that Stage adds up to it.
_Avoid_: Round count, shots

### People

**Competitor**:
A shooter entered in a Match in one Division, identified in official results by their competitor number.
_Avoid_: Shooter, athlete, user (the app user is not necessarily the Competitor)

**Class**:
A Competitor's skill grade: GM, M, A, B, C, D.
_Avoid_: Category, level

**Power Factor**:
Major or Minor, declared per Competitor for the Match. It sets how much C and D hits are worth.
_Avoid_: Factor (clashes with Hit Factor), PF (outside code)

**Category**:
An age or gender group a Competitor may belong to: J Junior, L Lady, S Senior, SS Super Senior, GS Grand Senior, LS Lady Senior. Each Competitor has at most one; LS is a Category of its own, not Lady plus Senior. Category results are the Division results filtered, not re-scored.
_Avoid_: Class

### Comstock scoring

**Stage Result**:
A Competitor's raw outcome on one Stage: their Hit Breakdown and their Time.
_Avoid_: Score (ambiguous)

**Hit Breakdown**:
The counts of A, C, D, Miss, No-Shoot and Procedural a Competitor had on one Stage.
_Avoid_: Hits, score sheet

**A / C / D**:
Scoring zones hit. A is worth 5; C is worth 4 at Major and 3 at Minor; D is worth 2 at Major and 1 at Minor.
_Avoid_: Alpha/Charlie/Delta (in code)

**Miss / No-Shoot / Procedural**:
Penalties, each costing 10 points. A Miss is a required hit not made, a No-Shoot is a hit on a no-shoot target, and a Procedural is a rule breach.
_Avoid_: Mike, NS/PE (outside code), penalty (ambiguous)

**Special Penalty**:
A percentage (1–20%) of a Competitor's Points on a Stage, deducted when the Range Master lets them skip a requirement they cannot physically meet, e.g. strong-hand-only shooting after an injury (IPSC rule 10.2.10). The Ded. column in VERIFY.
_Avoid_: Deduction, Ded. (outside code)

**Points**:
A Competitor's points on a Stage: the A/C/D values minus penalties, never below zero, then reduced by any Special Penalty (the PTS column).
_Avoid_: Score, raw score

**Time**:
The time a Competitor took to shoot a Stage, in seconds.

**Hit Factor**:
Points divided by Time for one Competitor on one Stage.
_Avoid_: HF (outside code), factor

**Stage Points**:
A Competitor's share of the Stage Value: their Hit Factor divided by the best Hit Factor in their Division on that Stage, times the Stage Value.
_Avoid_: Stage score, match points

**Match Points**:
The sum of a Competitor's Stage Points across all Stages. Division ranking is by Match Points; the percentage is relative to the Division winner.
_Avoid_: Total, overall score

**Class Ranking**:
A ranking computed within one Division and one Class only (GM and M included): the best Hit Factor *within that Class* sets each Stage's 100%. Competitors without a Class are not in any Class Ranking. FITDS calls it "Classifica ABCD ricalcolata".
_Avoid_: Class results (ambiguous with the filtered Division ranking)

**Disqualification**:
The removal of a Competitor from the whole Match. A disqualified Competitor has no ranking.
_Avoid_: DQ (outside code)

### What-if

**Official Results**:
A Match's results as published by the match organiser, imported untouched.
_Avoid_: Real results, original results

**Scenario**:
A set of changes to one Competitor's Stage Results, applied on top of the Official Results. Every other Competitor's Stage Results stay as they were, but their Stage Points can still move.
_Avoid_: Simulation, what-if (in code), edit

**Scenario Results**:
The rankings recomputed from the Official Results with a Scenario applied.
_Avoid_: Simulated results, new results
