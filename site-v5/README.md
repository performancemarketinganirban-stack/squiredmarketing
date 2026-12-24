# Squired website v5 (staging)

v4 with line icons (Lucide, ISC licence, in `assets/icons/`) in place of the square pictures: about 500 words, matched to the first website (476). Same palette, fonts, calculator, form and sections as v3.

- Edit `src/`, then run `python3 site-v5/build.py`. It writes `staging-v5/index.html`, which search engines are asked to ignore.
- To go live after approval, save the current live page in its own folder first, then run `python3 site-v5/build.py --live`.
- `--cases FILE` inserts a case studies section. Use it only once the clients have approved.
- Lead form setup: see `site-v2/README.md`; `LEAD_ENDPOINT` is in `site-v5/src/app.js`.
