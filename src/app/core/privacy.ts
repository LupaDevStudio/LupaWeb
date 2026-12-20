import { Game, PrivacyPolicy } from './models';

/** Key of the privacy policy shared by the games without their own one. */
export const DEFAULT_PRIVACY_KEY = 'default';

/** Replace the `{game}` placeholder by the name of the game. */
function fillGameName(text: string, game: Game): string {
  return text.replaceAll('{game}', game.name);
}

/**
 * Privacy policy of a game: its own entry, otherwise the `default` entry,
 * with `{game}` replaced by the name of the game. `undefined` if neither exists.
 */
export function resolvePrivacyPolicy(policies: Record<string, PrivacyPolicy>, game: Game): PrivacyPolicy | undefined {
  const policy = policies[game.id] ?? policies[DEFAULT_PRIVACY_KEY];
  if (!policy) return undefined;
  const fill = (text: string) => fillGameName(text, game);
  return {
    lastUpdated: policy.lastUpdated,
    introduction: policy.introduction?.map(fill),
    sections: policy.sections.map((section) => ({
      title: fill(section.title),
      paragraphs: section.paragraphs?.map(fill),
      list: section.list?.map(fill),
    })),
  };
}

/** Ids of the games that have a privacy policy (their own one or the default one). */
export function gamesWithPrivacyPolicy(policies: Record<string, unknown>, gameIds: readonly string[]): string[] {
  return DEFAULT_PRIVACY_KEY in policies ? [...gameIds] : gameIds.filter((id) => id in policies);
}
