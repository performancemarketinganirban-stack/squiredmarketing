# Squired website v2

One dynamic page: Home, E-com, Brand Building, About, Contact.

- `../index.html`: the finished site in one file, served by GitHub Pages. It is generated, so edit `src/` instead.
- `src/`: edit the copy, styles and script here, then run `python3 build.py`.
- `backend/leads.gs`: saves form leads to the Google Sheet "Squired Website Leads".
- Campaign links: `?utm_campaign=social` puts Brand Building first; `?utm_campaign=amazon` puts E-com first. Source, medium and campaign are saved with each lead.

## Connect the lead form (once, on a computer)
1. Open the Sheet "Squired Website Leads", then Extensions > Apps Script.
2. Replace the sample code with `backend/leads.gs` and save.
3. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone. Authorise it.
4. Copy the web app URL into `LEAD_ENDPOINT` at the top of the script in `src/app.js`, then run `python3 build.py`.
5. Send yourself a test lead and check the Sheet.

## Pinned for later
Move leads from the Google Sheet to Hostinger PHP + MySQL (Squired.Backend).
