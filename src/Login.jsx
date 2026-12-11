import { useState } from "react";

function ShieldMark() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 2.8 19 5.7v5.7c0 4.5-2.9 8-7 9.8-4.1-1.8-7-5.3-7-9.8V5.7l7-2.9Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path
        d="m8.8 11.8 2.1 2.1 4.4-4.5"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function Login({ onOpenDashboard, onSignIn }) {
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [message, setMessage] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    const email = new FormData(event.currentTarget).get("email");
    if (typeof email === "string" && email.trim()) {
      onSignIn(email.trim());
    }
  }

  function showUnavailableMessage(event, text) {
    event.preventDefault();
    setMessage(text);
  }

  return (
    <main className="page">
      <div className="layout">
        <section className="welcome" aria-label="Welcome">
          <a
            className="brand"
            href="#"
            aria-label="Merchant Shield home"
            onClick={(event) => event.preventDefault()}
          >
            <span className="brand-mark">
              <ShieldMark />
            </span>
            Merchant Shield
          </a>

          <div className="welcome-copy">
            <p className="eyebrow">Your business, protected</p>
            <h1>Welcome back.</h1>
            <p>
              Sign in to manage your account and keep your business moving with
              confidence.
            </p>
          </div>

          <div className="welcome-footer">Secure access for your business</div>
        </section>

        <section className="form-panel" aria-labelledby="form-title">
          <div className="form-content">
            <h2 id="form-title">Sign in</h2>
            <p className="intro">Enter your details to access your account.</p>

            <form onSubmit={handleSubmit}>
              <div className="field">
                <label htmlFor="email">Email address</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="you@company.com"
                  autoComplete="username"
                  required
                />
              </div>

              <div className="field">
                <label htmlFor="password">Password</label>
                <div className="input-wrap">
                  <input
                    className="password-input"
                    id="password"
                    name="password"
                    type={passwordVisible ? "text" : "password"}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    required
                  />
                  <button
                    className="text-button"
                    type="button"
                    aria-controls="password"
                    aria-pressed={passwordVisible}
                    onClick={() => setPasswordVisible((visible) => !visible)}
                  >
                    {passwordVisible ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              <div className="form-options">
                <label className="remember">
                  <input type="checkbox" name="remember" />
                  <span>Remember me</span>
                </label>
                <a
                  className="text-link"
                  href="#forgot-password"
                  onClick={(event) =>
                    showUnavailableMessage(
                      event,
                      "Password recovery is not configured yet.",
                    )
                  }
                >
                  Forgot password?
                </a>
              </div>

              <button className="submit-button" type="submit">
                Continue to dashboard
              </button>
              <p className="form-message" role="status" aria-live="polite">
                {message}
              </p>
            </form>

            <p className="signup">
              New to Merchant Shield?{" "}
              <a
                className="text-link"
                href="#contact"
                onClick={(event) =>
                  showUnavailableMessage(
                    event,
                    "Contact options are not configured yet.",
                  )
                }
              >
                Contact us
              </a>
            </p>
            <p className="signup dashboard-preview">
              Just looking around?{" "}
              <a
                className="text-link"
                href="#dashboard"
                onClick={(event) => {
                  event.preventDefault();
                  onOpenDashboard();
                }}
              >
                Preview the dashboard
              </a>
            </p>
            <p className="login-demo-note">
              Demo only: authentication is not connected. Any valid email opens the sample dashboard.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
