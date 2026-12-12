# Pranay Kumar — Portfolio 2026

Hand-drawn, black & white portfolio with one blue accent. Plain HTML/CSS/JS — no build step.

## Run locally
```bash
python3 -m http.server 8000   # then open http://localhost:8000
```

## Sections
- **Loader** — code-scan video; "PRANAY" is revealed under the scan line, then glitches.
- **Hero** — Engineer / Reader / Thinker / Developer, each with a sketch, joined by a torn-paper mountain.
- **The Journey So Far** — sideways timeline (milestones left empty on purpose).
- **My Bookshelf** — pull a book out to read the note.
- **Get in touch** — retro device with social links.

## Fill in your content
Everything lives at the top of `main.js`:
- `STAGES` — hero words, notes, tags and which sketch goes with each.
- `JOURNEY` — year, kicker, title, description, handwritten note for each milestone.
- `BOOKS` — title, author and why it stayed with you.

Social links (LinkedIn, Instagram, email) are placeholders in `index.html` — search for `href="#"` and `hello@example.com`.

## Deploy
Connected to Vercel — every push to `main` redeploys.
