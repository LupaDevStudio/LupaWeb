import { toIsoDate } from './dates';

describe('toIsoDate', () => {
  it('parses English dates', () => {
    expect(toIsoDate('October 8, 2024')).toBe('2024-10-08');
  });

  it('parses French dates, including "1er"', () => {
    expect(toIsoDate('25 février 2024')).toBe('2024-02-25');
    expect(toIsoDate('1er septembre 2023')).toBe('2023-09-01');
  });

  it('ignores anything else', () => {
    expect(toIsoDate('Coming soon')).toBeUndefined();
    expect(toIsoDate('À venir')).toBeUndefined();
  });
});
