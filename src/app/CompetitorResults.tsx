import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type {
  DivisionRanking,
  OfficialResults,
  RankedCompetitor,
  Scenario,
  ScenarioResults,
  StageFigures,
} from '../engine';
import { divisionName } from './divisionName';
import { formatNumber } from './format';
import { TimeInput } from './TimeInput';

interface Props {
  officialResults: OfficialResults;
  /** The Official Results, ranked. */
  officialRanking: ScenarioResults;
  scenario: Scenario;
  scenarioResults: ScenarioResults;
  competitorNumber: number;
  onScenarioChange: (scenario: Scenario) => void;
  onBack: () => void;
}

/**
 * A Competitor's Official Results beside their Scenario Results: Division position, Match
 * Points, % and every Stage, with the Time of each Stage open to editing.
 */
export function CompetitorResults({
  officialResults,
  officialRanking,
  scenario,
  scenarioResults,
  competitorNumber,
  onScenarioChange,
  onBack,
}: Props) {
  const { t, i18n } = useTranslation();
  // Bumped on every reset: it remounts the Time inputs, so they drop any half-typed value.
  const [inputGeneration, setInputGeneration] = useState(0);
  const competitor = officialResults.competitors.find(({ number }) => number === competitorNumber);
  const official = findStanding(officialRanking, competitor?.division, competitorNumber);
  const scenarioStanding = findStanding(scenarioResults, competitor?.division, competitorNumber);
  if (!competitor || !official || !scenarioStanding) return null;

  const format = (value: number, decimals: number) => formatNumber(value, decimals, i18n.language);
  const changed = (stage: number) => Object.hasOwn(scenario.stageChanges, stage);
  const anyChanged = Object.keys(scenario.stageChanges).length > 0;

  /** A Time back at the official one drops the Stage's change rather than storing it. */
  function setTime(stage: number, officialTime: number, time: number) {
    const others = withoutStage(scenario, stage);
    onScenarioChange({
      competitorNumber,
      stageChanges: time === officialTime ? others : { ...others, [stage]: { time } },
    });
  }

  function resetStage(stage: number) {
    onScenarioChange({ competitorNumber, stageChanges: withoutStage(scenario, stage) });
    setInputGeneration((generation) => generation + 1);
  }

  function resetAll() {
    onScenarioChange({ competitorNumber, stageChanges: {} });
    setInputGeneration((generation) => generation + 1);
  }

  const positionMove = official.entry.position - scenarioStanding.entry.position;
  // Differences of the figures as shown, so they always add up on screen.
  const matchPointsMove = scenarioStanding.entry.matchPoints - official.entry.matchPoints;
  const percentMove = scenarioStanding.entry.percent - official.entry.percent;
  const signed = (value: number, decimals: number) =>
    `${value > 0 ? '+' : ''}${format(value, decimals)}`;

  return (
    <section className="competitor">
      <button type="button" className="button button-quiet" onClick={onBack}>
        {t('competitor.back')}
      </button>

      <h2 className="competitor-heading">{competitor.name}</h2>
      <p className="muted">
        {[
          t('search.competitorNumber', { number: competitor.number }),
          divisionName(t, competitor.division),
          t(`powerFactor.${competitor.powerFactor}`),
          competitor.class
            ? t('competitor.class', { class: competitor.class })
            : t('competitor.noClass'),
          competitor.category && t('competitor.category', { category: competitor.category }),
        ]
          .filter(Boolean)
          .join(t('common.separator'))}
      </p>

      <h3>{t('competitor.results')}</h3>
      <div className="table-scroll">
        <table className="comparison-table">
          <thead>
            <tr>
              <td />
              <th scope="col">{t('competitor.officialResults')}</th>
              <th scope="col">{t('competitor.scenarioResults')}</th>
              <th scope="col">{t('competitor.difference')}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">{t('competitor.position')}</th>
              <td>{position(official)}</td>
              <td>{position(scenarioStanding)}</td>
              <td className={moveClass(positionMove)}>
                {positionMove === 0
                  ? t('competitor.unchanged')
                  : t(positionMove > 0 ? 'competitor.positionsUp' : 'competitor.positionsDown', {
                      count: Math.abs(positionMove),
                    })}
              </td>
            </tr>
            <tr>
              <th scope="row">{t('competitor.matchPoints')}</th>
              <td>{format(official.entry.matchPoints, 4)}</td>
              <td>{format(scenarioStanding.entry.matchPoints, 4)}</td>
              <td className={moveClass(matchPointsMove)}>{signed(matchPointsMove, 4)}</td>
            </tr>
            <tr>
              <th scope="row">{t('competitor.percent')}</th>
              <td>
                {t('competitor.percentValue', { percent: format(official.entry.percent, 2) })}
              </td>
              <td>
                {t('competitor.percentValue', {
                  percent: format(scenarioStanding.entry.percent, 2),
                })}
              </td>
              <td className={moveClass(percentMove)}>{signed(percentMove, 2)}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="stages-heading">
        <h3>{t('competitor.stages')}</h3>
        {anyChanged && (
          <button type="button" className="button button-quiet" onClick={resetAll}>
            {t('scenario.resetAll')}
          </button>
        )}
      </div>
      <p className="muted">{t('scenario.hint')}</p>
      <div className="table-scroll">
        <table className="stage-table">
          <thead>
            <tr>
              <th scope="col">{t('stageTable.stage')}</th>
              <th scope="col">{t('stageTable.time')}</th>
              <th scope="col">{t('stageTable.points')}</th>
              <th scope="col">{t('stageTable.hitFactor')}</th>
              <th scope="col">{t('stageTable.stagePoints')}</th>
              <th scope="col">{t('stageTable.stagePercent')}</th>
            </tr>
          </thead>
          {scenarioStanding.entry.stages.map((stage, stageIndex) => {
            const officialStage = official.entry.stages[stageIndex]!;
            const divisionStage = scenarioStanding.division.stages[stageIndex]!;
            const compared = (figure: ComparedFigure, decimals: number) => (
              <Compared
                scenario={format(stage[figure], decimals)}
                official={format(officialStage[figure], decimals)}
              />
            );
            return (
              <tbody key={stage.stage} className={changed(stage.stage) ? 'edited' : undefined}>
                {officialStage.unshot ? (
                  <tr className="unshot">
                    <th scope="row">{stage.stage}</th>
                    <td colSpan={5}>{t('competitor.unshot')}</td>
                  </tr>
                ) : (
                  <tr>
                    <th scope="row">
                      {stage.stage}
                      {changed(stage.stage) && (
                        <span className="badge">{t('scenario.edited')}</span>
                      )}
                    </th>
                    <td className="time-cell">
                      <TimeInput
                        key={`${stage.stage}-${inputGeneration}`}
                        stage={stage.stage}
                        value={stage.time}
                        onChange={(time) => setTime(stage.stage, officialStage.time, time)}
                      />
                      {changed(stage.stage) && (
                        <OfficialFigure>{format(officialStage.time, 2)}</OfficialFigure>
                      )}
                    </td>
                    <td>{compared('points', 0)}</td>
                    <td>{compared('hitFactor', 4)}</td>
                    <td>{compared('stagePoints', 4)}</td>
                    <td>{compared('stagePercent', 2)}</td>
                  </tr>
                )}
                {(changed(stage.stage) || divisionStage.bestHitFactorChanged) && (
                  <tr className="stage-note">
                    <td colSpan={6}>
                      {divisionStage.bestHitFactorChanged && (
                        <p className="winner-change">
                          <strong>
                            {t(winnerChange(officialStage.stageWinner, stage.stageWinner))}
                          </strong>
                          <span>{t('scenario.winnerChange.rescaled')}</span>
                        </p>
                      )}
                      {changed(stage.stage) && (
                        <button
                          type="button"
                          className="button button-quiet"
                          onClick={() => resetStage(stage.stage)}
                        >
                          {t('scenario.resetStage', { stage: stage.stage })}
                        </button>
                      )}
                    </td>
                  </tr>
                )}
              </tbody>
            );
          })}
        </table>
      </div>
    </section>
  );

  function position({ division, entry }: { division: DivisionRanking; entry: RankedCompetitor }) {
    return (
      <>
        {t('competitor.positionValue', {
          position: entry.position,
          total: division.ranking.length,
        })}
        {entry.tied && <span className="tied">{t('competitor.tied')}</span>}
      </>
    );
  }
}

type ComparedFigure = keyof Pick<
  StageFigures,
  'points' | 'hitFactor' | 'stagePoints' | 'stagePercent'
>;

function withoutStage({ stageChanges }: Scenario, stage: number): Scenario['stageChanges'] {
  return Object.fromEntries(
    Object.entries(stageChanges).filter(([edited]) => edited !== String(stage)),
  );
}

/** A Scenario figure, with the official one under it when they differ. */
function Compared({ scenario, official }: { scenario: string; official: string }) {
  if (scenario === official) return scenario;
  return (
    <>
      <span className="changed">{scenario}</span>
      <OfficialFigure>{official}</OfficialFigure>
    </>
  );
}

/** The official figure under a changed one. */
function OfficialFigure({ children }: { children: string }) {
  const { t } = useTranslation();
  return (
    <span className="was">
      <span className="visually-hidden">{t('scenario.official')}</span>
      {children}
    </span>
  );
}

function moveClass(change: number): string | undefined {
  if (change > 0) return 'better';
  if (change < 0) return 'worse';
  return undefined;
}

/** Only the edited Competitor's Hit Factor moves, so they are on one side of the change. */
function winnerChange(wasWinner: boolean, isWinner: boolean) {
  if (!wasWinner) return 'scenario.winnerChange.became' as const;
  if (!isWinner) return 'scenario.winnerChange.lost' as const;
  return 'scenario.winnerChange.margin' as const;
}

function findStanding(results: ScenarioResults, division: string | undefined, number: number) {
  const ranking = results.divisions.find((candidate) => candidate.division === division);
  const entry = ranking?.ranking.find((candidate) => candidate.competitorNumber === number);
  return ranking && entry ? { division: ranking, entry } : null;
}
