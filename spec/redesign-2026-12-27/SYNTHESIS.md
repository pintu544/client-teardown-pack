# PitchPack redesign — 7-seat synthesis (27 Dec 2026)

Seats run read-only before final: Muse (orchestrator), Codex (review profile), Kiro (v3, 0.49 credits), Cursor (grok-4.7-medium), Grok, Devin. **Antigravity blocked: individual quota exhausted, resets in ~165h (~3 Jan 2027) — 429, not retried.** Raw reviews in `seats/`. Impeccable context ran (no PRODUCT.md; subagent brief substituted for init interview). ui-ux-pro-max suggested generic glassmorphism/blue SaaS — rejected against seat consensus + designer audience.

## Consensus (5 of 6 external seats + Muse)
- Kill navy+lime AI template. Light warm-paper editorial studio: paper canvas, ink type, one deep-green accent, prospect brand color only on the proposal sheet.
- Left-aligned split hero: copy + labelled form left, real-looking proposal sheet right (crop marks, palette strip, letterhead, big audit numeral). The artifact is the hero.
- Delete all emoji, triple countdown (keep live countdown in hero + pricing), false "SAVE 40% VS STARTER" badge, traffic-light mock, lime headings, centered 880px stack.
- Pricing: price big, was-price muted, unit on its own line, Core = "Most picked".
- A11y: visible labels, focus-visible ring, secondary text >=4.5:1, errors beside the action with role=alert, 44px+ targets, tabular numerals.
- Mobile sticky CTA only after hero form leaves viewport, focuses domain field; never covers content.
- /proposal is client-facing: paper sheet, prospect brand only, sample watermark only in sample mode, no PitchPack sales chrome, print = sheet only (opener/toolbar excluded).
- How-it-works as numbered hairline rows, FAQ as details/summary, two-column footer.

## Dissent
- Kiro: keep dark (zinc-950 + green-500). Rejected: product is a client document; paper reads as proof/leave-behind and differentiates from every dark AI tool. Its a11y/pricing/sticky fixes adopted.
- Accent hue varied (cobalt Codex, burnt orange Devin, deep green Cursor/Grok). Chose deep green #174C3C: print-proof, calm in front of clients, pairs with warm paper.
- Countdown placement split hero vs pricing; kept both (2x, down from 3x) because launch price is the offer.

## Implemented
Instrument Sans + Instrument Serif italic accent via next/font; mono only for data (domain, countdown, score). See app/globals.css tokens.
