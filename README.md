# Pranta Kundu — Portfolio

Static, zero-framework personal portfolio for **Pranta Kundu** (Software QA Lead & AI Quality Engineer), designed for fast hosting on GitHub Pages with separate HTML partials per section for easy editing.

## Folder Structure

```text
├── index.html                  # Shared shell: head/SEO, left rail, profile card, modal
├── sections/
│   ├── about.html              # About Me panel markup
│   ├── resume.html             # Resume panel markup (education, experience, skills)
│   ├── works.html              # Works panel shell (cards rendered by works.js)
│   ├── blog.html               # Blog panel shell (articles rendered by blog.js)
│   └── contact.html            # Contact details & message form markup
├── css/
│   └── styles.css              # Design tokens (:root), components, responsive rules
├── js/
│   ├── data/
│   │   ├── projects.js         # Portfolio projects (12)
│   │   ├── blogs.js            # Medium articles with ISO dates (36)
│   │   └── certifications.js   # Achievements & certifications mapped to images (7)
│   ├── utils.js                # Safe DOM builder (el), date formatter, URL guard
│   ├── loader.js               # Loads ./sections/*.html partials in parallel
│   ├── modal.js                # Accessible project detail & certificate lightbox
│   ├── router.js               # Hash routing (#about, #resume, #works, #blog, #contact)
│   ├── works.js                # Category filters, derived counts, project cards
│   ├── blog.js                 # Newest-first sorting, live search, dynamic counts
│   ├── certs.js                # Certification cards opening the lightbox
│   ├── contact.js              # Validation, honeypot, Apps Script submission
│   └── app.js                  # Entry point: loads partials, syncs stats, boots modules
├── assets/
│   └── images/
│       ├── profile/
│       ├── recommendations/
│       ├── projects/
│       └── certs/
├── robots.txt
└── sitemap.xml
```

## Local Preview

Because `js/loader.js` fetches `./sections/*.html` via `fetch()`, preview the site over HTTP (opening `index.html` directly via `file://` will be blocked by browser CORS policy):

- **VS Code Live Server:** Open the folder and start Live Server (configured for port `5501` in `.vscode/settings.json`).
- **Python:** Run `python3 -m http.server 5501` and visit `http://localhost:5501`.

## Updating Content

- **Edit any page section:** Open `sections/about.html`, `sections/resume.html`, `sections/works.html`, `sections/blog.html`, or `sections/contact.html`.
- **Add a project:** Append an entry to `js/data/projects.js` (`filter`: `"manual"`, `"automation"`, or `"api"`) and drop its screenshot in `assets/images/projects/`. All counts update automatically.
- **Add a blog article:** Append an entry to `js/data/blogs.js` with an ISO date (`"YYYY-MM-DD"`). Articles sort newest-first automatically.
- **Add a certification:** Append an entry to `js/data/certifications.js` and place the image in `assets/images/certs/`.
- **Edit theme colors/sizing/typography:** Update the `:root` custom properties at the top of `css/styles.css`.

## Deployment

Push the repository root to GitHub and enable **Settings → Pages** from the default branch (`/`). No build step is required.
