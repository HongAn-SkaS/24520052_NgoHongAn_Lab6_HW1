# TASK_DECOMPOSITION.md — HW1: #JusticeForHimassTanVuu Media Social Platform

**Stack:** React 19 (createRoot) + TS strict + Zod · Express 5 + Mongoose 8 · Firebase v10+ auth · Cloudinary signed direct upload · Pusher delta sync
**Decision:** Cloudinary signed upload is used because it accepts native `FormData` (matches the HW1 spec) and XHR gives real upload progress.

## Work Breakdown Structure

| ID | Task | Deliverable / Acceptance check | Depends on | Commit prefix |
|----|------|-------------------------------|-----------|---------------|
| 1.1 | Repo + governance files | `.gitignore`, `.env.example`, 3 rule/audit docs | — | `chore:` |
| 1.2 | Web scaffold | Vite React 19, TS strict, `createRoot`, `typecheck` script passes | 1.1 | `feat(web):` |
| 2.1 | Zod schemas + types | `Post`, `Story` schemas, inferred types | 1.2 | `feat(web):` |
| 3.1 | API scaffold | Express 5 + Mongoose 8 connected, no legacy flags | 1.1 | `feat(api):` |
| 3.2 | Post model + routes | `timestamps`, index `{createdAt:-1}`, GET/POST `/api/v2/posts` | 3.1 | `feat(api):` |
| 3.3 | Firebase auth guard | Missing/invalid token → HTTP 401 | 3.1 | `feat(api):` |
| 3.4 | Signing route | `POST /api/v2/media/sign` (Zod: MIME + ≤5MB → 400 on bad input) | 3.3 | `feat(api):` |
| 4.1 | Stories + PostCard UI | Semantic `<button>`, `aria-pressed`, `key={post._id}` | 2.1 | `feat(web):` |
| 4.2 | Upload form | FormData, XHR progress bar, optimistic update | 3.4, 4.1 | `feat(web):` |
| 5.1 | Pusher delta hook | Dedup by `_id`, full cleanup on unmount | 4.1 | `feat(web):` |
| 6.1 | Tests | Vitest (schemas, dedup) + Playwright smoke | 4.2, 5.1 | `test:` |
| 6.2 | Final audit | 0 console warnings, no secrets/Heroku/GridFS, `AI_AUDIT.md` filled, README | all | `docs:` |

## Definition of Done
- `npm run typecheck` = 0 errors · no `any` · no committed secrets · atomic commits