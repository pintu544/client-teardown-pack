"use client";
export default function ProposalError({ reset }) {
  return (
    <main className="shell">
      <section className="empty">
        <h2>This proposal could not be displayed</h2>
        <p>The link may be incomplete. Try again, or create a fresh proposal on the home page.</p>
        <p>
          <button className="btn" onClick={() => reset()}>Try again</button>{" "}
          <a className="btn btn-ghost" href="/">Create a free sample</a>
        </p>
      </section>
    </main>
  );
}
