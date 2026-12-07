# groundcheck-frontend

Web app for GroundCheck. Upload a document, paste an AI-generated answer, and see each
claim marked as supported, contradicted or not found, with the evidence it was judged against.

React + Vite + TypeScript. Supabase handles login only; all data goes through the backend
API at `VITE_API_BASE_URL`.

## Running locally

```bash
npm install
cp .env.example .env.local   # add your Supabase URL and anon key
npm run dev                  # http://localhost:5173
```

The backend must be running too — see the `groundcheck-backend` repo. `VITE_API_BASE_URL`
defaults to `http://localhost:8000`.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Dev server with hot reload |
| `npm run build` | Typecheck, then production build |
| `npm run preview` | Serve the production build |
| `npm run lint` | oxlint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Vitest, once |
| `npm run test:watch` | Vitest, watching |

Run `npm run lint && npm run typecheck && npm test` before opening a pull request.

## Documentation

- `docs/SPEC.md` — the API contract this app is built against
- `docs/design/` — design artboards, indexed by `canvas.json`
