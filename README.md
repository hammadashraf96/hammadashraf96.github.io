# hammadashraf96.github.io

The portfolio of **Hammad Ashraf**, Test & Validation Engineer. Live at **https://hammadashraf96.github.io**

Plain HTML, CSS and JavaScript, written for this site. No framework, no library and no build step: the files in this repository are the site.

| File | What it is |
|---|---|
| `index.html` | Home: the board under test. Every part on it is one project, and two probes go to whichever you point at |
| `about.html`, `skills.html`, `experience.html`, `projects.html`, `contact.html`, `404.html` | One page per tab. The header is repeated in each, so change it in all of them |
| `styles.css` | All of the styling. Colours, sizes and fonts are variables at the top |
| `js/site.js` | Shared by every page: tabs, screens that draw only while you can see them, copy buttons |
| `js/home.js`, `about.js`, `skills.js`, `experience.js`, `projects.js`, `contact.js`, `lost.js` | One script per page |
| `js/signals.js` | The signal each project shows when it is probed |
| `board/` | The circuit board, drawn with WebGL 2 |

## The board

- `board/parts.js`: every part, where it sits, and what is printed on it. A part's `id` is the project's `id` in `projects.html` and in the list in `index.html`.
- `board/mesh.js` makes the solid shapes. `board/board.js` lights and draws them, and moves the probes.
- `board/route.js` finds a way for each wire. `board/wires.js` is the result.

After moving or adding a part, run `node board/wire.mjs` to route the wires again. It takes a few seconds. The pictures in `img/parts/` are the same parts photographed one at a time.

Without WebGL 2, or without scripts, the home page shows the projects as a list.

## Changing the text

Edit the page it belongs to and push to `main`. GitHub Pages publishes it in about a minute. To look first, run `python3 -m http.server` and open http://localhost:8000.

## Contact form

It sends through [EmailJS](https://www.emailjs.com/) with the subject `GITHUB-Portfolio: <what the visitor typed>`. The settings are at the top of `js/contact.js`. In the EmailJS template set **Subject** to `{{subject}}`, use `{{from_name}}`, `{{from_email}}` and `{{message}}` in the body, and set Reply-To to `{{from_email}}`. With the settings empty, the form opens the visitor's email app instead.

A link can fill in the subject: `contact.html?subject=Permission%20for%20Linework`.

## License

© 2026 Hammad Ashraf. All rights reserved. Please ask before using any of it: see [LICENSE](LICENSE).

The fonts are made by others and keep their own license, the SIL Open Font License 1.1: [Archivo](https://github.com/Omnibus-Type/Archivo) by Omnibus-Type and [B612 Mono](https://github.com/polarsys/b612) by the B612 project authors. Their license texts are in `assets/fonts/`.
