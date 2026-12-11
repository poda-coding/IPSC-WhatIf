import 'i18next';
import type { Messages } from './it';

// Typed keys: t('some.missing.key') is a compile error.
declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'translation';
    resources: { translation: Messages };
  }
}
