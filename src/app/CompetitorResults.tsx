import { useTranslation } from 'react-i18next';
import type { OfficialResults, ScenarioResults } from '../engine';
import { divisionName } from './divisionName';
import { formatNumber } from './format';

interface Props {
  officialResults: OfficialResults;
  results: ScenarioResults;
  competitorNumber: number;
  onBack: () => void;
}

/** A Competitor's Official Results: Division position, Match Points, % and every Stage. */
export function CompetitorResults({ officialResults, results, competitorNumber, onBack }: Props) {
  const { t, i18n } = useTranslation();
  const competitor = officialResults.competitors.find(({ number }) => number === competitorNumber);
  const division = results.divisions.find(({ division }) => division === competitor?.division);
  const entry = division?.ranking.find(
    (candidate) => candidate.competitorNumber === competitorNumber,
  );
  if (!competitor || !division || !entry) return null;

  const format = (value: number, decimals: number) => formatNumber(value, decimals, i18n.language);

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

      <h3>{t('competitor.officialResults')}</h3>
      <dl className="stats">
        <div className="stat">
          <dt>{t('competitor.position')}</dt>
          <dd>
            {t('competitor.positionValue', {
              position: entry.position,
              total: division.ranking.length,
            })}
            {entry.tied && <span className="tied">{t('competitor.tied')}</span>}
          </dd>
        </div>
        <div className="stat">
          <dt>{t('competitor.matchPoints')}</dt>
          <dd>{format(entry.matchPoints, 4)}</dd>
        </div>
        <div className="stat">
          <dt>{t('competitor.percent')}</dt>
          <dd>{t('competitor.percentValue', { percent: format(entry.percent, 2) })}</dd>
        </div>
      </dl>

      <h3>{t('competitor.stages')}</h3>
      <div className="table-scroll">
        <table className="stage-table">
          <thead>
            <tr>
              <th scope="col">{t('stageTable.stage')}</th>
              <th scope="col">{t('stageTable.points')}</th>
              <th scope="col">{t('stageTable.time')}</th>
              <th scope="col">{t('stageTable.hitFactor')}</th>
              <th scope="col">{t('stageTable.stagePoints')}</th>
              <th scope="col">{t('stageTable.stagePercent')}</th>
            </tr>
          </thead>
          <tbody>
            {entry.stages.map((stage) =>
              stage.unshot ? (
                <tr key={stage.stage} className="unshot">
                  <th scope="row">{stage.stage}</th>
                  <td colSpan={5}>{t('competitor.unshot')}</td>
                </tr>
              ) : (
                <tr key={stage.stage}>
                  <th scope="row">{stage.stage}</th>
                  <td>{stage.points}</td>
                  <td>{format(stage.time, 2)}</td>
                  <td>{format(stage.hitFactor, 4)}</td>
                  <td>{format(stage.stagePoints, 4)}</td>
                  <td>{format(stage.stagePercent, 2)}</td>
                </tr>
              ),
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
