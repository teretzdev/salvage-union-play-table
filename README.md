# union-walker

Interactive 3D Union Walker site (three.js): exterior orbit, rooms, hotspots.

Live site: https://teretzdev.github.io/union-walker/

GitHub Pages serves the `gh-pages` branch as plain files, so the page needs no
build step. Push site changes to that branch as well as to `main`.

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

The legs are in `src/crawler.js`.

A room costs one draw per material, not one per prop: each room is baked once
at load (`src/merge.js`), and the hull, the deck town and the other two rooms
are not drawn while you stand inside.
