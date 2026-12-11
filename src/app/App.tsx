import { useTranslation } from 'react-i18next';

export function App() {
  const { t } = useTranslation();

  return (
    <div className="layout">
      <header className="site-header">
        <p className="app-name">{t('app.name')}</p>
      </header>

      <main className="content">
        <h1>{t('home.title')}</h1>
        <p>{t('home.intro')}</p>
        <p className="badge">{t('home.comingSoon')}</p>
      </main>

      <footer className="site-footer">
        <p>{t('footer.disclaimer')}</p>
      </footer>
    </div>
  );
}
