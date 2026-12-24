# Squired website v4 (staging)

A lighter version of v3: about 500 words, matched to the first website (476), with small square pictures for each service. Same palette, fonts, calculator, form and sections as v3.

- Edit `src/`, then run `python3 site-v4/build.py`. It writes `staging-v4/index.html`, which search engines are asked to ignore.
- To go live after approval, save the current live page in its own folder first, then run `python3 site-v4/build.py --live`.
- `--cases FILE` inserts a case studies section. Use it only once the clients have approved.
- Lead form setup: see `site-v2/README.md`; `LEAD_ENDPOINT` is in `site-v4/src/app.js`.
