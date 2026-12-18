# Squired Dynamic LP — Shared Brief (read this, nothing else)

Every agent reads ONLY this file plus the files it is assigned. Do not open other folders.

## Product
One dynamic landing page for Squired Marketing (Kolkata performance agency). Tabs:
Home · SM (Social Media) · Ecom · Brand Build · Case Studies · Contact Us.
The backend (Flask + NumPy) decides which tab leads, based on UTM/referrer/click signals.

## Hard rules
- Every copy block (lede, card body) is **≤ 250 characters**, including spaces. Headings ≤ 60.
- Tone: short, punchy, outcome-first. No fluff words ("leverage", "synergy", "world-class").
- Thesis: contribution margin over ROAS. We manage the P&L number, not the dashboard number.
- One CTA sitewide: **"Get a Margin Teardown"**. Fragments contain NO buttons or links, except the Contact form submit.
- Orange (`--orange`) max 3 elements per viewport. Fragments never set colours inline.
- Never invent client numbers. Metrics use `<dd class="tbd">Add figure</dd>`.
- Amazon-led, Flipkart parity in parentheses, e.g. "Sponsored Products (Flipkart PLA)".

## Markup contract (fragments live in `frontend/sections/<tab>.html`)
```html
<section class="panel" data-tab="TAB">
  <p class="eyebrow">Two to four words</p>
  <h2 class="panel-title">Heading</h2>
  <p class="lede">≤250 chars</p>
  <div class="cards">
    <article class="card"><h3>Title</h3><p>≤250 chars</p></article>
  </div>
  <div class="media-slot" role="img" aria-label="What goes here">Visual: what goes here</div>
</section>
```
Case cards: `<article class="card case" data-client="slug">` + `<dl class="metrics"><div><dt>Label</dt><dd class="tbd">Add figure</dd></div></dl>`.
Allowed classes only: panel, eyebrow, panel-title, lede, cards, card, case, metrics, tbd, media-slot, tag, lead-form, field, btn-cta. No `<style>`, no `<script>`, no inline style.

## Content map (from founder sketch)
- **sm**: Social media marketing. Lede + 3 cards + 1 media-slot.
- **ecom**: Amazon India + Flipkart ads. Lede + 3 cards + 1 media-slot.
- **brand**: Brand Build. 4 cards: Social Media, Affiliate, Media (buying), ORM.
- **cases**: Uruvar, Pintuda. Rose Furniture is NOT live yet — do not mention.
- **contact**: Lead form (name, brand, phone, monthly marketplace GMV band, message) submitting as `btn-cta` "Get a Margin Teardown". Hands off to WhatsApp.
