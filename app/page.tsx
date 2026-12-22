const features = [
  { number: "01", title: "Self-custody by design", detail: "Your wallet keys are intended to stay under your control. GOLDIE will never ask you to share your recovery phrase." },
  { number: "02", title: "USDT on TRON", detail: "A focused first release for USDT on the TRON network, with network and fee details made clear." },
  { number: "03", title: "Clarity before action", detail: "Review the destination, amount and network before any transaction is signed." }
];

export default function Home() {
  return (
    <main className="shell">
      <nav className="nav">
        <a className="brand" href="#" aria-label="GOLDIE WALLET home">
          <img className="brand-logo" src="/goldie-mark.svg" alt="" />
          <span>GOLDIE <i>WALLET</i></span>
        </a>
        <span className="nav-note">SELF-CUSTODY · USDT</span>
      </nav>

      <section className="hero">
        <div className="eyebrow"><span className="status-dot" /> THE NEXT CHAPTER OF YOUR MONEY</div>
        <h1>Your crypto.<br /><em>Your control.</em></h1>
        <p className="intro">A considered, self-custody wallet experience for managing USDT. Built around clarity, security and control.</p>
        <div className="hero-actions">
          <a className="button button-primary" href="/wallet">Create a wallet <span>↗</span></a>
          <span className="build-label">TESTNET FOUNDATION · V0.1</span>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="orbit orbit-one" /><div className="orbit orbit-two" />
          <img className="hero-logo-art" src="/goldie-full.svg" alt="GOLDIE" />
          <div className="art-caption">DIGITAL ASSETS<br /><b>WITHOUT COMPROMISE</b></div>
        </div>
      </section>

      <section className="principles" id="architecture">
        <div className="section-heading"><span>01 / OUR PRINCIPLES</span><h2>Designed around<br /><em>what matters.</em></h2></div>
        <div className="feature-list">
          {features.map((feature) => (
            <article className="feature" key={feature.number}>
              <span className="feature-number">{feature.number}</span>
              <div><h3>{feature.title}</h3><p>{feature.detail}</p></div>
              <span className="feature-arrow">↗</span>
            </article>
          ))}
        </div>
      </section>

      <footer className="footer">
        <a className="brand" href="#"><span className="brand-lockup"><img className="brand-symbol" src="/goldie-symbol.svg" alt="" /><span className="brand-name"><img className="brand-wordmark" src="/goldie-wordmark.svg" alt="GOLDIE" /><i>WALLET</i></span></span></a>
        <span>BUILT FOR A WORLD BEYOND LIMITS.</span>
        <span className="disclaimer">Experimental testnet prototype · Do not use real funds.</span>
      </footer>
    </main>
  );
}
