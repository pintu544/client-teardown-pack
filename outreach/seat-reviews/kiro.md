# Kiro seat review — PitchPack outreach

- Date: 27 Dec 2026
- Seat: Kiro CLI 3.14.0, `--v3 chat --no-interactive --model claude-opus-5.5 --trust-tools= --workspace-trust untrusted` (effort flag warned: engine did not load model list in time; model pinned via flag, not independently verified in output)
- Credits: 1.64 · Time: 1m 36s
- Inputs: outreach/OUTREACH-PACK.md + pricing tiers in app/page.js
- Review only — no edits, nothing sent.

# PitchPack outreach pack review

## 1. SCORE: 63/110

| Area | Score | Reason |
|---|---|---|
| Targeting | 11/15 | The segments and skip list are clear. Nothing says how to check that a lead has a current redesign client to chase. A follower count is a weak signal of that. |
| Hook / free sample | 10/15 | Making a sample before pitching is the strongest part of the pack. It contradicts itself, though: the sample is watermarked, yet the follow-up says "send it as your own proposal". The follow-up also offers a second free sample while the objections say free is limited to 1. |
| DM copy per channel | 12/20 | The X script is tight. The LinkedIn script is too long for a connection note and quotes price in the first touch. The WhatsApp script opens on price. The post-reply closer sends people to a checkout that returns 503. |
| Pricing / anchoring | 7/15 | The per-unit prices are inverted: Starter is $1.80 each and Core is $1.95 each. The "Price high" reply then pushes Starter, which makes the inversion obvious. "Usually covers it many times" is an unsupported claim. |
| Objection handling | 6/10 | "AI slop" and "manual" are handled well. "Price high" makes an unsupported claim. "Send more free" conflicts with the follow-up. "Checkout not working" is reactive when it should be the default flow. |
| Follow-up / kill criteria | 6/10 | Two touches is a good limit. The kill thresholds are ranges ("75–150", "2–3", "5–9 Jan") that can be read either way. There is no leading metric such as reply rate or sample-open rate. The send window lands on New Year. |
| Checkout-pending risk | 6/15 | The header warns about checkout correctly, but the closer script ignores the warning. A working webhook delivery and pack activation have never been tested end to end. Only the bad-signature 401 is verified. |
| Deliverability / spam / compliance | 5/10 | The plan sends a link in the first cold DM at 30 per day, from what looks like a fresh outreach account. The LinkedIn script is longer than the connection-note limit. WhatsApp "groups where allowed" invites ban reports. A personal Gmail is used as the purchase address. |

## 2. TOP 5 FIXES (ranked by expected impact on replies and sales)

**1. The closer sends warm leads into a 503.**
- **Problem:** "Checkout: pitch.pintukr.in#pricing (Dodo, cards+UPI). Activation by email after payment." This goes to your warmest leads, and the link fails. The reserve option only appears if they complain.
- **Fix:** While Dodo is pending, make the reserve flow the default closer (full text in section 3). Delete the #pricing link from every script until a real test payment has activated a pack through the webhook.
- **Why it matters:** This is the one message that turns a reply into money. A broken link at that moment loses the sale and makes the product look broken.

**2. The free sample contradicts itself in three places.**
- **Problem:**
  - The follow-up says "you send it as your own proposal", but the free sample is watermarked.
  - The follow-up offers "want me to generate one for [second prospect]?" while the objection reply says "Free is 1 watermarked sample."
  - The X script says "Want one for a client you're chasing? Free". That would be a second free sample for someone who already got one.
- **Fix:**
  - Follow-up: "[Name], quick bump. Want me to run one for [second prospect/niche] so you can compare? The paid version drops the watermark and puts [studio] on it."
  - X ending: "Want me to run it on a client you're actually chasing?" Remove "Free, no login" from the closing question; the sample you already sent is the free one.
  - Before sending anything, check whether the 1-sample limit is per IP or per browser. If it is, you cannot generate 150 samples from your own machine, and that blocks the whole workflow.
- **Why it matters:** Designers will notice they can't send a watermarked page to a client. Inconsistent "free" offers read as bait.

**3. Starter is cheaper per proposal than Core.**
- **Problem:** "Starter $9/5 ($1.80 ea) · Core $39/20 ($1.95 ea, most popular)" and "Price high: Starter $9 for 5." Anyone who does the math sees that the bigger pack costs more per unit.
- **Fix:**
  - **In the copy now:** never quote per-unit prices. Sell Core on what Starter lacks: "Core is $39 for 20, and it includes the cold-email opener for each prospect and [studio] on every proposal. Starter is $9 for 5 if you just want to test."
  - **Product decision (yours, outside this pack):** reprice so that Core is cheaper per unit. Two options are Core at $34 ($1.70 each) or Starter at $12 ($2.40 each).
  - **Clarify what Starter includes:** the tiers list "studio name on every proposal" only under Core, but the "Send more free" reply promises your studio name on 5/20. If Starter doesn't put the studio name on proposals, that reply is wrong.
  - **Remove the "MOST POPULAR" label** until there are sales behind it. It is currently unbacked social proof.
- **Why it matters:** An inverted price ladder weakens trust in the whole pitch at the moment someone decides to buy.

**4. Platform and spam risk.**
- **Problem:** The plan is a link in the first cold DM, at "30 DMs/day", plus "WhatsApp (... groups where allowed)". The LinkedIn script is about 420 characters, but connection notes max out at 300. Free LinkedIn accounts also get only a small monthly allowance of personalized notes, and the exact number changes, so check your account.
- **Fix:**
  - Cold X and LinkedIn messages should be two steps: "Hey [name], saw [specific work]. I made a sample redesign proposal for [prospect] branded under [studio]. Want the link?" Send the link only after they reply. Known contacts can get the link directly.
  - Start at 10–15 per day for the first 2 days, then raise volume only if the account has no restrictions.
  - Drop WhatsApp groups entirely. Use 1:1 messages to people who already know you.
  - Cut the LinkedIn script below 300 characters (example: "Hi [name], liked [project]. I built a tool that turns a prospect's domain into a redesign proposal with their logo, colors and 3 fixes, white-labelled as [studio]. Made one for [prospect]. Want the link?").
  - If you have a mailbox on your own domain, use it for purchase emails instead of the Gmail address.
- **Why it matters:** One account restriction on X or LinkedIn ends the 150-DM test, so the kill criteria can never be judged.

**5. Claims you can't back up.**
- **Problem:** "One reply from 5 proposals usually covers it many times", "generated in seconds", "Takes 20 seconds", "most popular". You have no conversion data, and generation time isn't recorded anywhere in the pack.
- **Fix:**
  - Replace the first claim with: "If one prospect out of 5 says yes to a redesign, that covers it."
  - Time a generation yourself and state the measured number, or drop the timing claims.
  - Remove "most popular" (see fix 3).
  - Also clarify "their real brand" in the AI-slop reply to "the prospect's real logo, colors and site content".
- **Why it matters:** Your audience writes this kind of copy for a living. One inflated line makes "AI slop" true in their eyes.

**Also fix the kill criteria:** "Kill if 0 sales after 100 DMs sent by 8 Jan. Passive-only if fewer than 3 sales by 14 Jan. Leading check: below 10% reply rate after the first 50 DMs means rewrite the opener before sending more." Expect lower response from 30 Dec to 2 Jan because of the holidays, and say so when you read the numbers.

## 3. REWRITE THE WEAKEST DM

**The weakest DM is "After sample opened / positive reply."** It goes to the warmest leads, links to a checkout that returns 503, and offers the downsell before the person has asked about price. The LinkedIn script is weak too, but a weak opener only loses replies. A broken closer loses sales you have already earned.

**Replacement while Dodo is pending:**
> Glad it landed, [name]. Two options, no subscription:
> • Core: $39 for 20 white-label proposals, cold-email opener included, [studio] on every one
> • Starter: $9 for 5 if you want to test first
>
> Our payment provider (Dodo) is finishing activation on card/UPI checkout. If you want a pack, reply with which one and your email, or email pksharmagh4@gmail.com. I'll hold it at this price and send the payment link once checkout is live. Nothing is charged until then.

**1-line variant:**
> Core is $39 for 20 proposals with the opener included (Starter $9/5 to test). Checkout is finishing activation, so reply with your email and I'll hold your pack at this price.

**After Dodo approves and a test payment activates a pack:**
> Core is $39 for 20, Starter $9 for 5, no subscription. Checkout: pitch.pintukr.in#pricing (cards + UPI). Your pack activates by email once payment confirms.

## 4. GO / NO-GO

**GO at small volume, once two conditions are met.**

**Conditions for the small-volume start:**
- Fixes 1 and 2 are in the scripts: the reserve flow is the default closer, and the free-sample contradictions are gone.
- You have confirmed you can generate samples for many designers without hitting the 1-sample limit.

Under those conditions, send 10–15 DMs per day, using the two-step opener on cold X and LinkedIn, starting with people who already know you.

**Condition for full volume:** stay below 30 per day until Dodo approves and you have run one real payment that activates a pack through the webhook. Right now the only verified path is that a bad signature returns 401.

Don't send the current pack as written. Its closer sends every interested lead to a broken checkout.
