// Italian messages: the only locale for now. Every user-facing string lives here.
// Keep glossary terms (CONTEXT.md) consistent across translations.
export const itMessages = {
  app: {
    name: 'IPSC What-if',
  },
  home: {
    title: 'Cosa sarebbe successo se…',
    intro:
      'Presto potrai caricare il PDF VERIFY di una gara, scegliere un tiratore e cambiare i suoi risultati di stage per vedere come sarebbe cambiata la classifica.',
    comingSoon: 'In costruzione',
  },
  footer: {
    disclaimer:
      "Strumento non ufficiale, non affiliato a FITDS né a IPSC. Gli unici risultati ufficiali sono quelli pubblicati dall'organizzatore della gara.",
  },
} as const;

export type Messages = typeof itMessages;
