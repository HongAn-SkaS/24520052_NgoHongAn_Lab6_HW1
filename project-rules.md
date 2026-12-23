# project-rules.md — Rules for humans and AI agents

## Stack
React 19 (`createRoot`), TypeScript strict, Zod, Express 5, Mongoose 8, Firebase v10+ modular SDK, Cloudinary signed upload, Pusher.

## Verification before every commit
1. `npm run typecheck` → 0 errors
2. `npm run test` (Vitest)
3. `npx playwright test`

## Forbidden
- `ReactDOM.render`, Node `form-data` in browser code, manual multipart boundary headers
- `gridfs-stream`, `multer-gridfs-storage`, any `*.herokuapp.com` URL
- Firebase v8 namespaced SDK, `makeStyles`, Create React App
- Committed secrets or `.env` files; `any` types; `console.log` in JSX
- Clickable `<div>` (use `<button>`); `.map()` without stable `key={_id}`

## Required
- Zod parse at every network boundary (API responses, Pusher payloads, `req.body`)
- Pusher: `unbind_all()` + `disconnect()` on unmount
- Mutations protected by Firebase Bearer token (401 if missing)
- Atomic commits: `type(scope): message`