import type { TFunction } from 'i18next';
import type { DivisionCode } from '../engine';
import { itMessages } from '../i18n/it';

type KnownDivision = keyof typeof itMessages.divisions;

/** A Division's name, or its VERIFY code when the app has no name for it. */
export function divisionName(t: TFunction, code: DivisionCode): string {
  return isKnown(code) ? t(`divisions.${code}`) : code;
}

function isKnown(code: DivisionCode): code is KnownDivision {
  return Object.hasOwn(itMessages.divisions, code);
}
