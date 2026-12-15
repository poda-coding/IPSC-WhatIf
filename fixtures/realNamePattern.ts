/** How results PDFs print a person: "SURNAME, NAME" (any case, accents, several words). */
export const realNamePattern = /\p{L}[\p{L}'’.\- ]*, \p{L}/u;
