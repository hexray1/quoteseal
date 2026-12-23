# quoteseal

**Paste a large quote — AI flags missing items, fair price range and red flags before you sign.**

## What it is

quoteseal is a quote-checking tool for large, one-off purchases and projects —
home renovation, interiors, solar installation, wedding/event packages, vehicle
repairs, agency retainers, equipment purchases. You paste (or upload) the quote
you received, and quoteseal returns a structured second opinion before you
commit:

- **Missing items** — costs a complete quote for this job normally includes but
  this one omits (the classic lowball-then-upsell pattern).
- **Fair price range** — a sanity range for each major line item and the total,
  so you can see which lines are inflated and which look fair.
- **Red flags** — vague scope language, undefined materials/brands, missing
  timelines, payment terms skewed upfront, no warranty or exit terms.
- **Negotiation script** — specific questions to ask and points to push on,
  written in plain language you can copy into your reply to the vendor.

## The problem

Large quotes are written by the seller, for the seller. The buyer usually has
no reference price, cannot tell what is missing, and only discovers the gaps
mid-project — when switching is expensive and every "extra" is billed at full
rate. A single missed item or inflated line on a large quote can cost more
than a year of most subscriptions. Yet getting an independent expert review is
slow, hard to find, and itself expensive relative to a quick sanity check.

quoteseal's bet: an instant, structured, AI-assisted second opinion — clearly
labelled as an estimate, not professional advice — is worth a small fee at the
exact moment of decision, before signing.

## How it works (planned)

1. **Paste or upload** the quote (text first; PDF/image parsing later).
2. **Parse** line items, totals, terms and timelines into a structured form.
3. **Analyse** against category checklists (what a complete quote for this job
   type includes) and price-reference data, flagging gaps and outliers.
4. **Report**: missing items, per-line fair range, red flags, and a
   negotiation script — with confidence levels shown, not hidden.

Design principles:

- Estimates are labelled as estimates; quoteseal never presents a price range
  as a guaranteed market price.
- No vendor commissions or paid placement — the report works only for the buyer.
- The user's quote is their data: no selling or sharing quote contents.

## Money model (planned, untested)

- **Per-report fee** — a small one-time charge per quote check, priced far
  below the typical overcharge it aims to catch. This matches the usage
  pattern: infrequent, high-stakes, one decision at a time.
- **Optional bundle / pro tier** later, only if repeat users appear (e.g.
  property managers, small businesses checking vendor quotes regularly).

No pricing is final until demand is tested. See [ROADMAP.md](ROADMAP.md).

## Roadmap

Short version: a 14-day demand test before building the full product —
landing page + manual/AI-assisted sample reports, measured against explicit
gates, with kill criteria if nobody wants it. Full plan in
[ROADMAP.md](ROADMAP.md).

## Honest status

**Idea stage.** As of December 2026 this repository contains only this
description and the roadmap. There is no working product yet, no users, and
no revenue. Numbers in this README describe the intended model, not results.
The next step is the demand test in the roadmap — if it fails its gates, the
idea gets killed or pivoted, and this README will say so.

## Disclaimer

quoteseal is a decision-support tool, not a substitute for professional
advice (legal, financial, engineering or otherwise). Always verify critical
terms directly with the vendor and, for large commitments, a qualified
professional.
