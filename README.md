# hammadashraf96.github.io

Personal portfolio of **Hammad Ashraf**, Test & Validation Engineer.
Live at **https://hammadashraf96.github.io**

Hand-built with plain HTML, CSS and JavaScript. No framework and no build step: the files in this repo *are* the site.

| File | What it is |
|---|---|
| `index.html` | Home page with the working oscilloscope |
| `about.html`, `skills.html`, `experience.html`, `projects.html`, `contact.html` | One page per tab. The header is repeated in each, so change it in all of them |
| `pick.js` | Turns a `data-pick` block into buttons that open one item at a time |
| `styles.css` | Styling. All colours, sizes and fonts are CSS variables at the top |
| `main.js` | Working oscilloscope, project filters, contact form |
| `favicon.svg` | Logo / tab icon |

## Editing
Change text in the page it belongs to, commit, push to `main`. GitHub Pages republishes in about a minute.
Preview locally with `python3 -m http.server` and open http://localhost:8000.

## Contact form
Sends through [EmailJS](https://www.emailjs.com/) with the subject `GITHUB-Portfolio: <subject the visitor typed>`.
Fill in `serviceId`, `templateId` and `publicKey` at the top of `main.js`. In the EmailJS template set **Subject** to `{{subject}}`
and use `{{from_name}}`, `{{from_email}}` and `{{message}}` in the body (Reply-To: `{{from_email}}`).
Until those are filled in, the form opens the visitor's email app with the same subject line.

## Site design

The page in `index.html` and `styles.css` uses a theme adapted from Console in [Hallmark](https://github.com/Nutlope/hallmark) (MIT) and a token scale after [Astryx](https://github.com/meta/astryx) (MIT). The line drawing is this site's own, drawn on the engine of [Hairline](https://github.com/lucasmarkes/hairline) (MIT, license in `vendor/`); see Drawings below. Fonts are self-hosted (SIL Open Font License). The project list takes its structure from [Project Index](https://21st.dev/@ssychui/components/project-index) on 21st.dev. The project screenshots in `img/` are taken from each live site.

## Drawings

The line drawings in `vendor/drawings-contact.js` were made for this site. They are not covered by this repository's license: (c) 2026 Hammad Ashraf, all rights reserved. They are drawn on the core of [Hairline](https://github.com/lucasmarkes/hairline) by Lucas Marques, which is MIT licensed (see `vendor/hairline.LICENSE`).
