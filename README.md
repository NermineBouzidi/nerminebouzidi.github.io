# Nermine Bouzidi — Portfolio (FR / EN)

Static site (HTML + CSS + JS, **no build step**). Works as-is on GitHub Pages.

## Deploy on GitHub Pages (5 minutes)

**Option A — your main site: `https://nerminebouzidi.github.io`**
1. On GitHub, create a **public** repository named exactly `NermineBouzidi.github.io`.
2. Upload **all the files of this folder** (including `.nojekyll`) to the repository root → *Commit*.
3. Open *Settings → Pages* → Source: **Deploy from a branch** → Branch: `main` / `(root)` → *Save*.
4. After ~1 minute your site is live at `https://nerminebouzidi.github.io`.

**Option B — any other repo name** (e.g. `portfolio`): same steps; the site will be at `https://nerminebouzidi.github.io/portfolio/`.

Command line version:
```bash
git init && git add . && git commit -m "Portfolio"
git branch -M main
git remote add origin https://github.com/NermineBouzidi/NermineBouzidi.github.io.git
git push -u origin main
```

## Edit the content
Everything (texts FR/EN, projects, experience, skills) is in **`js/content.js`**.
- Add a GitHub link to a project: add `repo:"https://github.com/..."` to that project → a "Source code" button appears.
- Replace the CV: overwrite `assets/Nermine_Bouzidi_CV.pdf`.
- Colors: variables at the top of `css/style.css`.

## Features
Navy/blue design, FR/EN switch (remembered, auto-detects browser language) · dark/light theme · animated circuit background · scroll animations · project pop-ups with videos and screenshots · responsive · respects "reduce motion".
