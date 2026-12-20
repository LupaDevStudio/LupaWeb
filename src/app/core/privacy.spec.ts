import { Game, PrivacyPolicy } from './models';
import { gamesWithPrivacyPolicy, resolvePrivacyPolicy } from './privacy';

const game = { id: 'geozzle', name: 'Geozzle' } as Game;
const policy = (title: string): PrivacyPolicy => ({ sections: [{ title, paragraphs: ['{game} text'] }] });

describe('resolvePrivacyPolicy', () => {
  it('prefers the policy of the game and fills its name', () => {
    const resolved = resolvePrivacyPolicy({ default: policy('Default'), geozzle: policy('Own {game}') }, game);
    expect(resolved?.sections[0]).toEqual({ title: 'Own Geozzle', paragraphs: ['Geozzle text'], list: undefined });
  });

  it('falls back on the default policy', () => {
    expect(resolvePrivacyPolicy({ default: policy('Default') }, game)?.sections[0]?.title).toBe('Default');
  });

  it('returns undefined without any policy', () => {
    expect(resolvePrivacyPolicy({}, game)).toBeUndefined();
  });
});

describe('gamesWithPrivacyPolicy', () => {
  it('lists every game when a default policy exists', () => {
    expect(gamesWithPrivacyPolicy({ default: {} }, ['a', 'b'])).toEqual(['a', 'b']);
  });

  it('lists only the games with their own policy otherwise', () => {
    expect(gamesWithPrivacyPolicy({ b: {} }, ['a', 'b'])).toEqual(['b']);
  });
});
