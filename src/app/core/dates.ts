const MONTHS: Record<string, number> = {
  january: 1, february: 2, march: 3, april: 4, may: 5, june: 6,
  july: 7, august: 8, september: 9, october: 10, november: 11, december: 12,
  janvier: 1, février: 2, mars: 3, avril: 4, mai: 5, juin: 6,
  juillet: 7, août: 8, septembre: 9, octobre: 10, novembre: 11, décembre: 12,
};

const ENGLISH_DATE = /^([a-z]+) (\d{1,2}), (\d{4})$/u;
const FRENCH_DATE = /^(\d{1,2})(?:er)? ([a-zéû]+) (\d{4})$/u;

/**
 * Convert a human-readable date of the content files ("October 8, 2024",
 * "1er septembre 2023") to ISO 8601 (`2024-10-08`).
 * Returns `undefined` for anything else, such as "Coming soon".
 */
export function toIsoDate(text: string): string | undefined {
  const value = text.trim().toLowerCase();
  let day: string | undefined;
  let month: number | undefined;
  let year: string | undefined;
  const english = ENGLISH_DATE.exec(value);
  const french = FRENCH_DATE.exec(value);
  if (english) {
    [, , day, year] = english;
    month = MONTHS[english[1]!];
  } else if (french) {
    [, day, , year] = french;
    month = MONTHS[french[2]!];
  }
  if (!day || !month || !year) return undefined;
  return `${year}-${String(month).padStart(2, '0')}-${day.padStart(2, '0')}`;
}
