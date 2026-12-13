# Harpra's Kitchen

Ten recipes that cook in front of you as you scroll. React, Vite and GSAP.

    npm install
    npm run dev       # http://localhost:5173
    npm run build     # writes dist/, ready for any static host

| Where | What |
|---|---|
| `src/recipes.ts` | Every recipe: text, colours (`tone`), which pictures, tools and ingredients each step uses |
| `src/Stage.tsx` | The scroll scene. One timeline, scrubbed both ways |
| `src/Chef.tsx`, `src/rig.json` | Luc: eyes, head and body follow the cursor. He appears in the opening scene only |
| `src/lift.json` | Where each cut-out sits. Written by `art/process.py`, do not edit |
| `art/` | How the pictures were made: prompts in `jobs/`, export in `process.py`, model used per picture in `manifest.json` |

Pictures were made with Nano Banana 3 and Nano Banana 2.1 in Google Flow. The originals are in `~/flow-mcp-out`, outside this folder.
`python3 art/process.py cook` rebuilds the cooking cut-outs. It needs a Mac, because it uses the system's subject lifting.
