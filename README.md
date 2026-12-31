# Aarav & Meera - Wedding Invitation

A mobile-first, zero-dependency wedding invitation site: plain HTML, CSS and vanilla JS. No build step, so it deploys anywhere static files can be served.

## What's inside

- **Hero** with names, date, city and a live countdown (days / hours / minutes)
- **Event cards** for Haldi, Wedding Ceremony and Reception, each with date, time, dress code and a Google Maps button
- **RSVP form** (Netlify Forms) with name, phone/email, attendance toggle, guest count and message, plus inline confirmation
- **Open Graph tags** for clean WhatsApp / iMessage link previews
- Fade-in scroll animations that respect `prefers-reduced-motion`

## Preview locally

```sh
python3 -m http.server 8000
# open http://localhost:8000
```

(The RSVP POST only works once deployed on Netlify. Locally you'll see the friendly error message.)

## Make it yours

| What                  | Where                                                        |
|-----------------------|--------------------------------------------------------------|
| Names, dates, venues  | `index.html` (hero, `#events` cards, footer, `<title>`)      |
| Countdown target      | `data-target` on `#countdown` in `index.html` (ISO 8601)     |
| Colors / fonts        | CSS variables at the top of `styles.css`                     |
| Photos                | `assets/` - see `assets/README.md`                           |
| Link preview          | `og:*` meta tags in `<head>` + replace `assets/og-image.png` |

> **Important:** `og:image` and `og:url` must be **absolute URLs**. After deploying, replace every `YOUR-DOMAIN` in `index.html` with your real domain, or WhatsApp won't show the preview image.

## Deploy

### Netlify (recommended - RSVP form works out of the box)
1. Push this repo to GitHub.
2. [app.netlify.com](https://app.netlify.com) -> **Add new site -> Import an existing project** -> pick the repo.
3. Leave build command empty, publish directory `.` -> **Deploy**.
4. Submissions appear under **Site -> Forms -> rsvp**. Enable email notifications there.

### Cloudflare Pages
**Workers & Pages -> Create -> Pages -> Connect to Git**, framework preset *None*, no build command, output directory `/`.
RSVP needs a replacement backend (Netlify Forms is Netlify-only), e.g. Formspree or a Pages Function.

### Vercel
**Add New -> Project**, import the repo, framework *Other*, no build command. Same RSVP caveat as above.

### GitHub Pages
**Settings -> Pages -> Deploy from a branch -> `main` / root.** Same RSVP caveat as above.

## Sharing on WhatsApp

Paste the deployed URL into a chat. If the preview looks stale, force a re-scrape with the [Facebook Sharing Debugger](https://developers.facebook.com/tools/debug/).
