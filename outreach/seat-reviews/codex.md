## 1. Conversion score — 42/110

**The biggest problem is that the sample undermines the very promise used to sell the product.** The checkout issue compounds that problem.

| Category | Score | Evidence |
|---|---:|---|
| Targeting | 11/15 | Freelance redesigners and 2–10-person studios are sensible buyers. The 500–20k follower filter measures audience size, with no evidence of outbound activity. `OUTREACH-PACK.md:5–10` |
| Hook/sample | 5/25 | All five samples recommend a pricing section. All five use “done right, without the guesswork.” All five open with the same missing-pricing-page complaint. `SAMPLES.md:6–40` |
| DM scripts | 10/20 | X leads with tangible work. LinkedIn crams features, pricing and multiple asks into one message. WhatsApp jumps straight to $39. `OUTREACH-PACK.md:19–26` |
| Pricing/anchoring | 8/20 | Starter costs $1.80 each, Core $1.95 each. The larger pack penalizes volume. The supposed Core opener is already copyable for free. `page.js:39–41,89–91` |
| Trust/friction | 3/20 | Checkout returns 503 while pricing promises secure checkout. “MOST POPULAR” lacks supporting sales evidence. The FAQ reveals the reservation fallback too late. `page.js:104–119` |
| Follow-up/objections | 5/10 | Sensible two-touch limit. Unsupported claims about saving an hour and one reply covering the purchase weaken credibility. `OUTREACH-PACK.md:28–40` |
| **Total** | **42/110** | **38.2%** |

## 2. Top five fixes, ranked by expected conversion lift

### 1. Fix the actual proposals before distributing them

**Problem** — Bombay Sweet Shop, Nicobar and Sleepy Owl receive identical improvement lists. Country Bean and The Whole Truth Foods receive another identical list. A missing standalone pricing page is insufficient evidence that an ecommerce shopper cannot find prices.

**Exact change** — Suppress the missing-pricing recommendation for ecommerce domains. Require each recommendation to reference an observed page element. Replace industry-label headlines with product-specific copy. For example, a candidate headline for Sleepy Owl would be:

> Café-style coffee at home, without the café equipment.

Verify the product claim before using it. Reject any sample containing “done right, without the guesswork.”

**Why** — Designers are being asked to stake their professional reputation on this output. The current samples validate the “AI slop” objection before the buyer even raises it.

### 2. Eliminate the broken-checkout experience

**Problem** — The positive-reply DM directs interested buyers to a known 503. The page displays checkout errors inside the hero, away from the pricing buttons (`page.js:18–19,56,110–113`).

**Exact change** — Until Dodo approval, replace both purchase buttons with reservation mailto links.

- **Reserve Starter — $9**
- **Reserve Core — $39**

Display immediately underneath:

> Payments are being activated. Reserve your pack free today. We'll email you a payment link when checkout opens. No payment required now.

Remove the secure-checkout claim until verified live.

**Why** — A failed payment attempt wastes the highest-intent moment in the funnel. Reservations are measurable purchase intent, although they contribute zero verified Hackmas profit.

### 3. Correct the inverted volume discount

**Problem** — Four Starter packs cost $36 for 20 proposals. Core charges $39 for the same quantity. The opener provides weak differentiation because the free interface already exposes it.

**Exact change** — Keep the $39 revenue anchor and increase Core's allowance.

| Tier | Proposed offer | Per proposal |
|---|---|---:|
| Free | 1 watermarked sample | $0 |
| Starter | $9 / 5 | $1.80 |
| Core | **$39 / 25** | **$1.56** |
| Agency | $69 / 50+, waitlist | ≤$1.38 |

Replace “MOST POPULAR” with **“SAVE 13% VS STARTER”**. Explicitly include studio branding in both paid tiers. Remove “upsell” from customer-facing copy.

**Why** — Core becomes mathematically defensible while preserving the higher transaction value. Confirm the additional generation cost before adopting this pricing.

### 4. Make the first DM demonstrate one useful finding

**Problem** — The scripts describe what PitchPack generates without demonstrating why this specific proposal deserves attention. The encoded share links also create unnecessary first-contact friction (`page.js:34–36`).

**Exact change** — Target designers who recently posted client redesigns **and** demonstrated active prospecting or availability. Send a cropped proposal screenshot with this message:

> Hey [name], saw your [project]. I put together a redesign pitch for [prospect] under [studio]. One thing I spotted was [verified issue], so I mocked up [specific change]. Attached the preview. Want the full one-page proposal? Free, no login.

Send the full link after interest.

**Why** — The recipient can assess the quality without opening an unfamiliar, unusually long URL. A verified observation also makes personalization credible.

### 5. Separate interest testing from the sales kill criteria

**Problem** — The pack schedules 30 DMs/day and evaluates zero sales after 75–150 DMs, even though checkout availability directly affects that outcome (`OUTREACH-PACK.md:10`). The follow-up also treats a sample open as buying intent.

**Exact change** — Run a proposed 15-person pilot after fixing the samples.

- Track replies, requests for another proposal, reservations and completed payments separately.
- Require at least three genuine interested replies before expanding the pilot.
- Follow up once after 48 hours with a second verified finding.
- Start the existing 75–150 DM sales evaluation only when checkout works.
- Remove “one client reply pays for it” and “manual version costs you an hour” everywhere.

**Why** — This distinguishes weak demand from payment failure. Hackmas rewards verified profit after expenses, refunds and fees (`TRUSTMRR-HACKMAS-PACK.md:13–17`). Neither replies nor reservations qualify.

## 3. Weakest DM script — After sample opened / positive reply

`OUTREACH-PACK.md:31–32` is the weakest because it assumes interest, leads with the economically inferior pack, makes an unsupported ROI claim and directs a warm prospect into broken checkout.

**Replacement — using current prices, while Dodo is pending**

> Glad you liked the [prospect] sample, [name]. If you're pitching more clients this month, Starter gives you 5 watermark-free proposals for $9, or Core gives you 20 for $39. Both are one-time purchases.
>
> Payments are still being activated. I can reserve a pack for you free and send the payment link once checkout opens.
>
> Want me to reserve Starter, or would you prefer Core?

Use only after an actual positive reply. A sample open alone does not justify this message.

## 4. Verdict

**SEND SMALL TEST — 15 handpicked designers after correcting the samples, then hold scale until Dodo is live. The current output risks burning leads, and reservations cannot win Hackmas.**
