import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useLoginMutation } from "../api";
import { signedIn } from "../authSlice";
import Brand from "../components/Brand";

const ART = [38, 52, 44, 66, 58, 72, 49, 80, 63, 74, 56, 86, 70, 78, 90];

export default function LoginPage() {
  const token = useSelector((state) => state.auth.token);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [login, { isLoading }] = useLoginMutation();
  const [email, setEmail] = useState("lijo.john@chargebackzero.com");
  const [password, setPassword] = useState("Accuracy@2026");
  const [error, setError] = useState("");

  if (token) return <Navigate to="/overview" replace />;

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    try {
      const result = await login({ email, password }).unwrap();
      dispatch(signedIn(result));
      navigate("/overview");
    } catch {
      setError("Sign-in failed. Start the Python API, then use the analyst credentials below.");
    }
  }

  return (
    <main className="login-shell">
      <section className="login-copy">
        <div>
          <Link to="/" className="login-brand">
            <Brand subtitle="Agentic WRM crew" light />
          </Link>
          <h1>Scrape, review, share, compare, then ship only after approval.</h1>
          <p>
            Agentic AI scrapes the merchant website. A person reviews the report and shares it with the client.
            End of day compares scraped fields with the final. AI suggests the change, the user approves, code
            is pushed to GitHub, and production waits for one more approval.
          </p>
        </div>
        <div className="login-art" aria-hidden="true">
          {ART.map((height, index) => (
            <span key={index} style={{ "--h": `${height}%` }} />
          ))}
        </div>
        <dl className="login-stats">
          <div>
            <dt>Scope</dt>
            <dd>Last 15 days</dd>
          </div>
          <div>
            <dt>Fields</dt>
            <dd>Designed only</dd>
          </div>
          <div>
            <dt>Gate</dt>
            <dd>Human approval</dd>
          </div>
        </dl>
      </section>
      <form className="login-panel" onSubmit={handleSubmit}>
        <div>
          <p className="kicker">Analyst access</p>
          <h2>Enter the workspace</h2>
          <p className="sub">Sign in to run the agentic crew, review reports and approve AI changes.</p>
        </div>
        <label>
          Work email
          <input value={email} onChange={(event) => setEmail(event.target.value)} type="email" required />
        </label>
        <label>
          Password
          <input value={password} onChange={(event) => setPassword(event.target.value)} type="password" required />
        </label>
        {error ? <p className="form-error">{error}</p> : null}
        <button type="submit" disabled={isLoading}>
          {isLoading ? "Checking access…" : "Sign in"}
        </button>
        <p className="hint">lijo.john@chargebackzero.com · Accuracy@2026</p>
        <Link className="login-home" to="/">Back to home</Link>
      </form>
    </main>
  );
}
