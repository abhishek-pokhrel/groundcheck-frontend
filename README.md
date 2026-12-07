# groundcheck-frontend

React + Vite web app for GroundCheck. See `CLAUDE.md` and `docs/SPEC.md`; the visual design is in `docs/design/`.

```bash
npm install
cp .env.example .env.local   # fill in the Supabase URL + anon key; API URL defaults to localhost:8000
npm run dev                  # http://localhost:5173
npm run lint && npm run typecheck && npm test
```

Supabase is used for login only. All data goes through the backend API (`VITE_API_BASE_URL`).
