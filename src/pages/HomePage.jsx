import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import Brand from "../components/Brand";

const FLOW = [
  { id: "scrape", label: "Scrape website" },
  { id: "review", label: "Person reviews" },
  { id: "share", label: "Share with client" },
  { id: "compare", label: "Compare fields" },
  { id: "ai", label: "AI analysis" },
  { id: "approve", label: "User approval" },
  { id: "github", label: "Code + GitHub" },
  { id: "deploy", label: "Production deploy" },
];

const STEPS = [
  {
    id: "scrape",
    kicker: "01 · Scraper",
    title: "Scrape the merchant website",
    body: "The agentic scraper reads the live site and writes the first report from the captured fields.",
    image: "/illustrations/home-scrape.svg",
    alt: "Illustration of the Acuris crew collecting details from a merchant website",
  },
  {
    id: "review",
    kicker: "02 · Review",
    title: "A person reviews the report",
    body: "The reviewer checks the scraped report, corrects the fields, and saves the final version.",
    image: "/illustrations/home-ops.svg",
    alt: "Illustration of a person reviewing the scraped merchant report",
  },
  {
    id: "share",
    kicker: "03 · Client",
    title: "Share the report with the client",
    body: "After review, the finished report is shared with the client as the delivered case.",
    image: "/illustrations/home-share.svg",
    alt: "Illustration of a reviewed report being shared with the client",
  },
  {
    id: "compare",
    kicker: "04 · Compare",
    title: "Find changed and unchanged fields",
    body: "Scraped values are compared with the final report on demand. Each field is marked changed or unchanged. No cron runs this job.",
    image: "/illustrations/home-midnight.svg",
    alt: "Illustration of an end-of-day comparison between scraped and final fields",
  },
  {
    id: "ai",
    kicker: "05 · AI",
    title: "AI writes the analysis and suggestions",
    body: "AI reads the comparison, explains what drifted, and suggests scraper or code changes.",
    image: "/illustrations/home-insights.svg",
    alt: "Illustration of AI analysis cards and suggested field fixes",
  },
  {
    id: "approve",
    kicker: "06 · Approval",
    title: "Suggestions go to the user for approval",
    body: "AI suggestions wait for a person. Nothing is built, pushed, or deployed without that decision.",
    image: "/illustrations/home-approval.svg",
    alt: "Illustration of a person approving AI suggestions before any change is made",
  },
  {
    id: "github",
    kicker: "07 · GitHub",
    title: "Approved changes are coded and pushed",
    body: "After approval, the crew makes the code changes automatically and pushes them to GitHub.",
    image: "/illustrations/home-github.svg",
    alt: "Illustration of automatic code changes being pushed to GitHub",
  },
  {
    id: "deploy",
    kicker: "08 · Production",
    title: "Approval, then deploy to production",
    body: "A GitHub change still needs approval before production. Deploy happens only after that gate.",
    image: "/illustrations/home-deploy.svg",
    alt: "Illustration of an approved release moving into production",
  },
];

export default function HomePage() {
  const token = useSelector((state) => state.auth.token);
  const workspaceTo = token ? "/overview" : "/login";
  const workspaceLabel = token ? "Open workspace" : "Sign in";

  return (
    <div className="home">
      <header className="home-nav">
        <Link to="/" className="home-brand" aria-label="Acuris AI home">
          <Brand subtitle="Agentic AI crew" light />
        </Link>
        <nav className="home-nav-links" aria-label="Home">
          <a href="#flow">Agentic flow</a>
          <a href="#loop">Eight steps</a>
          <a href="#compare">Compare</a>
          <a href="#gate">Approval</a>
        </nav>
        <Link className="primary home-nav-cta" to={workspaceTo}>
          {workspaceLabel}
        </Link>
      </header>

      <section className="home-hero">
        <div className="home-hero-copy">
          <p className="kicker">Agentic AI</p>
          <h1>Scrape, review, share, compare, then ship only after approval.</h1>
          <p>
            The scraper reads the merchant website. A person reviews the report and shares it with the
            client. End of day compares scraped fields with the final. AI suggests the fix. The user
            approves. Code is written, pushed to GitHub, approved again, then deployed to production.
          </p>
          <div className="home-hero-actions">
            <Link className="primary" to={workspaceTo}>
              {token ? "Open the workspace" : "Enter the workspace"}
            </Link>
            <a className="ghost home-ghost" href="#flow">
              See the agentic flow
            </a>
          </div>
          <dl className="home-hero-stats">
            <div>
              <dt>Start</dt>
              <dd>Website scrape</dd>
            </div>
            <div>
              <dt>Truth</dt>
              <dd>Scraped vs final</dd>
            </div>
            <div>
              <dt>Ship</dt>
              <dd>Approval gates</dd>
            </div>
          </dl>
        </div>
        <figure className="home-hero-art">
          <img
            src="/illustrations/home-hero.svg"
            alt="Illustration of an analyst and the Acuris crew reviewing a merchant storefront"
          />
        </figure>
      </section>

      <section className="home-flow" id="flow">
        <div className="home-section-head">
          <p className="eyebrow">Agentic AI process</p>
          <h2>One closed loop from website to production</h2>
          <p>
            Each step hands work to the next agent. People stay in the loop at review, suggestion
            approval, and production approval.
          </p>
        </div>
        <ol className="home-rail">
          {FLOW.map((step, index) => (
            <li key={step.id}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <strong>{step.label}</strong>
            </li>
          ))}
        </ol>
      </section>

      <section className="home-loop" id="loop">
        <div className="home-section-head">
          <p className="eyebrow">How Agentic AI works</p>
          <h2>Eight steps, one merchant case</h2>
          <p>Each illustration is a beat in the live process, from the first scrape to production.</p>
        </div>
        <div className="home-step-grid">
          {STEPS.map((step) => (
            <article key={step.id} className="home-step">
              <img src={step.image} alt={step.alt} />
              <p className="eyebrow">{step.kicker}</p>
              <h3>{step.title}</h3>
              <p>{step.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="home-split" id="compare">
        <article className="home-split-copy">
          <p className="eyebrow">End of day</p>
          <h2>Compare scraped fields with the final report</h2>
          <p>
            After the client has the reviewed report, Acuris compares every scraped field with the
            final. Unchanged fields held. Changed fields become the work for AI analysis.
          </p>
          <ul>
            <li>Changed fields: scraped value drifted from the final</li>
            <li>Unchanged fields: scraped value survived review</li>
            <li>AI then writes the analysis and the suggested fix</li>
          </ul>
          <Link className="primary" to={workspaceTo}>
            {token ? "Open analysis" : "Sign in to inspect scores"}
          </Link>
        </article>
        <figure className="home-split-art">
          <img
            src="/illustrations/home-insights.svg"
            alt="Illustration of changed and unchanged field analysis after the scrape-versus-final comparison"
          />
        </figure>
      </section>

      <section className="home-gate" id="gate">
        <figure className="home-gate-art">
          <img
            src="/illustrations/home-shield.svg"
            alt="Illustration of approval gates before GitHub push and production deploy"
          />
        </figure>
        <div className="home-gate-copy">
          <p className="kicker">Human approval</p>
          <h2>AI can suggest and code. A person still decides.</h2>
          <p>
            Suggestions wait for user approval. Approved work is coded automatically and pushed to
            GitHub. Production deploy waits for one more approval.
          </p>
          <div className="home-gate-cards">
            <div>
              <strong>Suggestion approval</strong>
              <span>Required before automatic code changes</span>
            </div>
            <div>
              <strong>Production approval</strong>
              <span>Required after GitHub, before deploy</span>
            </div>
          </div>
        </div>
      </section>

      <section className="home-cta">
        <div>
          <p className="eyebrow">Ready for the walkthrough</p>
          <h2>Open Acuris and follow one merchant from scrape to production.</h2>
          <p>Sign in, run the crew, review the report, compare the fields, then approve the AI change.</p>
        </div>
        <Link className="primary" to={workspaceTo}>
          {workspaceLabel}
        </Link>
      </section>

      <footer className="home-foot">
        <Brand subtitle="Agentic AI" />
        <p>Scrape, review, share, compare, approve, push, and deploy. Production waits for a person.</p>
      </footer>
    </div>
  );
}
