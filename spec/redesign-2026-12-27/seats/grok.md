I'll read the four app files and the current UI so the review is grounded in the actual code.

**1. Verdict**
PitchPack reads as a lime-on-navy AI landing template: centered stack, emoji, lime on every heading, a fake browser mock. A designer would hesitate to send this URL, and the share page still wears PitchPack chrome in front of the prospect.

**2. Design direction**
Light studio paper, ink type, one accent. Prospect brand color lives only on the proposal.

Palette: canvas `#F4F1EA`, surface `#FFFFFF`, ink `#161513` (16.4:1 on canvas), muted `#5C584F` (6.3:1), line `#DDD8CC`, accent `#1B4D3E` (white on it 8.7:1), danger `#9B2C2C`, focus ring `#1B4D3E` 2px + 2px offset. Hints and footer use muted, never `#64748B` / `#475569`.

Type: **IBM Plex Sans** (UI) + **IBM Plex Mono** (domains, scores, countdown). Load via `next/font`. H1 48/56, weight 600, tracking −0.03em. Body 17/28, 400. Labels 13/18, 500. Mono meta 13/18. Proposal H2 28/34, 600.

Layout: 1120px shell, 12-col, 24px gutters, 8px scale, left-aligned. Desktop hero is split: copy + form left (7), proposal sheet right (5). Mobile stacks form first.

**3. Section-by-section**
- **Nav:** wordmark left; How it works, Pricing, Free sample right. 64px bar, hairline bottom, sticky.
- **Hero + form:** H1 “Cold DM? Lead with a fix.” One sentence. Visible labels on Domain and Studio. Domain field 48px, studio secondary. Primary button “Free sample proposal”. One live countdown in mono under the form. Trust line: 1 free sample · no login · share link + PDF.
- **Demo / progress:** chips as quiet text buttons under the form. Progress as a 3-step mono rail (Brand → Screenshot + audit → Proposal) with `aria-live`.
- **Mock / result:** replace the lime browser card with a paper proposal sheet using the three demo brands as labeled examples. Result is a full-width document: logo, swatches, screenshot uncropped (`object-fit: contain`), audit as a table, three numbered fixes with evidence, suggested headline. Actions in one row.
- **How it works:** numbered 01–03, left-aligned, no cards.
- **Pricing:** three columns, price and unit on separate lines (`$3` then `5 proposals · $0.60 each`). Strike `$9` / `$39`. Core marked “Most used”. Agency waitlist. One countdown. Keep Dodo copy and `pksharmagh4@gmail.com` fallback verbatim.
- **FAQ:** four questions as a definition list, 680px, left.
- **Footer:** muted 14px, Context.dev credit, watermark note, Hackmas line.
- **Mobile sticky:** show only after the hero form leaves the viewport; hide while the form is visible; 16px gap; `padding-bottom` on `main` so FAQ and footer stay tappable.

**4. Top 5 must-fix**
1. **White-label leak.** Proposal page uses PitchPack navy, lime `h3`, and “Create your own proposal”. Make `/proposal` a light document, prospect color only, sample watermark kept, PitchPack credit in 12px muted footer.
2. **Contrast.** `.hint` `#64748B` ≈ 4.0:1, footer `#475569` ≈ 2.5:1, `.evidence` 13px `#64748B`. Set secondary text to `#5C584F` on paper or `#C4BDB0` if any dark band remains.
3. **Mobile sticky CTA.** Fixed bar covers how-it-works and duplicates the hero button. Gate on scroll; keep 76px+ safe area.
4. **Form a11y.** Inputs have `aria-label` only, no visible labels, no `:focus-visible`. Add labels, 2px focus ring, error directly under the form with `role="alert"`.
5. **Pricing scan + false badge.** Unit wraps inside the `$3` heading; Core says “SAVE 40% VS STARTER” while Core costs more than Starter. Split price/unit; drop that badge; keep was-prices.

**5. Memorable detail**
A print-proof proposal sheet: crop marks at the corners, prospect palette as a 6-swatch ink strip, domain in mono in the letterhead. Typing a demo chip swaps the sheet to that brand. Designers recognize a proof; templates use browser chrome.

**6. Delete**
Emoji (⏳ ✓ 🚀 ⚠ ✅ ❌), triple countdown, lime-on-every-`h3`, centered 880px stack, fake traffic-light mock, “SAVE 40% VS STARTER”, Inter declared but never loaded, sticky CTA while the hero form is on screen, PitchPack lime on the client proposal.
