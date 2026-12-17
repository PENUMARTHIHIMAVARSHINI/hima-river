# hima.ipynb

**A portfolio you run like a notebook.** Penumarthi Hima Varshini, AI & Data Engineer.

Each section is a notebook cell. Cells execute as you scroll, with execution counts, a kernel status light and a tqdm-style progress bar. What comes out:

| Cell | Output |
|---|---|
| `me.summary()` | profile, rendered as a key/value table |
| `history.plot(kind="loss_curve")` | milestones drawn as a falling training-loss curve; click a point to see that epoch |
| `emb.scatter()` | every project as a point in a 2D "embedding", clustered by domain |
| `me.papers` | peer-reviewed research |
| `attention(query, keys)` | tech stack as attention: pick a domain and see which tools light up |
| `rag.ask()` | a tiny **TF-IDF retriever** that answers questions about me, in the browser, with no API |
| `me.contact()` | email, LinkedIn, GitHub, résumé |

**Controls:** `Run all` · `Restart` (clears outputs and resets counters) · `Shift+Enter` re-runs the focused cell · `Ctrl+Enter` runs all · light/dark toggle.

## Stack
Plain HTML, CSS and JavaScript. No framework and no build step, so any static host works. Deployed on Vercel.

```bash
npx serve .   # local preview
```
