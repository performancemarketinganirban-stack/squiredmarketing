# Squired website v3 (staging)

Same copy as v2, with the palette, fonts and logo from the previous site (github.com/shivamlohia/squired-marketing): navy #100558, orange #E56315, Manrope and Inter.

- Edit `src/`, then run `python3 site-v3/build.py`. It writes `staging/index.html`, which search engines are asked to ignore.
- To go live after approval: `python3 site-v3/build.py --live` replaces the root `index.html`. Copy the v2 page to `v2/` first.
- `backend/leads.gs` and the lead form setup are the same as in `site-v2/README.md`, but `LEAD_ENDPOINT` is in `site-v3/src/app.js`.
- "How the plan works" pins the whole section, heading included. On very short screens, or when a visitor prefers less motion, the steps become tabs.
