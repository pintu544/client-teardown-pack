## 1. Verdict

PitchPack sells design credibility through a landing page that looks interchangeable with hundreds of AI tools.  
The biggest opportunity is to make the proposal itself the hero. Designers should want to send it before they read the pricing.

## 2. Design direction — Editorial design studio

**Palette** — Warm paper, near-black typography, precise cobalt accents.

| Role | Hex | Contrast |
|---|---|---|
| Canvas | `#F7F6F2` | — |
| Document | `#FFFFFF` | — |
| Primary text | `#1C1D21` | 15.6:1 on canvas |
| Secondary text | `#52565F` | 6.8:1 on canvas |
| Action | `#244AD8` | 6.9:1 with white |
| Dividers | `#DDDCD7` | Decorative only |

**Typography** — Google Fonts’ Instrument Sans via `next/font`. Hero 64/66px, weight 600, tracking −0.045em. Mobile 40/43px. Section headings 36/42px, weight 600. Body 17/26px. Labels 14px, weight 500. System monospace for audit measurements.

**Layout** — 1200px maximum width, 12-column grid, 24px gutters, 96px section spacing. Left-aligned composition. Restrained 8px radii, fine rules, generous whitespace. Reserve shadows for the proposal document.

**Hero** — Five columns for copy and form, seven for a genuine proposal preview.

> Turn a website into your next pitch.  
> Paste a prospect’s domain. Get three specific improvements and a branded proposal you can send under your name.

## 3. Section-by-section

- **Nav** — Custom folded-paper wordmark, Example, How it works, Pricing, understated “Try free” link.
- **Form** — Persistent domain label, optional studio field, full-width cobalt “Generate free proposal” button. Explain one watermarked sample, no login or card.
- **Demo/progress** — Retain all three domain chips. Selecting one updates the document preview. Show Brand → Screenshot & audit → Proposal with meaningful status text.
- **Proposal** — Reuse one Next.js document component across preview, result and shared page. Show actual homepage imagery, logo, palette, score, three numbered evidence-backed recommendations and original versus suggested headline/CTA. Separate the creator toolbar for Copy link, Open proposal, Print/PDF and cold-email opener upsell.
- **How it works** — One horizontal numbered sequence with thin separators. Paste → Review → Send.
- **Pricing** — Align prices and buttons across tiers. Put quantities and unit costs on separate lines.

| Starter | Core | Agency |
|---|---|---|
| **$3** ~~$9~~ | **$9** ~~$39~~ | **$69** |
| 5 proposals | 25 proposals | Waitlist |
| $0.60 each | $0.36 each | Coming soon |

One countdown above pricing, ending **3 Jan 2027, 23:59 IST**. Explain one-time purchase, Dodo Payments activating, reservation via pksharmagh4@gmail.com without payment, activation by email after payment.

- **FAQ** — Native `<details>` covering watermark, sharing, credits and activation.
- **Footer** — Support, data attribution and copyright.
- **Mobile** — Stack form above preview. Remove the fixed CTA entirely.

## 4. Top five must-fix issues, ranked

1. **White-label leakage.** `proposal/page.js` always displays FREE SAMPLE, vendor credits and acquisition links. Gate watermark by entitlement. Give shared pages neutral metadata and remove promotional UI.
2. **PDF leakage.** The homepage print rules leave the opener upsell visible. Print only the proposal, override pale list colors and prevent recommendation blocks splitting across pages.
3. **False success feedback.** Await clipboard writes before confirming. Provide selectable-link fallback. Replace timer-driven progress claims with verified stages or indeterminate progress.
4. **Invisible errors.** Checkout failures currently render back in the hero. Display errors beside the relevant action with `role="alert"`. Focus the generated result heading.
5. **Contrast and responsive accessibility.** Existing hints measure 3.96:1, footer 2.48:1. Apply the new palette, adaptive prospect CTA foreground, visible focus rings, 44px targets and wrapping brand rows.

## 5. Memorable detail

**Designer’s annotations.** Place numbered margin notes beside the real homepage screenshot, connecting each verified visual issue to its recommendation. Preserve them in PDF. This makes the deliverable feel individually reviewed.

## 6. Delete

Emoji, fake browser dots, fabricated mock metrics, repeated scarcity, blanket lime headings, oversized rounded cards, “One client reply pays for the pack,” and the literal “Upsell” label.

*Reviewed all four files and both redesign screenshots. Live access was unavailable. No files changed.*
