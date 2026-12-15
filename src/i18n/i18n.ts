import i18next, { type i18n } from 'i18next';
import { itMessages } from './it';

/** A fresh, synchronously initialised i18n instance. Italian is the only locale for now. */
export function createI18n(): i18n {
  const instance = i18next.createInstance();
  void instance.init({
    resources: { it: { translation: itMessages } },
    lng: 'it',
    initAsync: false,
    interpolation: { escapeValue: false }, // React already escapes output.
  });
  return instance;
}
