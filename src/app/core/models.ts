/** Supported interface languages. */
export type Lang = 'fr' | 'en';

/** A game, as described in `assets/content/app-content-<lang>.json`. */
export interface Game {
  id: string;
  name: string;
  date: string;
  introductionSentence: string;
  vignetteSource: string;
  bannerSource: string;
  storyDescription: string[];
  installation: string;
  languages: string[];
  platforms: string[];
  GooglePlayLink?: string;
  AppStoreLink?: string;
  ItchIoLink?: string;
  ItchIoImage?: string;
  pegi_image?: string;
  trailerId?: string;
  displayImages?: string[];
  displayImagesOrientation?: 'vertical' | 'horizontal';
}

/** A news article, as described in `assets/content/news-content-<lang>.json`. */
export interface News {
  id: string;
  gameId: string;
  name: string;
  date: string;
  vignetteSource: string;
  shortDescription: string;
  tags: string[];
  release: string | null;
  improvements: string[] | null;
  bugsFixed: string[] | null;
}

/** Legal notice content, as described in `assets/content/legal-content-<lang>.json`. */
export interface LegalContent {
  ProtectedContentIntro: string;
  ProtectContentList: string[];
  ProtectContentExp: string;
  ProtectContentOthers: string;
  Licenses: string;
}

/** A block of a game description: either a small heading or a paragraph. */
export interface StoryBlock {
  kind: 'heading' | 'paragraph';
  text: string;
}

/** A section of a privacy policy. Paragraphs and list items may contain simple HTML (`<b>`, `<a>`). */
export interface PrivacySection {
  title: string;
  paragraphs?: string[];
  list?: string[];
}

/**
 * Privacy policy of a game, as described in `assets/content/privacy-content-<lang>.json`.
 * The `{game}` placeholder is replaced by the name of the game.
 */
export interface PrivacyPolicy {
  lastUpdated?: string;
  introduction?: string[];
  sections: PrivacySection[];
}
