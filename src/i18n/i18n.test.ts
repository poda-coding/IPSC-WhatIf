import { describe, expect, it } from 'vitest';
import { createI18n } from './i18n';

describe('i18n layer', () => {
  it('speaks Italian as its only locale', () => {
    const i18n = createI18n();

    expect(i18n.language).toBe('it');
  });

  it('names the app "IPSC What-if"', () => {
    const { t } = createI18n();

    expect(t('app.name')).toBe('IPSC What-if');
  });

  it('carries the footer disclaimer in Italian', () => {
    const { t } = createI18n();

    expect(t('footer.disclaimer')).toBe(
      "Strumento non ufficiale, non affiliato a FITDS né a IPSC. Gli unici risultati ufficiali sono quelli pubblicati dall'organizzatore della gara.",
    );
  });
});
