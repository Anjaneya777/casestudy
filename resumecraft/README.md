# ResumeCraft

A free, 100% client-side, ATS-friendly resume builder with instant live A4 preview, single-column template switching, ATS readiness scoring, and print-to-PDF export. **No backend, no signup, no paywall, and zero tracking.**

## Screenshot

> ![ResumeCraft Builder Screenshot](docs/screenshot-placeholder.png)
> _Placeholder: Add a screenshot of `builder.html` showing the split-pane editor and live A4 preview._

---

## Features

- **Template Gallery (`index.html`)**: Clean landing page with miniature HTML/CSS previews of 3 ATS-tested templates (**Minimalist**, **Modern**, **Academic**) that launch directly into the builder.
- **Strict ATS-Safe Templates**: Every template uses a single-column layout, semantic HTML (`<header>`, `<h1>`, `<section>`, `<h2>`, `<ul>`, `<li>`), and standard section headings—no tables, text boxes, images, or icons inside the resume document.
- **Structured Accordion Editor (`builder.html`)**:
  - **Personal Info**: Name, target role, contact details, links, and professional summary with a live 600-character counter.
  - **Repeatable Sections**: Education, Work Experience / Internships (with "Currently working here" toggle), Projects, Certifications, and Achievements—each with Add, Remove, and Up/Down reorder controls.
  - **Grouped Tag-Style Skills**: Add skills by pressing `Enter` or `,` (comma) under `Languages`, `Frameworks`, `Tools`, or `Other`, and remove tags with one click.
- **Live Scaled A4 Preview**: Updates immediately on every keystroke, auto-hides empty sections, scales to fit any viewport, and flags a **1-page overflow warning** if content exceeds 297mm.
- **Instant Print-to-PDF**: Dedicated `print.css` with `@page { size: A4; margin: 12mm; }`, `print-color-adjust: exact`, smart `break-inside: avoid` rules, and 100% selectable vector text.
- **ATS Readiness Score (0–100)**: Live checklist validating email, phone, summary length, action-verb bullets, and section completeness.
- **Local Persistence & Backups**: Debounced (500ms) `localStorage` auto-save with live "Saved" status, JSON backup export/import, pre-filled fresh-graduate sample data, and confirmation-guarded Clear All.

---

## Project Structure

```text
resumecraft/
├── index.html          # Landing page + HTML/CSS template gallery
├── builder.html        # Split-pane form editor + live A4 preview
├── css/
│   ├── style.css       # App UI, responsive layout, skill tags, A4 scaling
│   ├── templates.css   # Minimalist, Modern, Academic single-column styles
│   └── print.css       # @media print rules for clean A4 PDF output
├── js/
│   ├── app.js          # Init, central state, localStorage, JSON export/import
│   ├── form.js         # Form binding, repeatable entries, skill tags
│   ├── preview.js      # XSS-safe resume rendering, overflow check, ATS score
│   └── templates.js    # Template switcher & accent color presets
└── README.md
```

---

## How to Run Locally

No build tools, Node.js, or package installation required.

### Option 1: Open directly in your browser
1. Download or clone this repository.
2. Open `resumecraft/index.html` (or double-click it) in Chrome, Edge, Firefox, or Safari.

### Option 2: Run with a local static server (optional)
From inside the `resumecraft/` directory, run any static file server:

```bash
# Python 3
python -m http.server 8080

# Or Node.js (if installed)
npx serve .
```

Then visit `http://localhost:8080`.

---

## Deploy Free for Everyone Worldwide

Because ResumeCraft is 100% static HTML, CSS, and JavaScript, you can host it for free in under 2 minutes:

### 1. GitHub Pages
1. Push the `resumecraft/` contents to a GitHub repository (e.g., `my-resumecraft`).
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to `Deploy from a branch`.
4. Select your branch (`main`) and folder (`/ (root)` or `/resumecraft` if inside a subfolder, or place files at repo root), then click **Save**.
5. Your site will be live at `https://<your-username>.github.io/<repo-name>/`.

### 2. Netlify
1. Log in to [Netlify](https://www.netlify.com/) and click **Add new site → Deploy manually** (or **Import an existing project** from Git).
2. Drag and drop the `resumecraft/` folder directly onto the Netlify deploy dropzone (or set **Publish directory** to `resumecraft` with no build command).
3. Your live HTTPS URL is ready immediately.

### 3. Vercel
1. Log in to [Vercel](https://vercel.com/) and click **Add New → Project** (or run `npx vercel` inside `resumecraft/`).
2. Set **Framework Preset** to `Other`, leave **Build Command** empty, and set **Output Directory** to `resumecraft` (or `.` if deploying from inside `resumecraft/`).
3. Click **Deploy** to publish globally on Vercel's edge network.

---

## Tech Stack

- HTML5, CSS3, Vanilla JavaScript (ES6+)
- [Bootstrap 5.3](https://getbootstrap.com/) via CDN
- [Bootstrap Icons](https://icons.getbootstrap.com/) via CDN
