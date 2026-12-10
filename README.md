## How to update the site

1. Open `content.json` in a text editor. The `_notes` section describes each field. Edit the fields below it and keep the quotes, brackets, and commas. Long-form essays and poems are in `texts.json`.
2. Keep the visible name first-name-only. Leave the BMES abstract text and links private, and leave the Mariam Hub link list empty. The letter uses your email app; keep `CONTACT_API` empty.
3. In Terminal, open this `site/` folder and run `python3 build5.py`. Python's standard library is all the build needs.
4. Open `Mariam site preview.html` for the single-file preview. For the same files Pages serves, run `python3 -m http.server 8000 --bind 127.0.0.1 --directory dist5` and open `http://127.0.0.1:8000/`.
5. Check the five views at desktop and phone widths, including both Skills and Coursework tabs. Flip day/night and toggle Pause motion. Test the contact letter with a draft in your email app.
6. When you decide to publish, follow [PUBLISH.md](PUBLISH.md). Merely building the files keeps them local.

`dist5/` is the generated Pages site. The preview and generated site are ignored by Git.
