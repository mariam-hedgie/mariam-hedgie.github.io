# Working on this site

Notes for anyone (person or coding agent) changing this repository.

## Build and preview

1. Edit `content.json` for the site text. The `_notes` section describes each field. Long-form essays and poems are in `texts.json`. Page layout and styles are in `shell5.html`; the painted world is in `world5/`.
2. Run `python3 build5.py` from this folder. Python's standard library is all it needs. The build writes `dist5/` (the site GitHub Pages serves) and `Mariam site preview.html` (a single-file preview). Both are ignored by Git.
3. Preview with `python3 -m http.server 8000 --bind 127.0.0.1 --directory dist5` and open `http://127.0.0.1:8000/`.
4. Check the five views at desktop and phone widths, both Skills and Coursework tabs, day and night, and Pause motion.

## Publish

Every push to `main` runs `.github/workflows/deploy.yml`, which builds the site and publishes it to https://mariam-hedgie.github.io. [PUBLISH.md](PUBLISH.md) has the one-time Pages setup.

## Rules for the content

- The visible site uses the first name only. The build fails its check if the last name appears in the page text; the CV PDFs may include it.
- Keep BMES abstract text private: list title and venue only. Her own posters may be linked.
- Never link the private LumaQuant Pro repository. Public course repositories may be linked.
- The Mariam Hub link list stays empty, and `CONTACT_API` stays empty (the letter opens the visitor's email app).
- No em dashes in the page text (the build checks this).

## The painted world (`world5/`)

- `site.js` sets up the three painted bands (mountains, forest, meadow), the camera that glides with scrolling, and places every animal. Ridge paths are traced on the painting's crests so paws stay on the snow line.
- `life11.js` moves the animals. Ground animals never fade to get out of the way: they stop, step to another lane, or turn back.
- `world11.js` is the WebGL painter. Props an animal wears (`body.wear`) are painted with it, pinned to a point of its head.
- `demo-props.js` lists which animal wears which prop. `nature.js` adds the rover, droid, signal flower and balloons as solid objects in the scene, and the weather (leaves by day, fireflies and shooting stars at night).
- Motion stops for visitors who prefer reduced motion and when Pause motion is on.
