# EGG — The Guardian of My Potential

Danning Xu (Annie Xu) · MSTU 5003/5013 final project · Teachers College, Columbia University

[Play EGG](https://hyunnix.github.io/EGG/)

EGG is a shōjo-inspired visual novel and virtual companion. Explore a possible future self through branching dialogue, revise your Origin Wish, and hatch a guardian who carries it into a shared room. Each journal has one hatching.

The conversation and character generation run in the browser. Progress stays in local storage on the same device, browser profile, and site. Use a private window for a fresh playthrough. Magic Mirror is a preview of a future feature.

## Run locally

With Node.js 22.9 or newer, run `node server.js` from the repository root. Open [the local game](http://127.0.0.1:4173/) or [the separate local demo](http://127.0.0.1:4173/?demo=1). Demo tools are available only on loopback hosts.

Run `node --test` to check dialogue, hatching, and journal behavior. No dependencies or API keys are required. GitHub Pages serves the root `index.html` from `main`. Its styles and scripts come from `dist/`, which also contains the standalone local entry page.
