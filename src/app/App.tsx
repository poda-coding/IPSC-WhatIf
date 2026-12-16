import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { compute, emptyScenario, type Scenario } from '../engine';
import { CompetitorResults } from './CompetitorResults';
import { CompetitorSearch } from './CompetitorSearch';
import { loadMatch, type LoadedMatch } from './loadMatch';
import { MatchUpload } from './MatchUpload';

type Screen = { kind: 'start' } | { kind: 'loading' } | { kind: 'loaded'; match: LoadedMatch };

export function App() {
  const { t } = useTranslation();
  const [screen, setScreen] = useState<Screen>({ kind: 'start' });
  const [competitorNumber, setCompetitorNumber] = useState<number | null>(null);
  const [query, setQuery] = useState('');
  const [scenario, setScenario] = useState<Scenario>(emptyScenario);

  async function upload(file: File) {
    setScreen({ kind: 'loading' });
    setCompetitorNumber(null);
    setScenario(emptyScenario);
    setQuery('');
    setScreen({ kind: 'loaded', match: await loadMatch(file) });
  }

  /** Each view starts at the top: the search list may have been scrolled far down. */
  function showCompetitor(number: number | null) {
    setCompetitorNumber(number);
    // A Scenario changes one Competitor only: choosing another starts a new one.
    setScenario(number === null ? emptyScenario : { competitorNumber: number, stageChanges: {} });
    window.scrollTo(0, 0);
  }

  const match = screen.kind === 'loaded' && screen.match.ok ? screen.match : null;
  const scenarioResults = useMemo(
    () => (match ? compute(match.officialResults, scenario) : null),
    [match, scenario],
  );

  return (
    <div className="layout">
      <header className="site-header">
        <p className="app-name">{t('app.name')}</p>
      </header>

      <main className="content">
        {match ? (
          <>
            <section className="match-heading">
              <h1>{match.officialResults.matchName}</h1>
              <p className="muted">{match.officialResults.printed}</p>
              <MatchUpload label={t('upload.another')} onFile={upload} quiet />
            </section>
            {competitorNumber === null ? (
              <CompetitorSearch
                competitors={match.officialResults.competitors}
                query={query}
                onQueryChange={setQuery}
                onChoose={showCompetitor}
              />
            ) : (
              <CompetitorResults
                officialResults={match.officialResults}
                officialRanking={match.results}
                scenario={scenario}
                scenarioResults={scenarioResults!}
                competitorNumber={competitorNumber}
                onScenarioChange={setScenario}
                onBack={() => showCompetitor(null)}
              />
            )}
          </>
        ) : (
          <section>
            <h1>{t('home.title')}</h1>
            <p>{t('home.intro')}</p>
            {screen.kind === 'loading' ? (
              <p role="status">{t('upload.loading')}</p>
            ) : (
              <MatchUpload label={t('upload.choose')} onFile={upload} />
            )}
            {screen.kind === 'loaded' && !screen.match.ok && (
              <p className="error" role="alert">
                {t(`upload.problems.${screen.match.problem}`)}
              </p>
            )}
            <p className="muted">{t('upload.privacy')}</p>
          </section>
        )}
      </main>

      <footer className="site-footer">
        <p>{t('footer.disclaimer')}</p>
      </footer>
    </div>
  );
}
