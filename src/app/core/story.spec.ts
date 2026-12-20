import { collectTags, toStoryBlocks } from './story';

describe('toStoryBlocks', () => {
  it('drops empty lines and detects short headings', () => {
    const blocks = toStoryBlocks(['🌐 Discover the world', '', 'Travel across the six continents.']);
    expect(blocks).toEqual([
      { kind: 'heading', text: '🌐 Discover the world' },
      { kind: 'paragraph', text: 'Travel across the six continents.' },
    ]);
  });

  it('keeps long lines as paragraphs even without final punctuation', () => {
    const line = 'A'.repeat(80);
    expect(toStoryBlocks([line])).toEqual([{ kind: 'paragraph', text: line }]);
  });
});

describe('collectTags', () => {
  it('returns distinct tags in first-seen order', () => {
    expect(collectTags([{ tags: ['Geozzle', 'iOS'] }, { tags: ['Android', 'Geozzle'] }])).toEqual([
      'Geozzle',
      'iOS',
      'Android',
    ]);
  });
});
