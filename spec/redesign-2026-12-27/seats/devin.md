**1. Verdict**
A competent dark-mode SaaS template with zero point of view — lime-on-navy, everything centered, every heading the same accent color. For an audience that *is* designers judging design in 3 seconds, it currently argues against itself.

**2. Design direction**
Kill the AI palette. Go editorial, print-inspired — the product *is* a document a client reads, so the marketing site should feel like a well-set spec sheet.

- **Palette (light, warm paper):** bg `#FAFAF7`, surface `#FFFFFF`, ink `#141412`, muted `#6B6B64` (5.9:1 on bg — AA pass), hairline `#E5E2DA`. Accent: keep one loud color but earn it — `#D9480F` (burnt orange, 4.8:1 on white for large/bold, use only for CTA + one emphasis per view) or a deep `#1B4D3E` green. Primary CTA ink-on-accent `#FFFFFF` on `#141412` for max safety.
- **Typography:** load **Inter** via `next/font` (currently referenced but never imported — it silently falls back to system-ui, a free credibility fix) or use **Instrument Serif** for display headlines + Inter for UI/body. H1: 56–64px/1.02, weight 500, tight tracking, sentence case, one italic serif word max. Body 17px/1.6. Eyebrows: 12px uppercase, `letter-spacing:.14em`, muted — never accent-colored.
- **Layout:** asymmetric. Left-aligned hero, max-width 1120px, 12-col grid. Hairline rules instead of cards-with-shadows. Section rhythm ~140px desktop.
- **Hero:** left column headline + sub + form (domain input as one pill with inline submit, studio name as secondary field *below*, not competing). Right column: the mock proposal, tilted ~2deg, on a subtle paper texture — replace generic dots with a real-looking mini proposal using a demo brand (sleepyowl.co swatches). The hero *is* the demo; make it look like output, not decoration.

**3. Section-by-section**

- **Nav:** logo wordmark left, links `How it works · Pricing · FAQ`, right-aligned "Free sample" ghost button. Sticky, hairline bottom border on scroll. Kill the bare `Pricing`-only nav.
- **Hero+form:** as above. Demo chips become small text links under the form ("or try sleepyowl.co · thewholetruthfoods.com · nicobar.com") — chips as buttons read as tag clouds.
- **Demo/progress:** replace pill spinners with a thin progress bar + step label ("Reading brand…" → "Capturing homepage…" → "Writing fixes…"). Fake timers at 2.5s/6s should become real staged API progress or at minimum match actual phases.
- **Proposal mock/result:** this is the product screenshot — treat it like a Figma frame: browser chrome, real prospect logo, real swatch row, score as a large numeral not inline text. On the landing page the result section should reuse `/proposal` styles, not `.card`.
- **How-it-works:** kill the 3-grid of equal cards; use a numbered editorial list with rules, or a single horizontal stepper. One line each, no icons.
- **Pricing:** fix the unit bug — `"/ 5 proposals · $0.60 each"` renders garbage. Render price big, unit as a muted caption line *below* price: "5 proposals · $0.60/proposal". Core gets a hairline accent border + "Most picked" text tag, not a glowing border. Countdown appears **once**, inside pricing only.
- **FAQ:** real `<details>/<summary>` accordion, hairline-separated, left-aligned.
- **Footer:** two columns — product links left, honest credits right ("Brand data by Context.dev · Research by Mindcase"). No centered gray blob.
- **Mobile sticky:** delete it entirely. The hero form is already first-viewport; a fixed CTA that duplicates it and covers FAQ/pricing content is pure cost. If kept, show only after scrolling past hero *and* never over the form.

**4. Top 5 must-fix UX/a11y**

1. **Low-contrast hints:** `#64748b`/`#475569` on `#0b1120` fail WCAG AA for 14px text. Raise muted to `#9AA3B2` (≥4.5:1) or darken bg.
2. **Accent overuse destroys hierarchy:** every `h3` is `#a3e635`. Set headings to ink; reserve accent for eyebrow text, links, CTA, score numeral.
3. **Emoji as UI semantics:** ✅❌ in audit list, ⏳ in countdown, ⚠ in sample warning fail screen readers and look template-y. Use `✓`/`✕` text glyphs or SVG, and `role="img"` + aria-label where emoji remain.
4. **Sticky CTA overlap:** fixed bar covers content; `body{padding-bottom}` only applies ≤640px and doesn't prevent overlap mid-scroll. Remove it (see §3).
5. **Form semantics:** two unlabeled-feeling inputs side by side, submit disabled only on `loading` — add `type="url"`/`inputmode`, `aria-describedby` for the hint line, and an `aria-live="polite"` region announcing "Building proposal for X" so the 6s wait isn't silent.

**5. Memorable authentic detail**
Render the hero mock with the *real* generated proposal for a demo domain — actual sleepyowl.co logo, actual audit score, actual suggested headline — and add a tiny "generated in 6.2s" timestamp + the raw API-ish footer ("brand: Context.dev · research: Mindcase"). Designers trust tools that show their receipts. Even better: a live "last generated" strip under the form cycling real outputs.

**6. Delete**
- Emoji everywhere (⏳ 🚀 ✅ ❌ ⚠ ✓-bullets → typographic marks).
- Two of the three countdown renderings + hardcoded "ENDS IN 7 DAYS" (compute from `LAUNCH_END`; show once in pricing).
- `.herovisual` mock card → replace with real proposal output, not a fake card.
- Mobile `.stickycta`.
- `.grid` how-it-works cards → numbered list.
- `<s>` strikethrough pricing + red underline — use muted "was $9" caption, no alarm color.
- `.was`/`.launch` CSS, `.mock*` CSS once replaced.
- `hint center` Dodo paragraph — compress to one line under pricing buttons; move email fallback to FAQ only.
