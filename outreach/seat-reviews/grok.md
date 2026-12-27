# Grok seat review — PitchPack outreach

## Score: 57/110

| Category | Score | Why |
|---|---|---|
| Targeting | 9/15 | ICP is right (freelance designers / small studios selling redesigns). Filter is follower count (500–20k), not a buying signal. 30 DMs/day and “WhatsApp groups where allowed” are volume-first. |
| Hook/sample | 11/20 | Sample-first is the right play. Workflow still allows guessing a niche (“cafe, clinic, D2C, coach”). Existing samples in `outreach/samples/SAMPLES.md` are generic, studio field empty. Proposal page always stamps `FREE SAMPLE` and `Proposal generated with PitchPack`. |
| DM copy | 12/25 | X is usable. LinkedIn dumps features and $9/$39 on first touch. WhatsApp names the tool and $39 before the sample is judged. All three are fill-in templates. |
| Follow-up+close | 7/15 | Two-touch stop is disciplined. Day-2 line is a “quick bump.” After-sample close sends people to `#pricing` and “Dodo, cards+UPI” while checkout is 503. |
| Objections | 6/10 | Six replies exist; checkout reply is honest. “AI slop” depends on sample quality the files do not support. “Hour per prospect” and “usually covers it many times” are unsupported. |
| Pricing/value | 8/15 | $9 entry and no subscription are clear. Core is $1.95 each vs Starter $1.80, so “most popular” is a worse unit price. “One client reply pays for the pack” has no proof in the files. |
| Trust/risk | 4/10 | Hackmas footer, Gmail buy path, PitchPack watermark on the “white-label” page, long hash share links, kill criteria that ignore 503 checkout. |
| **Total** | **57/110** | |

## Verdict

The pack has the right buyer and the right hook (a sample under their studio name), then spends that hook on template pitches, first-touch pricing, and a checkout URL that currently 503s. Sample quality and the proposal page’s `FREE SAMPLE` / PitchPack footer will confirm the “AI slop” objection the copy tells people to judge. Do not run 30 DMs/day until the close path, sample QA, and first-touch copy match the product state in the pack header.

## Top 5 fixes

1. **After-sample close promises a checkout that is not live.**  
   Pack header: “Do NOT promise instant checkout until Dodo approves.” After-sample script: “Checkout: pitch.pintukr.in#pricing (Dodo, cards+UPI).” Page buttons still say `Get Core — $39`; checkout route returns 503 “Checkout is activating… email pksharmagh4@gmail.com to buy today.”  
   **Fix:** Replace the close with: “Core is $39 for 20. Checkout is still activating, so email [your address] with Starter or Core and I’ll reserve it at this price and activate by email. Want Starter $9/5 to test?” Remove `#pricing` as the buy CTA until Dodo approves.  
   **Impact:** Stops warm replies from hitting a dead pay button and bouncing.

2. **LinkedIn and WhatsApp sell the tool and the price before the sample is judged.**  
   LinkedIn: “generated in seconds, white-label… packs are $9/5 or $39/20… Want me to run one for your next prospect?” WhatsApp: “Tool is PitchPack… $39 for 20 white-label proposals.” Workflow rule: “Never send generic pitch first.”  
   **Fix:** First touch = their work + one sample link + one ask (“Want one for a prospect you’re chasing?”). Price only after they open or reply.  
   **Impact:** Higher open/reply rate; price objections move to people who already saw the asset.

3. **“White-label” claim does not match the page they are asked to judge.**  
   Objection reply: “Paid removes watermark + your studio name on 5/20 proposals.” FAQ: “white-label proposal page link or PDF under your studio name.” `app/proposal/page.js` always renders `· FREE SAMPLE` and `Proposal generated with PitchPack · Brand data by Context.dev`. Core uniquely lists “Your studio name on every proposal”; Starter does not. Samples in `SAMPLES.md` have `"studio":""`.  
   **Fix:** In DMs, say “free sample is watermarked; paid packs drop the watermark.” Generate every outbound sample with their studio name filled. Do not call the free link white-label.  
   **Impact:** Stops a designer from opening the link, seeing PitchPack branding, and treating the pitch as bait.

4. **Sample QA is missing, and the saved samples look templated.**  
   Objection: “sample uses their real brand + evidence from their site. Judge the sample.” `SAMPLES.md`: Bombay Sweet Shop / Sleepy Owl / Nicobar suggested headlines follow “{Brand}: Retail & E-commerce done right, without the guesswork.” Country Bean current headline is `[Country Bean](https://countrybean.in/)`. Repeated fixes: “Add a clear pricing / packages section,” “Speed + mobile polish pass,” evidence “Baseline audit check.”  
   **Fix:** Before each DM, open the sample. If headline, evidence, or improvements look generic, regenerate or skip. Never send a sample with an empty studio name. Prefer asking “Want me to make one for a prospect you’re chasing?” over guessing cafe/clinic/D2C/coach.  
   **Impact:** The only proof asset either earns the reply or gets discarded before it burns the account.

5. **Kill criteria can fire on payment friction, and the volume target ignores channel risk.**  
   Kill: “0 sales after 75–150 DMs by 5–9 Jan.” Checkout is 503. Daily target: “30 DMs/day.” LinkedIn copy is a cold pitch paragraph, not a connection-then-message sequence. WhatsApp: “groups where allowed.”  
   **Fix:** Split metrics: replies, sample opens, reserve/email-to-buy, paid. Kill cold scale if reply rate stays near zero after 40 hand-sent DMs; do not treat 0 sales during 503 as product failure. Cap LinkedIn to manual, spaced sends. WhatsApp only to known contacts. Rewrite kill line to: “0 paid and <3 reserve emails after 75 qualified DMs once checkout is live = stop.”  
   **Impact:** Avoids killing a working hook because pay is down, and avoids burning LinkedIn/WhatsApp on 150 near-identical pitches.

## Weakest DM — rewrite

**LinkedIn** is the weakest. It opens with “Quick idea,” dumps the mechanism (“their own logo/colors, 3 evidence-backed fixes and a new headline — generated in seconds”), puts `$9/5 or $39/20` in the first message, then asks them to want another sample after already sending one. That is a vendor pitch in a channel where the first note should be short and about their work.

```
Hi [name] — your [specific project / post] stood out, especially [one concrete detail].

I made a one-page redesign proposal for [prospect domain], branded as [studio name]: [sample link]

Screenshot attached. Free, watermarked, no login.

If you are chasing a redesign client right now, send me their domain and I will make that one instead.
```

**Why it beats the original:** it leads with their work and a judged sample, keeps one ask, and holds price until they reply.

## Keep as-is

- Status line: pack is ready, **NOT sent**; checkout 503; do not promise instant checkout.
- ICP order: freelance web designers / Webflow-Framer-Shopify first; skip big agencies, students with no clients, course-only sellers.
- Hook rule: send the sample link + screenshot; never lead with a generic pitch.
- X CTA shape: “Want one for a client you're chasing? Free, no login.”
- Objection: checkout not working → email to reserve at same price, remove after Dodo approval.
- Objection: send more free → 1 watermarked sample; paid is 5/20.
- Objection: not now → leave the free sample URL, no chase.
- Cadence cap: one follow-up after 2 days; stop after 2 touches with no reply.
- Offer facts that match the page: free watermarked sample, Starter $9/5, Core $39/20, Agency $69 waitlist, no subscription.
- Pricing note that Core includes the cold-email opener (matches `app/page.js` Core features).
