# AI_AUDIT.md — Log of real AI failures

## Entry template
### #N — <short title> (YYYY-MM-DD)
1. **Prompt issued:** ...
2. **Faulty AI output:** ```<exact snippet>```
3. **Root cause:** why the LLM got it wrong (outdated training data, hallucinated API, ...)
4. **Verified fix:** what I changed + commit hash + test proving it

## Entries
### #1 — Missing `req.user` type in Express handler (2026-12-14)
1. **Prompt issued:** "<paste your real prompt here>"
2. **Faulty AI output:**
   ```ts
   const key = `evidence/${req.user.uid}/${Date.now()}.png`;
   ```
3. **Root cause:** The model assumed `req.user` exists on Express `Request`; it only exists after declaration merging, which the snippet never defined.
4. **Verified fix:** Added a `declare global` augmentation and a runtime `if (!user)` guard in `routes/media.ts`; covered by `auth.test.ts`. Commit: `<hash>`.