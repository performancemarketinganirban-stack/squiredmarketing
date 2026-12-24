# Squired website v6 (staging)

v5 plus a Case Studies section and menu link.

- Edit `src/`, then run `python3 site-v6/build.py`. It writes `staging-v6/index.html`, which search engines are asked to ignore.
- To go live after approval, save the current live page in its own folder first, then run `python3 site-v6/build.py --live`.
- Lead form setup: see `site-v2/README.md`; `LEAD_ENDPOINT` is in `site-v6/src/app.js`.
