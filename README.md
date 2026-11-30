# AnimeSage — Emerald redesign

A fresh, locally runnable React + Vite AnimeSage frontend. This version uses AniList's public GraphQL API for anime discovery and keeps the watchlist and episode progress in browser storage.

## Requirements
- Node.js 20 or newer
- npm
- Internet connection for live AniList catalogue data

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (normally http://localhost:5173).

Create a production build:

```bash
npm run build
npm run preview
```

## What's included
- Emerald green visual identity and responsive streaming-style layout
- Dark/light mode toggle saved in `localStorage`
- Trending and popular anime rows powered by AniList
- Search and genre filtering
- Anime detail modal with synopsis, score, genres and AniList link
- Local watchlist with add/remove
- Local Continue Watching tracker with episode controls
- Mobile navigation, loading skeletons, error states and toast feedback

## Project structure

```text
src/
  api/
    anilist.js
  components/
    AnimeCard.jsx
    AnimeModal.jsx
  App.jsx
  main.jsx
  styles.css
index.html
vite.config.js
package.json
```

## Important integration notes

This is a standalone frontend starter, so it does **not** silently assume the endpoints or authentication contract of your existing AnimeSage backend. The watchlist and episode progress in this starter are stored locally in the browser. If you want your existing MongoDB-backed accounts, watchlist and progress to work here, connect the API calls in `src/api/` to the exact routes and response shapes in your backend.

Anime catalogue metadata is fetched from AniList. AnimeSage does not host or provide video streams. Only connect playback to sources you are authorised to use.

## Customisation
- Change brand colours and light/dark theme tokens in `src/styles.css`.
- Change AniList queries in `src/api/anilist.js`.
- Add your backend integration in a new `src/api/backend.js` module.
