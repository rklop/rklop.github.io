# Rocky Klopfenstein

My personal site, with research, selected projects, work experience, and a small pixel-art game set on the Amherst College campus.

## Local preview

Run `python3 -m http.server 4173 --bind 127.0.0.1 --directory docs` and open [the preview](http://127.0.0.1:4173/). There is no build step.

## Site files

- `docs/index.html` contains the text, links and accessible game controls.
- `docs/style.css` and `docs/site.js` handle layout, navigation and themes. The site opens in night mode and remembers a visitor’s choice of day or night.
- `docs/seasons.js` contains the 12 monthly themes, Classic and their pixel art. The calendar button lets visitors follow the local calendar automatically, keep one month, or switch to the original campus with Classic. The browser remembers that choice separately from day and night.
- `docs/campus.js` draws the campus, seasonal scenery and winter rink at the current screen size.
- `docs/game.js` runs Mammoth Dash, an endless runner. Tap the scene, press Space or use ↑ to jump. Tap Duck or hold ↓ to slide under flying squirrels. P pauses and resumes. Escape exits. Each obstacle earns one point, and the browser saves the best score across themes.
- `docs/assets/` contains the portrait, public résumé, original pixel icons and locally hosted Hanken Grotesk and Jersey 10 fonts. The font licenses are included.
- `docs/assets/posters/` contains the SpotIt and Viverra PDFs. Both entries link to the paper from its title and to the poster separately.

## Updates

Preview any month with `?month=1` through `?month=12`, or use `?month=classic`. These links leave visitors’ saved preferences intact. Each month gives the flying squirrels a different accessory, from May’s graduation cap to December’s elf hat in [Holiday Skate](https://rklop.github.io/?month=12). Classic leaves the squirrels as they are.

GitHub Pages serves `/docs` from the `main` branch. Commit changes and push to `main` to update the site. Only include public material in the repository.
