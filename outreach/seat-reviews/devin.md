# Devin seat review — PitchPack outreach (27 Dec 2026)

- Seat: Devin CLI `3000.18.13 (ff4183aacc5a)` at `~/.local/bin/devin` (not on PATH; `which devin` empty), print mode (`-p --respect-workspace-trust false --prompt-file …`), read-only brief, no edits/sending.
- Model: **default model only — best-model selection unverified.** `devin models` failed: `Connection failed … https://server.codeium.com/…/GetCliModelConfigs`, so available models could not be listed or pinned explicitly. The review below is Devin's verbatim output on its default.
- Inputs: `outreach/OUTREACH-PACK.md` + `app/page.js` pricing (Free watermarked sample; Starter $9/5; Core $39/20; Agency $69 waitlist; Dodo checkout 503/email-to-buy pending).
- Score arithmetic verified by Muse: rubric maxima sum 110, scores sum 79.

---

# OUTREACH-PACK review — Devin seat (read-only)

Reviewed: `outreach/OUTREACH-PACK.md` (43 lines) against verified product truth in `app/page.js` and the known Dodo 503/"activating" state.

## Score: 79 / 110

| Rubric | Max | Score | Notes |
|---|---|---|---|
| Targeting & audience definition | 15 | 12 | Good ordered personas (`"Freelance web designers / Webflow-Framer-Shopify devs… 500–20k followers"`) and explicit skips (`"Skip: big agencies, students with no clients"`). But follower count is a vanity proxy, not a buying signal — nothing about "posts client work regularly" vs. dormant accounts, and "30 DMs/day" at 5 days assumes DM capacity nobody validated. |
| Hook / sample workflow | 15 | 11 | Strong core: `"Generate proposal… with THEIR studio name"` and `"Never send generic pitch first."` Missing: QA step for sample-mode fallback (see fix #5), no instruction for picking the prospect's domain (the input is the *prospect's* domain — who picks it?), no handling when Context.dev returns the `"SAMPLE MODE — demo output"` banner visible in `page.js:60`. |
| DM copy per channel | 20 | 13 | X script is tight and correctly leads with the artifact. LinkedIn (`"Quick idea: instead of cold-pitching redesigns, send the prospect one-page proposal…"`) is feature-dumpy and puts pricing (`"$9/5 or $39/20, no subscription"`) in first touch. WhatsApp script also front-loads `"$39 for 20 white-label proposals"` before any interest is established. No email script exists despite "cold-email opener included" being a paid-tier feature. |
| Follow-up & reply handling | 10 | 7 | One follow-up + hard stop (`"Stop after 2 touches"`) is correct. Positive-reply script is usable. Missing: reply-speed expectation, no rule that a reply on any channel stops all others, no path from "yes" to actually delivering value beyond the pricing line. |
| Objection handling | 10 | 8 | Good spread (`"AI slop"`, `"I do this manually"`, `"Price high"`, `"Checkout not working"`). Gaps: no "who are you / why me" credibility answer, no "I already have a proposal process" (partially covered by "I do this manually"), no "is this legit / who is Pintu" — the sender identity is never established in any script. |
| Pricing / conversion honesty | 10 | 9 | Accurate to `page.js`: Free watermarked no-login, Starter $9/5, Core $39/20, Agency waitlist, no subscription. `"Activation by email after payment confirms"` matches FAQ. `"Checkout not working"` objection correctly routes to email reserve while Dodo pending. Deductions: `"One client reply pays for it"` and `"usually covers it many times"` are unverifiable ROI claims presented as fact — should be softened to a framing, not a promise. |
| Deliverability / spam & platform risk | 15 | 7 | Weakest area. No mention of secondary sending domains, SPF/DKIM/DMARC, mailbox warmup, list verification, or opt-out/postal address — all required for any email channel. For DMs: no LinkedIn connection-request limits, no X DM rate guidance, WhatsApp is hand-waved as `"only known contacts / groups where allowed"` without defining "allowed." No rule for stopping other channels on reply. The kill criteria exist but there's no stop-loss for spam reports/block rates. |
| Measurability / kill criteria | 10 | 8 | Concrete: `"30 DMs/day… 150"`, `"0 sales after 75–150 DMs by 5–9 Jan"`, `"<2–3 sales by 10–14 Jan = passive only."` Missing: reply-rate thresholds for iterating copy before the kill date, no definition of what counts as a "DM" (connection request vs. message), no channel-level split so you can't tell which script works. |
| Readiness given Dodo pending | 5 | 4 | Header correctly says `"Do NOT promise instant checkout until Dodo approves"`. The post-reply script says `"Checkout: pitch.pintukr.in#pricing (Dodo, cards+UPI)"` — honest but doesn't mention the email-to-buy fallback in the *positive* path (only in the objection). Nothing in any DM tells the sender what to do if the sample generation itself fails. |

**Total: 79/110** — a solid v1 pack, not yet send-safe at scale.

## Top 5 fixes (ranked by impact on replies/sales)

**1. Add an email channel — it's the only scalable channel and the product literally sells an "opener."**
*Problem:* The pack has X/LinkedIn/WhatsApp DM scripts only. 30 DMs/day manually caps at ~150 touches/week; cold email is where this product's own pitch ("cold-email opener included") should live. No subject lines, no opt-out, no sending-domain plan.
*Exact fix:* Add a 3-email sequence: (a) subject `quick one for [studio]`, body = observation → link to sample → one question; (b) follow-up day 3 adding a second prospect angle; (c) breakup day 7. Include opt-out line + postal address, and a pre-flight checklist: secondary domain, SPF/DKIM/DMARC, warmed mailbox, verified addresses, <2% bounce.
*Why:* Email replies at even modest rates out-convert DM volume you can manually sustain, and the deliverability discipline is what keeps the domain alive.

**2. Remove price from first-touch DMs (LinkedIn + WhatsApp).**
*Problem:* LinkedIn script says `"$9/5 or $39/20, no subscription"` and WhatsApp says `"$39 for 20 white-label proposals"` before the prospect has shown any interest. Price-first kills curiosity and reads as a pitch, not a gift.
*Exact fix:* First touch = sample link + one question only. Price appears only in the post-reply script (which already exists and is fine).
*Why:* The entire hook is "I made you something free." Quoting $39 in the same breath as "free sample" creates cognitive dissonance and filters out exactly the tire-kickers who'd have replied.

**3. Fix the sample-generation QA gap before the first DM.**
*Problem:* `page.js:60` shows `⚠ SAMPLE MODE — demo output, not real brand data` when Context.dev fails or returns thin data. The workflow (`"Generate proposal… copy share link"`) has no check that the generated sample is real. Sending a prospect a link that says "demo output" is worse than not sending.
*Exact fix:* Add step 3.5: open the share link yourself, confirm the brand name/logo/colors match the real business and no SAMPLE MODE banner appears. If it does, either pick a different prospect domain or tell the prospect you'll send it manually — never send the demo.
*Why:* This is a one-time catastrophic trust failure per prospect, and it's completely preventable with a 10-second check.

**4. Add a "who are you" credibility line + sender identity to every script.**
*Problem:* No script establishes who Pintu is. `"saw your [specific work]"` + a tool link + a domain is a pattern spam filters and humans both recognize. The objection list has no "who is this?" answer.
*Exact fix:* Add one short clause to each opener naming the sender plainly (e.g., `"I'm Pintu — I build PitchPack, a tool that…"`), and add an objection reply: `"Fair question — I'm Pintu, a developer in Mumbai. PitchPack just turns a prospect's site into a branded proposal page. The sample link shows what I mean."`
*Why:* Anonymous tool links get reported; named humans get replies. This also feeds the "AI slop" objection defense.

**5. Rewrite the LinkedIn script (it's the weakest copy) and add reply-tracking rules.**
*Problem:* The LinkedIn script explains the mechanism (`"3 evidence-backed fixes and a new headline — generated in seconds, white-label under [studio]"`) instead of showing the artifact. It's ~3x longer than X with lower signal density.
*Exact fix:* See rewrite below. Also add: "Log channel + variant per send; if any channel hits >5% block/report rate, stop it immediately; any reply stops all touches for that prospect."
*Why:* LinkedIn is likely the highest-intent channel for this audience (designers live there), so it's the worst place to have the weakest script — and untracked sends make the kill criteria uninterpretable.

## Weakest DM rewrite: LinkedIn

*Why weakest:* It's the primary B2B channel for this audience, it's the longest script, it front-loads mechanism + pricing instead of the artifact, and it never names the sender.

```
Hi [name] — I'm Pintu, I build PitchPack. Saw [prospect]'s site and ran it through the tool; it generated a redesign proposal with their logo, colors, and 3 evidence-backed fixes under your studio name: [link]

Free to look, no login. If you ever want one for a client you're chasing, say the word and I'll run another.
```

Notes on choices: names the sender (`"I'm Pintu"`), leads with the finished artifact not the tool description, drops all pricing until they reply, keeps the ask tiny (`"say the word"`), and uses the prospect's actual domain placeholder `[prospect]` so the personalization is concrete. No claims, no numbers, no social proof — nothing to defend.

**Verdict: send small test, not now, not wait.**

Exact conditions:
- **Today:** send ≤10 manual DMs (X + LinkedIn only, no WhatsApp) using the QA'd sample workflow — i.e., after fix #3 is in place. The free sample path (`/api/teardown` → share link) does not depend on Dodo, so the hook works while checkout is 503.
- **Every positive reply while Dodo is pending:** use the email-reserve path verbatim (`"email pksharmagh4@gmail.com, I'll reserve your pack at same price"`) — do not send anyone to a checkout button that will 503.
- **Scale gate:** do not hit 30/day until (a) Dodo checkout returns a real `checkoutUrl` on a test purchase, and (b) you've logged ≥50 sends with reply/block data. If Dodo approval exceeds ~72h and email-to-buy volume is real, that's a signal the product converts without checkout — keep selling via reserve, don't pause.
- **Kill criteria unchanged** but add: if the first 10 sends produce 0 replies *and* samples were QA'd, the problem is targeting/copy, not checkout — iterate the LinkedIn opener before blaming Dodo.
