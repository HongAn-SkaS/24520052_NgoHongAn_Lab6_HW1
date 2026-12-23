# #JusticeForHimassTanVuu Media Social Platform (HW1)

React 19 (createRoot) + TypeScript strict + Zod · Express 5 + Mongoose 8 · Firebase v10 auth · Cloudinary signed direct upload · Pusher delta sync.

## Architecture
Browser → `POST /api/v2/media/sign` (Firebase Bearer, Zod: MIME + ≤ 5 MB) → signed params →
browser uploads straight to Cloudinary (native FormData, XHR progress) →
`POST /api/v2/posts` stores only the CDN URL → Pusher `posts/inserted` → every client merges by `_id`.
No media ever passes through server RAM; the Cloudinary secret exists only in `apps/api/.env`.

## Run
1. Copy `.env.example` into `apps/web/.env` (VITE_* part) and `apps/api/.env` (server part).
2. `npm --prefix apps/api install && npm --prefix apps/web install`
3. `npm --prefix apps/api run dev` and `npm --prefix apps/web run dev`

## Verify
`npm run typecheck && npm run lint && npm run test && npm run e2e`

## Governance
`project-rules.md` · `TASK_DECOMPOSITION.md` · `AI_AUDIT.md`
