# Squired Dynamic Landing Page

Raw front end (HTML/CSS/JS) + Flask backend with NumPy tab ranking.

## Run
```bash
cd dynamic-lp/backend
pip install -r requirements.txt
python app.py          # http://localhost:5000
```
Try `/?utm_source=instagram&debug=1` or `/?utm_campaign=orm_reviews&debug=1` to see the ranking change.

## How "dynamic" works
`/api/rank` scores SM, Ecom, Brand Build and Case Studies with NumPy:
softmax(2.5·UTM/referrer intent + 0.8·this visitor's clicks + 0.3·sitewide clicks + log prior).
The page loads the sections and the nav in that order. Home is always first and Contact Us is always last.
`/api/track` records clicks. `/api/lead` appends form leads to `backend/leads.csv`, and the form then opens WhatsApp.

## Structure
- `BRIEF.md`: the shared spec every agent reads (copy ≤250 chars, brand rules, markup contract)
- `frontend/sections/*.html`: one fragment per tab
- `../.claude/agents/`: project-manager, uiux-engineer, qc-engineer, tech-fixer

## Open before launch
- WhatsApp number placeholder `919830000000` in `frontend/app.js`
- Case study figures (`Add figure`) and categories for Uruvar and Pintuda
- Confirm the teardown is free (contact copy says so)
- Self-host Fraunces/Inter Tight woff2 (currently Google Fonts)
- Hostinger shared hosting can't run Flask: deploy the backend to a VPS or a Python host, or serve `frontend/` statically (falls back to the default order)
