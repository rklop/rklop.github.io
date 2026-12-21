# Rocky Klopfenstein

My personal site, with research, selected projects, work experience, and a small pixel-art game set on the Amherst College campus.

## Local preview

Run `python3 -m http.server 4173 --bind 127.0.0.1 --directory docs` and open [the preview](http://127.0.0.1:4173/). There is no build step.

## Site files

- `docs/index.html` contains the text, links and accessible game controls.
- `docs/style.css` and `docs/site.js` handle layout, navigation and day and night themes.
- `docs/campus.js` draws the campus at the current screen size.
- `docs/game.js` runs Mammoth Dash. Tap, press Space or use the up arrow to jump. P pauses and resumes. Escape exits.
- `docs/assets/` contains the portrait, public résumé, original pixel icons and locally hosted Hanken Grotesk and Jersey 10 fonts. The font licenses are included.

## Updates

GitHub Pages serves `/docs` from the `main` branch. Commit changes and push to `main` to update the site. Only include public material in the repository.
