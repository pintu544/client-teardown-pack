# Cursor seat review — PitchPack outreach

_Seat: Cursor `agent` CLI, read-only `--mode ask --sandbox enabled`, model grok-4.7-high, 27 Dec 2026. Reviewed `outreach/OUTREACH-PACK.md` + `app/page.js` pricing. Note: `~/workspace/bin/cursor-review` wrapper exists but was not run — its script text returned in a tool result was flagged by an execution-risk check, so the agent CLI was used directly per task fallback. No edits to outreach/app, nothing sent._

## Score: 62/110

| Criterion | Score | Notes |
|---|---|---|
| Targeting | 10/15 | ICP is the right buyer (freelance designers / small studios selling redesigns). Skip list and kill dates exist. Volume plan (30 personalized samples/day) fights the sample-first workflow. Branding freelancers are a weaker adjacent list. No qualify step that they actually pitch redesigns. |
| Hook & sample workflow | 12/20 | Sample-before-pitch is the strongest idea in the pack. Step 1 still lets you guess a cafe/clinic/D2C/coach prospect they never named. Workflow never mentions the watermark, SAMPLE MODE, or checking the generated page before send. |
| DM scripts | 13/25 | X is usable. LinkedIn is a feature dump with price on first touch. WhatsApp leads with $39/20. After-positive is the conversion message and it points people at live Dodo checkout. |
| Objection handling | 9/15 | Checkout-pending reply is the best line in the pack. Price and “manual” replies use unsupported claims (“usually covers it many times”, “an hour per prospect”). Studio-name paid-only claim conflicts with the free form on the page. |
| Pricing & offer clarity | 10/20 | Dollar amounts match ($9/5, $39/20, $69 waitlist, no subscription). Core is **$1.95/proposal vs Starter $1.80**, so the “most popular” pack is worse unit economics. Starter card omits studio name; Core includes it. |
| Trust/risk & checkout honesty | 8/15 | Pack header and FAQ are honest about 503 / email-to-buy. After-positive DM and the live-looking “Get Core — $39” / “Secure checkout by Dodo Payments” copy undo that honesty at the moment of sale. |
| **Total** | **62/110** | |

## Top 5 fixes

1. **After-positive DM promises live checkout while Dodo is pending.**  
   Evidence: pack header says “Do NOT promise instant checkout until Dodo approves; sell as reserve/email-to-buy.” The after-positive script says “Checkout: pitch.pintukr.in#pricing (Dodo, cards+UPI). Activation by email after payment.” Page buttons still read “Get Starter — $9” / “Opening secure checkout…”, and the pricing hint says “Secure checkout by Dodo Payments (cards + UPI).” FAQ is the honest line: “If checkout shows activating, email pksharmagh4@gmail.com and we will reserve your pack.”  
   Why it costs sales: a warm reply is the only moment this pack can convert. Sending them to a 503 checkout looks broken, and the DM never tells them to email.  
   Fix: rewrite after-positive as reserve/email-to-buy. Name Starter $9/5 and Core $39/20. Give `pksharmagh4@gmail.com`. Keep “activation by email.” Drop “Checkout: … Dodo, cards+UPI” until approval.

2. **Core is priced worse per proposal than Starter, and the close script leads with that number.**  
   Evidence: pack notes “Starter $9/5 ($1.80 ea) · Core $39/20 ($1.95 ea, most popular).” Page tiers match: Starter “5 proposals · $1.80 each”, Core “20 proposals · $1.95 each” with “MOST POPULAR.” After-positive: “Core is $39 for 20 proposals ($1.95 each).”  
   Why it costs sales: anyone who does the math buys Starter, or stalls. Highlighting $1.95 on the close makes Core look like a worse deal.  
   Fix: stop quoting per-unit on Core in DMs. Close on pack price and count (“$39 for 20”). If Core stays “most popular,” the page needs a reason that is actually on the card (opener + studio name), and the unit line should not make Core look more expensive than Starter.

3. **LinkedIn and WhatsApp put price in the first message, against the pack’s own sample-first rule.**  
   Evidence: workflow step 3: “Send link + screenshot. Never send generic pitch first.” LinkedIn first touch: “If useful, packs are $9/5 or $39/20, no subscription.” WhatsApp first touch: “Tool is PitchPack … free sample, $39 for 20 white-label proposals.”  
   Why it costs replies: cold designers have not judged the sample yet. Price plus product name turns the hook into a pitch, which is the thing the workflow says not to send.  
   Fix: first touch = their work + sample link + one question. Price only after they open the sample or ask. WhatsApp to known contacts can stay shorter, still without $39 on message one.

4. **Sample workflow can send the wrong prospect, a watermarked page, or SAMPLE MODE output.**  
   Evidence: step 1: “Pick designer’s likely prospect niche (cafe, clinic, D2C, coach) OR ask.” Page sample banner: “SAMPLE MODE — demo output, not real brand data.” Hint: “1 free watermarked sample.” Objection copy: “Free is 1 watermarked sample.” The four workflow steps never say check the banner, mention the watermark, or confirm the prospect is one they would actually pitch.  
   Why it costs replies: a cafe sample to a SaaS designer, or a watermarked/demo page they might forward to a client, kills the “this is for you” effect.  
   Fix: default to asking “Want me to make one for a prospect you’re chasing?” If you pick a domain, it must match work they already posted. Before send: confirm real brand data (no SAMPLE MODE), screenshot, and say the free page is watermarked.

5. **Starter vs Core feature copy disagrees with the pack, and free sample already allows a studio name.**  
   Evidence: pack objection: “Paid removes watermark + your studio name on 5/20 proposals.” Page Starter features: “5 white-label proposal pages”, “3 improvements + suggested copy each”, “Print / PDF export” — no studio-name line. Core features include “Your studio name on every proposal.” Free form still has “Your studio name (optional)” and renders “PREPARED BY [STUDIO]” on the sample.  
   Why it costs sales: Starter looks incomplete next to Core, and the paid-only studio-name claim is false if the free sample already shows their name. Buyers who notice that stop trusting the rest of the offer.  
   Fix: make Starter and Core both list studio name if that is true, or state the real Starter limit. Align the objection line with the page. Keep watermark as the free vs paid difference if that is the actual gate.

## Weakest DM

**After sample opened / positive reply.** This is the close, and it sends a ready buyer to `pitch.pintukr.in#pricing` with “Dodo, cards+UPI” while checkout is a 503 email-to-buy. It also leads with Core at “$1.95 each,” which is a worse unit price than Starter, so the warmest lead gets the least honest and least attractive offer.

## Rewrite of weakest DM

Glad it landed. If you want this on real prospects: Starter is $9 for 5 white-label proposals, Core is $39 for 20. No subscription.

Checkout on the site is still activating, so the pay button will not complete yet. Email pksharmagh4@gmail.com and I’ll reserve the pack at the same price and activate it by email after you confirm.

Want Starter to test on the next [prospect/niche]?

## Pricing consistency check

**Matches**
- Free: 1 watermarked sample, no login. Pack notes and page hint/FAQ agree.
- Starter: $9 / 5. Pack and page agree. Unit math $9÷5 = $1.80 matches both.
- Core: $39 / 20, marked most popular, cold-email opener included. Pack and page agree. Unit math $39÷20 = $1.95 matches both.
- Agency: $69 waitlist / coming soon. Pack and page agree. Page features: 50+ proposals, team seats, priority support.
- No subscription. Pack and FAQ agree.
- Activation by email after payment. Pack after-positive, page hint, and FAQ agree on email activation.
- Reserve path: pack objection “email pksharmagh4@gmail.com … reserve your pack” matches FAQ “If checkout shows activating, email pksharmagh4@gmail.com and we will reserve your pack.”

**Mismatches and oddities**
- **Inverted unit pricing:** Starter $1.80 each, Core $1.95 each. Volume pack costs more per proposal. Page prints both unit prices on the cards. After-positive DM repeats Core’s $1.95. That is a conversion own-goal even if the headline prices match.
- **Checkout honesty:** Pack header forbids promising instant checkout. After-positive DM says “Checkout: pitch.pintukr.in#pricing (Dodo, cards+UPI).” Page buy buttons still say “Get [tier] — $[price]” and “Opening secure checkout…”. Hint still says “Secure checkout by Dodo Payments (cards + UPI).” FAQ is the only buyer-facing 503/email line. Outreach that points at `#pricing` currently sends people into that gap.
- **Studio name:** Pack says paid unlocks studio name on 5/20. Page Starter card does not list studio name; Core does. Free generator still accepts a studio name and prints “PREPARED BY …”.
- **Channel price coverage:** LinkedIn cites $9/5 or $39/20. WhatsApp cites only $39 for 20 and skips Starter. After-positive mentions Starter only as a fallback after pushing Core.
- **Unsupported close claims (same line on pack and page):** “One client reply pays for the pack” / “one client reply pays for it.” Price objection adds “One reply from 5 proposals usually covers it many times.” Neither file shows a sale, reply rate, or client result. Fine as a hope, weak as a close while checkout is email-only.
- **Agency $69:** pack says waitlist; page button is “Join waitlist” via mailto. Consistent. Do not sell Agency as buyable in DMs; the pack already does not.
