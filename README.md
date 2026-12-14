# union-walker

Two things live in this repo.

1. The Salvage Union play table app (React + TypeScript + Vite). Its entry is
   `index.html` and `src/main.tsx`. It needs a build step.
2. The Union Crawler 3D site (three.js): the exterior, the bridge, the cantina
   and the mech bay. Its copy is in `docs/` and needs no build step.

Old site link: https://teretzdev.github.io/union-walker/

## The 3D site

The site has its own repo now, and that repo is the source of truth:
https://github.com/teretzdev/union-walker-site
https://teretzdev.github.io/union-walker-site/

`docs/` here is a copy of it. GitHub Pages serves the root of `docs/` on `main`,
so the old link keeps working. To change the site, change it in the site repo,
then copy the files into `docs/` and push this repo.

The app also imports the 3D model builders from `src/world/legacy/`. Do not
delete that folder: `src/world/crawler.ts` and `src/world/bay.ts` use it.

## Source of truth

`main` on GitHub is the source of truth:
https://github.com/teretzdev/union-walker

Each chat works in its own copy on its own branch. A copy is not part of the
project until it is pushed to `main`.

Rules:

1. Run `git fetch origin` and `git merge origin/main` before you change a file.
2. Push to `main` when the change is ready.
3. If a push is rejected, pull again, then push.
4. Do not start new work from an old copy.

The legs of the crawler are in `src/world/legacy/crawler.js`.

A room costs one draw per material, not one per prop: each room is baked once
at load (`src/world/legacy/merge.js`), and the hull, the deck town and the
other two rooms are not drawn while you stand inside.
