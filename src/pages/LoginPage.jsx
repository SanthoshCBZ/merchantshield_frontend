import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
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

  if (token) return <Navigate to="/" replace />;

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    try {
      const result = await login({ email, password }).unwrap();
      dispatch(signedIn(result));
      navigate("/");
    } catch {
      setError("Sign-in failed. Start the Python API, then use the analyst credentials below.");
    }
  }

  return (
    <main className="login-shell">
      <section className="login-copy">
        <div>
          <Brand subtitle="AI field accuracy" light />
          <h1>See where the first API still needs a human.</h1>
          <p>
            Rank designed-field accuracy for the last 15 days by category, field, issue, case, insight and daily
            trend, including how many fields were edited and how many needed no edit.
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
            <dt>Score</dt>
            <dd>On demand</dd>
          </div>
        </dl>
      </section>
      <form className="login-panel" onSubmit={handleSubmit}>
        <div>
          <p className="kicker">Analyst access</p>
          <h2>Enter the workspace</h2>
          <p className="sub">Sign in to review field accuracy, edits and cases.</p>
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
      </form>
    </main>
  );
}
