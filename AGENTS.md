# AGENTS.md

## Project Overview

Image Cloud — a full-stack image gallery. Client uploads go to Cloudinary (object storage), metadata is saved to Supabase (PostgreSQL). No local disk storage at any point.

## Architecture

```
client/   → Vue 3 + Vite + Tailwind CSS + vue-sonner (notifications)
server/   → Node.js + Express 5 + Multer (memory) + Cloudinary SDK + Supabase client
```

- **Two independent `node_modules/` trees** — install deps separately in `client/` and `server/`.
- Server uses ES modules (`"type": "module"` in both package.json files).
- Server entry: `server/src/app.js`. Client entry: `client/src/main.js`.
- Tailwind v4 via `@tailwindcss/vite` plugin — no `tailwind.config.js` needed.

## Setup

```bash
# 1. Install dependencies
cd client && npm install && cd ..
cd server && npm install && cd ..

# 2. Copy env template and fill in real credentials
cp server/.env.example server/.env

# 3. Run Supabase schema
#    Paste server/schema.sql into Supabase SQL Editor and execute.

# 4. Start both (in separate terminals)
cd server && npm run dev   # → http://localhost:3001
cd client && npm run dev   # → http://localhost:5173
```

## Commands

| Context | Command | Notes |
|---------|---------|-------|
| client dev | `npm run dev` | Vite dev server, port 5173 |
| client build | `npm run build` | Output to `client/dist/` |
| server dev | `npm run dev` | Uses `node --watch` for auto-reload |
| server start | `npm start` | Production start |

## Key Files

- `server/schema.sql` — Supabase table definition. Run manually via SQL Editor.
- `server/.env.example` — All required env vars. Copy to `.env` and fill in.
- `server/src/config/cloudinary.js` — `uploadToCloudinary(buffer)` returns `{url, publicId}`.
- `server/src/config/supabase.js` — Validates env vars on import (fail-fast).
- `server/src/controllers/imageController.js` — Upload flow: Cloudinary → Supabase → response.
- `client/src/services/imageService.js` — Axios wrapper; base URL via `VITE_API_URL` or `localhost:3001`.
- `client/src/components/ImageUploader.vue` — Drag & drop + file input + client validation.
- `client/src/views/Gallery.vue` — Main view: upload section + image grid.

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/health` | Health check |
| GET | `/api/images` | List all images |
| POST | `/api/images` | Upload image (multipart, field `image`) |
| DELETE | `/api/images/:id` | Delete image by UUID |

## Conventions

- **Comments in Spanish** — this is a portfolio project; inline comments explain "why" decisions.
- **No disk writes** — Multer uses `memoryStorage()`. Files go straight to Cloudinary via buffer.
- **Client + server validation** — Client rejects bad formats first (UX), server rejects again (security).
- **Accept formats**: JPEG, PNG, WebP only. Max size: 5MB.
- **Rollback on failure** — If Supabase insert fails after Cloudinary upload, the image is deleted from Cloudinary.
- **Optimistic delete** — Frontend removes the image from state immediately on delete, before server confirms.

## Gotchas

- `node -c src/app.js` is a quick syntax check for the server.
- Frontend builds fine (`vite build` verified).
- The `vite.svg` favicon is in `client/public/`.
- No TypeScript, no ESLint, no test framework configured yet.
- Express 5 is installed (not 4) — error handling middleware signature is `(err, req, res, next)`.
