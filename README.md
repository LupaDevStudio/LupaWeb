# LupaDevStudio Website

![License](https://img.shields.io/github/license/LupaDevStudio/TramwayCollector)
[![Netlify Status](https://api.netlify.com/api/v1/badges/aa9938ed-22c1-46eb-b0a5-9f50c32b67d2/deploy-status)](https://app.netlify.com/sites/lupadevstudio/deploys)

This is the code used for the LupaDevStudio's website available at the url : [lupadevstudio.com](http://lupadevstudio.com)

## Requirements

The website is built with [Angular](https://angular.dev) 22 and requires Node.js 22.22 or later (see `.nvmrc`).

## Install

To install the dependencies, use the command : `npm install`

## Testing

- To run the website locally, use the command : `npm start`, then open [localhost:4200](http://localhost:4200).
- To run the unit tests, use the command : `npm test`

## Build

To build the website, use the command : `npm run build`. The output is written to `dist/webapp`, which is the folder published by Netlify (see `netlify.toml`).

Every page (in both languages, including each game and news page) is prerendered to static HTML at build time, for search engines and faster first display. The build also generates `sitemap.xml`, `robots.txt` and `404.html` (see `scripts/postbuild.mjs`). Each page declares its canonical URL, its language versions (`hreflang`), its Open Graph image and schema.org structured data (organisation, games, articles, breadcrumbs). There is no catch-all rewrite on Netlify: unknown URLs get a real 404 status. New games and news are prerendered automatically from the content files.

## Languages and theme

- English pages have no prefix (`/applications/geozzle`), French pages are under `/fr` (`/fr/applications/geozzle`). A French-speaking visitor is redirected to the French pages on their first visit; the language chosen with the switch is remembered.
- The site follows the light or dark theme of the system; the visitor can override it with the button of the header. The colours of both themes are defined in `src/styles.scss`.

## Project structure

- `src/app/core` : services (translations, content loading, page titles, theme) and data models.
- `src/app/app.routes.server.ts` : the list of prerendered routes.
- `src/app/layout` : header and footer.
- `src/app/shared` : reusable components (cards, store buttons, trailer, screenshot gallery, icons).
- `src/app/pages` : one component per page.
- `src/styles.scss` : design tokens (colours, fonts, shadows) and global styles.

## Edit the content

All the editorial content lives in JSON files, one per language, so no code change is needed to publish a game or a news.

The content files are bundled with the application, so a change needs a new build to appear on the site.

- `src/assets/content/app-content-<lang>.json` : the games, in display order (most recent first).
- `src/assets/content/news-content-<lang>.json` : the news, in display order (most recent first).
- `src/assets/content/legal-content-<lang>.json` : the legal information.
- `src/assets/content/privacy-content-<lang>.json` : the privacy policies of the games (see below).
- `src/assets/i18n/<lang>.json` : the texts of the interface.

### Privacy policies

Each game can have a privacy policy, displayed at `/applications/<game id>/privacy` (and `/fr/applications/<game id>/privacy` in French). The policies are defined by game id in `privacy-content-<lang>.json`; the `default` entry, if present, is used by every game that has no policy of its own. In all texts, `{game}` is replaced by the name of the game, and paragraphs and list items may contain simple HTML such as `<b>` or `<a href="...">`. A game without any policy has no privacy page and no link to it.

```json
{
  "default": {
    "lastUpdated": "20 décembre 2026",
    "introduction": ["Cette politique décrit comment <b>{game}</b> traite vos données."],
    "sections": [
      {
        "title": "Données collectées",
        "paragraphs": ["..."],
        "list": ["...", "..."]
      }
    ]
  },
  "geozzle": {
    "sections": [{ "title": "...", "paragraphs": ["..."] }]
  }
}
```

In a game's `storyDescription`, empty strings are ignored and short lines without final punctuation are displayed as subheadings.

## License

The code of this website is licensed under the `Apache License version 2.0`.