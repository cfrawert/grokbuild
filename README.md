# Shelf

A personal diary for films, shows, vinyl, podcasts, and books. Search a catalog, say what you finished, or snap a cover. There is no account inside the app.

## Run it

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The first visit seeds a short diary so the shelf is not empty. Your own logs are stored in Postgres when the app is published, and in `.pglite/` when you run it on your machine.

## Keys

| Variable | Used for |
| --- | --- |
| `OPENROUTER_API_KEY` | Natural-language logs and cover photos. Default model is `google/gemini-2.5-flash` (`OPENROUTER_MODEL`). |
| `TMDB_API_KEY` | Live film and TV search. Without it, those shelves use labeled samples. |
| `DISCOGS_TOKEN` | Live vinyl search. Without it, vinyl uses labeled samples. |

Podcasts use the iTunes Search API and books use Open Library. Neither needs a key.

Press `/` to focus the bar. A sentence such as “I finished Dune last night, 4 stars” is sent to the model. A bare title searches the catalogs. Nothing is saved until you confirm the log.
