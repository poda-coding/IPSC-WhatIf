import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { formatNumber } from './format';

interface Props {
  stage: number;
  /** Seconds: the Scenario's Time on this Stage. */
  value: number;
  onChange: (time: number) => void;
}

/**
 * A Stage's Time: positive, at most two decimals, comma or point. Each valid keystroke goes
 * straight to the Scenario; an invalid one is flagged and left out until it is fixed, and
 * leaving the field restores the last valid Time.
 */
export function TimeInput({ stage, value, onChange }: Props) {
  const { t, i18n } = useTranslation();
  const errorId = useId();
  const format = (time: number) => formatNumber(time, 2, i18n.language);
  const [draft, setDraft] = useState(() => format(value));
  const valid = parseTime(draft) !== null;

  return (
    <>
      <input
        className="time-input"
        type="text"
        inputMode="decimal"
        autoComplete="off"
        aria-label={t('scenario.timeLabel', { stage })}
        aria-invalid={!valid}
        aria-describedby={valid ? undefined : errorId}
        value={draft}
        onChange={(event) => {
          setDraft(event.target.value);
          const time = parseTime(event.target.value);
          if (time !== null) onChange(time);
        }}
        onBlur={() => setDraft(format(value))}
      />
      {!valid && (
        <span id={errorId} className="field-error" role="alert">
          {t('scenario.invalidTime')}
        </span>
      )}
    </>
  );
}

/** "12,34" or "12.34" → 12.34, "12," → 12 while typing; null for zero, negative, non-numeric or over two decimals. */
function parseTime(text: string): number | null {
  const match = /^\s*(\d+)(?:[.,](\d{0,2}))?\s*$/.exec(text);
  if (!match) return null;
  const time = Number(`${match[1]}.${match[2] || '0'}`);
  return time > 0 ? time : null;
}
