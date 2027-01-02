# HEX General Contractors — Bathroom Landing Page

React (Vite) landing page for HEX General Contractors bathroom remodeling ads, built from the Figma "Bathroom Landing Page v7 (redesign)".

## Stack

- React 18 + Vite
- Plain CSS (`src/styles.css`)
- Vercel serverless function for leads (`api/lead.js`)

## Editing

- **All copy, phone number and image paths:** `src/content.js`
- **Sections:** `src/components/Sections.jsx`
- **Quote popup (5 steps + thank you):** `src/components/QuoteModal.jsx`
- **`/lp-2` step form (3 steps: project type photo cards, project details, contact info):** `src/components/Lp2.jsx`, copy and cards in `lp2` in `src/content.js`, photos in `public/images/lp2/`
- **`/calculator` bathroom price calculator (5 questions, contact info unlocks the price range):** `src/components/Calculator.jsx`; every price and question option is in `src/calculatorPricing.js` (numbers from HEX_Calculator_Pricing.xlsx; Cosmetic Bathroom Refresh skips the layout question). After submit, people land on `/calculator/thank-you`, which shows the price and fires the Meta Lead event. Leads go to the main quote webhook with source `Bathroom price calculator` plus `estimate_low`, `estimate_high`, `estimate_range`, `bathroom_size`, `finish_level`, `layout`
- **Photos:** `public/images/` (file names are listed in `src/content.js`)

## Leads

The quote popup POSTs to `/api/lead`, which forwards the lead to `LEAD_WEBHOOK_URL`
when that variable is set, and otherwise to the quote-form GoHighLevel webhook in `api/lead.js`.
Bathroom Designer submissions (`source` `Bathroom Designer`) go to `DESIGNER_WEBHOOK_URL`
when that variable is set, and otherwise to the designer GoHighLevel webhook in `api/lead.js`.
`/lp-2` submissions (`source` `Bathroom landing page LP-2`) go to `LP2_WEBHOOK_URL`
when that variable is set, and otherwise to the LP-2 GoHighLevel webhook in `api/lead.js`.

Payload includes the form fields plus `first_name`, `last_name`, `full_name`, `phone` (digits),
`phone_e164`, `postal_code`, `project_type`, and `submitted_at`. `/lp-2` leads also carry `project_details` and use `source` `Bathroom landing page LP-2`. These tracking keys are always
present (empty string when unknown): `utm_source`, `utm_medium`, `utm_campaign`, `utm_term`,
`utm_content`, `utm_id`, `gclid`, `gbraid`, `wbraid`, `fbclid`, `msclkid`, `ttclid`, `fbp`, `fbc`,
`landing_page`, and `referrer`.

Tracking: a `lead_submit` event is pushed to `window.dataLayer`, and `fbq('track','Lead')`
fires if the Meta Pixel is on the page.

## Local development

```bash
npm install
npm run dev
```

## Deploy

Pushes to `main` deploy automatically on Vercel.
