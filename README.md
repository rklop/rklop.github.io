# Rocky Klopfenstein

My personal site, with research, selected projects, work experience, and a small pixel-art game set on the Amherst College campus.

## Local preview

Run `python3 -m http.server 4173 --bind 127.0.0.1 --directory docs` and open [the preview](http://127.0.0.1:4173/). There is no build step.

## Site files

- `docs/index.html` contains the text, links and accessible game controls.
- `docs/style.css` and `docs/site.js` handle layout, navigation and themes. The site opens in night mode and remembers a visitor’s choice of day or night.
- `docs/campus.js` draws the campus at the current screen size.
- `docs/game.js` runs Mammoth Dash, an endless runner. Tap the scene, press Space or use ↑ to jump over books. Tap Duck or hold ↓ to slide under flying squirrels. P pauses and resumes. Escape exits. Each obstacle earns one point, and the browser saves the best score locally.
- `docs/assets/` contains the portrait, public résumé, original pixel icons and locally hosted Hanken Grotesk and Jersey 10 fonts. The font licenses are included.
- `docs/assets/posters/` contains the SpotIt and Viverra PDFs. Both entries link to the paper from its title and to the poster separately.

## Updates

GitHub Pages serves `/docs` from the `main` branch. Commit changes and push to `main` to update the site. Only include public material in the repository.
