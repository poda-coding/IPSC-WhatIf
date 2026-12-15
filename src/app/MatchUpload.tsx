import { useId } from 'react';

interface Props {
  label: string;
  onFile: (file: File) => void;
  /** A secondary, less prominent button. */
  quiet?: boolean;
}

/** A PDF picker styled as a button. The file never leaves the device. */
export function MatchUpload({ label, onFile, quiet = false }: Props) {
  const id = useId();
  return (
    <div className="upload">
      <label htmlFor={id} className={quiet ? 'button button-quiet' : 'button'}>
        {label}
      </label>
      <input
        id={id}
        className="visually-hidden"
        type="file"
        accept="application/pdf,.pdf"
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = ''; // Choosing the same file again still triggers a change.
          if (file) onFile(file);
        }}
      />
    </div>
  );
}
