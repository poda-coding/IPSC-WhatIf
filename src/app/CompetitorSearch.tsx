import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import type { Competitor } from '../engine';
import { divisionName } from './divisionName';

const maxShown = 50;

interface Props {
  competitors: Competitor[];
  query: string;
  onQueryChange: (query: string) => void;
  onChoose: (competitorNumber: number) => void;
}

/** Finds a Competitor by name (any part, accents and case ignored) or competitor number. */
export function CompetitorSearch({ competitors, query, onQueryChange, onChoose }: Props) {
  const { t, i18n } = useTranslation();
  const id = useId();

  const found = competitors
    .filter((competitor) => fitsQuery(competitor, query))
    .sort((a, b) => a.name.localeCompare(b.name, i18n.language) || a.number - b.number);
  const shown = found.slice(0, maxShown);

  return (
    <section className="search">
      <label htmlFor={id} className="search-label">
        {t('search.label')}
      </label>
      <input
        id={id}
        className="search-input"
        type="search"
        autoComplete="off"
        placeholder={t('search.placeholder')}
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
      />
      {found.length === 0 ? (
        <p className="muted">{t('search.nothingFound')}</p>
      ) : (
        <ul className="competitor-list">
          {shown.map((competitor) => (
            <li key={competitor.number}>
              <button
                type="button"
                className="competitor-option"
                onClick={() => onChoose(competitor.number)}
              >
                <span className="competitor-name">{competitor.name}</span>
                <span className="muted">
                  {[
                    t('search.competitorNumber', { number: competitor.number }),
                    divisionName(t, competitor.division),
                  ].join(t('common.separator'))}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {found.length > maxShown && (
        <p className="muted">{t('search.truncated', { shown: maxShown, total: found.length })}</p>
      )}
    </section>
  );
}

function fitsQuery(competitor: Competitor, query: string): boolean {
  const wanted = normalise(query);
  if (wanted === '') return true;
  if (/^\d+$/.test(wanted) && String(competitor.number).startsWith(wanted)) return true;
  return normalise(competitor.name).includes(wanted);
}

function normalise(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim();
}
