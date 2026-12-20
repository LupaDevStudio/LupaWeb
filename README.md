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

## Project structure

- `src/app/core` : services (translations, content loading, page titles) and data models.
- `src/app/layout` : header and footer.
- `src/app/shared` : reusable components (cards, store buttons, trailer, screenshot gallery, icons).
- `src/app/pages` : one component per page.
- `src/styles.scss` : design tokens (colours, fonts, shadows) and global styles.

## Edit the content

All the editorial content lives in JSON files, one per language, so no code change is needed to publish a game or a news:

- `src/assets/content/app-content-<lang>.json` : the games, in display order (most recent first).
- `src/assets/content/news-content-<lang>.json` : the news, in display order (most recent first).
- `src/assets/content/legal-content-<lang>.json` : the legal information.
- `src/assets/i18n/<lang>.json` : the texts of the interface.

In a game's `storyDescription`, empty strings are ignored and short lines without final punctuation are displayed as subheadings.

## License

The code of this website is licensed under the `Apache License version 2.0`.