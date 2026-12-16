// Italian messages: the only locale for now. Every user-facing string lives here.
// Keep glossary terms (CONTEXT.md) consistent across translations.
export const itMessages = {
  app: {
    name: 'IPSC What-if',
  },
  common: {
    separator: ' · ',
  },
  home: {
    title: 'Cosa sarebbe successo se…',
    intro:
      'Carica il PDF VERIFY di una gara, scegli un tiratore e cambia i suoi tempi per vedere come sarebbe cambiata la classifica.',
  },
  upload: {
    choose: 'Carica il PDF VERIFY',
    another: 'Carica un altro PDF',
    privacy: 'Il PDF viene letto sul tuo dispositivo: non viene inviato a nessuno.',
    loading: 'Lettura del PDF in corso…',
    problems: {
      'unreadable-pdf': 'Impossibile leggere il file: assicurati che sia un PDF valido.',
      failed: "Si è verificato un errore imprevisto durante l'importazione del PDF.",
      'not-verify':
        'Questo PDF non è un VERIFY ("Score Verification By Competitor") di una gara a punteggio Comstock.',
      'unexpected-layout':
        "Il VERIFY ha un formato che l'app non riconosce, quindi non è stato importato per non mostrare risultati sbagliati.",
    },
  },
  search: {
    label: 'Cerca un tiratore',
    placeholder: 'Nome o numero di gara',
    nothingFound: 'Nessun tiratore corrisponde alla ricerca.',
    truncated: 'Mostrati {{shown}} tiratori su {{total}}: affina la ricerca.',
    competitorNumber: 'N. {{number}}',
  },
  competitor: {
    back: 'Cambia tiratore',
    results: 'Risultati',
    officialResults: 'Ufficiali',
    scenarioResults: 'Scenario',
    difference: 'Differenza',
    unchanged: 'invariata',
    positionsUp_one: '↑ {{count}} posizione',
    positionsUp_other: '↑ {{count}} posizioni',
    positionsDown_one: '↓ {{count}} posizione',
    positionsDown_other: '↓ {{count}} posizioni',
    position: 'Posizione',
    positionValue: '{{position}}° su {{total}}',
    tied: 'pari merito',
    matchPoints: 'Punti gara',
    percent: 'Percentuale',
    percentValue: '{{percent}}%',
    class: 'Classe {{class}}',
    noClass: 'Senza classe',
    category: 'Categoria {{category}}',
    stages: 'Stage',
    unshot: 'non effettuato',
  },
  scenario: {
    hint: "Modifica il tempo di uno stage per vedere come sarebbe cambiata la classifica. Sotto ogni valore modificato c'è quello ufficiale.",
    timeLabel: 'Tempo dello stage {{stage}}, in secondi',
    invalidTime: 'Inserisci un tempo maggiore di zero, con al massimo due decimali.',
    edited: 'modificato',
    official: 'Ufficiale:',
    resetStage: 'Ripristina lo stage {{stage}}',
    resetAll: 'Ripristina tutto',
    winnerChange: {
      became: 'Diventa vincitore dello stage.',
      lost: 'Non è più vincitore dello stage.',
      margin: 'Resta vincitore dello stage, con un Hit Factor diverso.',
      rescaled:
        'Il miglior Hit Factor è cambiato: i punti stage di tutti i tiratori della divisione sono stati ricalcolati.',
    },
  },
  stageTable: {
    stage: 'Stage',
    points: 'Punti',
    time: 'Tempo',
    hitFactor: 'Hit Factor',
    stagePoints: 'Punti stage',
    stagePercent: '%',
  },
  powerFactor: {
    Major: 'Major',
    Minor: 'Minor',
  },
  divisions: {
    P: 'Production',
    S: 'Standard',
    O: 'Open',
    C: 'Classic',
    R: 'Revolver',
    OP: 'Optics',
    PO: 'Production Optics',
    PCO: 'PCC Optics',
    PCI: 'PCC Iron',
  },
  footer: {
    disclaimer:
      "Strumento non ufficiale, non affiliato a FITDS né a IPSC. Gli unici risultati ufficiali sono quelli pubblicati dall'organizzatore della gara.",
  },
} as const;

export type Messages = typeof itMessages;
