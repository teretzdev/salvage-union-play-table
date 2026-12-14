# salvage-union-play-table

The Salvage Union play table: React + TypeScript + Vite. One pilot, one crawler,
a week of jobs, action scenes, and a 3D crawler you can walk through.

Live: https://teretzdev.github.io/salvage-union-play-table/

The 3D wasteland site is a separate project:
https://github.com/teretzdev/union-walker-site
https://teretzdev.github.io/union-walker-site/

## Build and check

    npm ci
    npm run check:pages

The last command runs the typecheck, the tests and the page build, and fails
if `docs/` does not match the build. Commit the rebuilt `docs/` when it does.

## Publish

GitHub Pages serves `main` + `/docs`, and `docs/` is the built page:

    npm run build:pages
    git add docs && git commit -m "Rebuild the page" && git push

`.github/workflows/ci.yml` runs the same command on every push, and fails if
`docs/` is out of date. **Actions is locked on this account
for a billing issue, so those jobs do not run yet.** Clear the billing problem
in GitHub settings, then the checks start on their own.

The build sets its base path to `/salvage-union-play-table/`, because Pages
serves a project site from a folder. The dev server and the tests keep `/`.

## Where things are

- `index.html`, `src/main.tsx` — the app shell.
- `src/engine/` — rules: scenes, combat, stress, missions, pacing, terrain.
- `src/world/` — the crawler, the wasteland and the 3D model builders.
- `src/ui/` — screens: setup, crawler hub, play, replay.
- `src/world/legacy/` — the crawler, cantina and mech bay builders that came
  from the 3D site. `src/world/crawler.ts` and `src/world/bay.ts` import them.
  Do not delete this folder.
- `GAPS.md` — what the rules still miss, and in what order.

The legs of the crawler are in `src/world/legacy/crawler.js`.

A room costs one draw per material, not one per prop: each room is baked once
at load (`src/world/legacy/merge.js`), and the hull, the deck town and the
other two rooms are not drawn while you stand inside.

## Source of truth

`main` on GitHub is the source of truth:
https://github.com/teretzdev/salvage-union-play-table

Each chat works in its own copy on its own branch. A copy is not part of the
project until it is pushed to `main`.

Rules:

1. Run `git fetch origin` and `git merge origin/main` before you change a file.
2. Push to `main` when the change is ready.
3. If a push is rejected, pull again, then push.
4. Do not start new work from an old copy.
5. Do not copy the 3D site into this repo. It has its own repo; link to it.
