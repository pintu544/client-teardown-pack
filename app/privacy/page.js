export const metadata = { title: "Privacy — PitchPack", description: "What PitchPack collects and how it is used.", alternates: { canonical: "/privacy" } };

export default function Privacy() {
  return (
    <main className="shell" style={{ maxWidth: 780, paddingTop: 64, paddingBottom: 80 }}>
      <p><a href="/">← PitchPack</a></p>
      <h1>Privacy</h1>
      <p>PitchPack generates a branded website-redesign proposal from a prospect domain you enter. This page explains, in plain terms, what information is involved.</p>
      <h2>What you give us</h2>
      <p>The prospect domain and, optionally, your studio name and contact email/booking link, which are used to build the proposal. Your studio name and contact are embedded in the shareable proposal link itself (in the URL hash, not stored on our server) — anyone you send that link to can see them, so share it only with the intended prospect. If you buy a pack or email us, we also have the email address you use, which we use to activate your pack, deliver your download link / access instructions, and answer support questions.</p>
      <h2>Payments</h2>
      <p>Payments are processed by Dodo Payments at their checkout. PitchPack does not ask for or store your card details on this site.</p>
      <h2>Third-party data</h2>
      <p>Brand and website data for a prospect domain comes from Context.dev, screenshots/audits may use Firecrawl, prospect research data comes from Mindcase, and homepage-text extraction may use Exa, Tavily or TinyFish. Only the prospect domain is sent to those services so the proposal can be generated; your studio name and contact are not sent to them.</p>
      <h2>How information is used</h2>
      <p>To generate proposals, activate and deliver paid packs, and provide support. We do not sell your personal information.</p>
      <h2>Contact</h2>
      <p>Privacy questions or requests: <a href="mailto:pksharmagh4@gmail.com">pksharmagh4@gmail.com</a>. See also our <a href="/terms">Terms</a> and <a href="/refund-policy">Refund policy</a> pages.</p>
    </main>
  );
}
