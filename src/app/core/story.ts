import { StoryBlock } from './models';

const SENTENCE_END = /[.!?…:)]$/u;
const HEADING_MAX_LENGTH = 60;

/**
 * Turn the raw `storyDescription` lines of a game into structured blocks.
 *
 * Empty lines are dropped and short lines without final punctuation
 * (e.g. "🌐 Discover the world") are treated as headings.
 */
export function toStoryBlocks(lines: readonly string[]): StoryBlock[] {
  return lines
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .map((text) => ({
      kind: text.length <= HEADING_MAX_LENGTH && !SENTENCE_END.test(text) ? 'heading' : 'paragraph',
      text,
    }));
}

/** Collect the distinct tags of a list of news, keeping their first-seen order. */
export function collectTags(news: readonly { tags: string[] }[]): string[] {
  return [...new Set(news.flatMap((item) => item.tags))];
}
