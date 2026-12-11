import { useState } from "react";
import "./dashboard.css";

const periods = {
  "7 days": {
    values: [27, 38, 34, 55, 48, 69, 61, 82, 72, 94, 87, 108],
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
  },
  "30 days": {
    values: [36, 31, 49, 43, 61, 54, 74, 67, 87, 78, 103, 116],
    labels: ["Nov 12", "Nov 17", "Nov 22", "Nov 27", "Dec 2", "Dec 7"],
  },
  "90 days": {
    values: [25, 39, 36, 53, 49, 67, 60, 78, 73, 91, 86, 112],
    labels: ["Sep", "Sep 15", "Oct", "Oct 15", "Nov", "Dec"],
  },
};

const transactions = [
  { id: "MS-2048", name: "Maple & Main", date: "Dec 11, 10:42 AM", amount: "$2,450.00", risk: "Low", status: "Approved" },
  { id: "MS-2047", name: "Northstar Goods", date: "Dec 11, 10:18 AM", amount: "$895.00", risk: "Review", status: "Review" },
  { id: "MS-2046", name: "Juniper Market", date: "Dec 11, 9:56 AM", amount: "$1,240.00", risk: "Low", status: "Approved" },
  { id: "MS-2045", name: "Aster & Co.", date: "Dec 11, 9:31 AM", amount: "$3,980.00", risk: "High", status: "Blocked" },
  { id: "MS-2044", name: "Sunday Supply", date: "Dec 11, 9:04 AM", amount: "$465.00", risk: "Low", status: "Approved" },
  { id: "MS-2043", name: "Pine & Parcel", date: "Dec 11, 8:42 AM", amount: "$1,105.00", risk: "Low", status: "Approved" },
  { id: "MS-2042", name: "Cedar House", date: "Dec 11, 8:16 AM", amount: "$2,760.00", risk: "Review", status: "Review" },
  { id: "MS-2041", name: "Fieldwork Studio", date: "Dec 11, 7:53 AM", amount: "$328.00", risk: "Low", status: "Approved" },
];

function Icon({ name }) {
  const paths = {
    overview: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>,
    transactions: <><path d="M5 3h14v18l-3.5-2-3.5 2-3.5-2L5 21V3Z" /><path d="M8 8h8M8 12h8M8 16h4" /></>,
    analysis: <><path d="M4 19V9M10 19V5M16 19v-7M22 19H2" /></>,
    shield: <><path d="M12 2.8 19 5.7v5.7c0 4.5-2.9 8-7 9.8-4.1-1.8-7-5.3-7-9.8V5.7l7-2.9Z" /><path d="m8.8 11.8 2.1 2.1 4.4-4.5" /></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></>,
  };

  return (
    <svg className="icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}

function MetricCard({ label, value, change, tone, icon, note }) {
  return (
    <article className="metric-card">
      <div className="metric-top">
        <span className={`metric-icon ${tone}`}><Icon name={icon} /></span>
        <span className={`metric-change ${tone}`}>{change}</span>
      </div>
      <p className="metric-label">{label}</p>
      <strong className="metric-value">{value}</strong>
      <p className="metric-note">{note}</p>
    </article>
  );
}

function ActivityChart({ period }) {
  const { values, labels } = periods[period];
  const points = values
    .map((value, index) => `${30 + index * (560 / (values.length - 1))},${186 - value * 1.28}`)
    .join(" ");

  return (
    <div className="chart-wrap">
      <div className="chart-y-labels" aria-hidden="true">
        <span>$12k</span><span>$9k</span><span>$6k</span><span>$3k</span>
      </div>
      <svg className="activity-chart" viewBox="0 0 620 220" role="img" aria-label={`Payment volume over the last ${period}`}>
        <defs>
          <linearGradient id="chart-fill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#8b6ce0" stopOpacity=".22" />
            <stop offset="100%" stopColor="#8b6ce0" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[32, 82, 132, 182].map((y) => <line key={y} x1="30" x2="590" y1={y} y2={y} className="chart-gridline" />)}
        <polygon points={`30,182 ${points} 590,182`} fill="url(#chart-fill)" />
        <polyline points={points} className="chart-line" />
        {values.map((value, index) => (
          <circle
            key={`${value}-${index}`}
            cx={30 + index * (560 / (values.length - 1))}
            cy={186 - value * 1.28}
            r="3.5"
            className="chart-point"
          />
        ))}
      </svg>
      <div className="chart-x-labels">
        {labels.map((label) => <span key={label}>{label}</span>)}
      </div>
    </div>
  );
}

function RiskSnapshot() {
  return (
    <section className="panel risk-panel" id="risk-analysis" aria-labelledby="risk-title">
      <div className="panel-heading">
        <div>
          <p className="section-kicker">Risk analysis</p>
          <h2 id="risk-title">Risk snapshot</h2>
        </div>
        <span className="risk-score">24 <small>/ 100</small></span>
      </div>
      <p className="risk-summary">Your overall risk level is <strong>low</strong>.</p>
      <div className="risk-meter"><span /></div>
      <div className="risk-scale"><span>Low risk</span><span>High risk</span></div>
      <div className="risk-breakdown">
        <div className="risk-row">
          <span><i className="risk-dot low" />Low risk</span><strong>92.4%</strong>
          <div className="risk-bar"><span className="low-bar" /></div>
        </div>
        <div className="risk-row">
          <span><i className="risk-dot review" />Needs review</span><strong>5.1%</strong>
          <div className="risk-bar"><span className="review-bar" /></div>
        </div>
        <div className="risk-row">
          <span><i className="risk-dot high" />High risk</span><strong>2.5%</strong>
          <div className="risk-bar"><span className="high-bar" /></div>
        </div>
      </div>
      <div className="risk-insight">
        <span className="insight-mark"><Icon name="shield" /></span>
        <p><strong>Protection is on track</strong><br />No unusual risk spikes detected this period.</p>
      </div>
    </section>
  );
}

function TransactionsTable({ compact = false, onViewAll }) {
  const [showAll, setShowAll] = useState(false);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All statuses");
  const filteredTransactions = transactions.filter((transaction) => {
    const matchesQuery = `${transaction.name} ${transaction.id}`
      .toLowerCase()
      .includes(query.trim().toLowerCase());
    const matchesStatus = statusFilter === "All statuses" || transaction.status === statusFilter;
    return matchesQuery && matchesStatus;
  });
  const visibleTransactions = compact
    ? filteredTransactions.slice(0, 3)
    : showAll
      ? filteredTransactions
      : filteredTransactions.slice(0, 5);

  return (
    <section className="panel transactions-panel" id="transactions" aria-labelledby="transactions-title">
      <div className="panel-heading transactions-heading">
        <div>
          <p className="section-kicker">{compact ? "Latest activity" : "Payment activity"}</p>
          <h2 id="transactions-title">{compact ? "Recent transactions" : "All transactions"}</h2>
        </div>
        <div className="transaction-tools">
          {!compact && (
            <>
              <label className="transaction-search">
                <span className="sr-only">Search transactions</span>
                <input
                  type="search"
                  placeholder="Search name or ID"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                />
              </label>
              <label className="transaction-filter">
                <span className="sr-only">Filter by status</span>
                <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
                  <option>All statuses</option>
                  <option>Approved</option>
                  <option>Review</option>
                  <option>Blocked</option>
                </select>
              </label>
            </>
          )}
          <button
            className="view-all-button"
            type="button"
            aria-expanded={compact ? undefined : showAll}
            onClick={compact ? onViewAll : () => setShowAll((expanded) => !expanded)}
          >
            {compact ? "View all" : showAll ? "Show fewer" : "Show all"}
          </button>
        </div>
      </div>
      <div className="table-scroll">
        <table>
          <thead>
            <tr><th>Transaction</th><th>Date</th><th>Amount</th><th>Risk</th><th>Status</th></tr>
          </thead>
          <tbody>
            {visibleTransactions.map((transaction) => (
              <tr key={transaction.id}>
                <td>
                  <strong>{transaction.name}</strong>
                  <span className="transaction-id">{transaction.id}</span>
                </td>
                <td className="date-cell">{transaction.date}</td>
                <td className="amount-cell">{transaction.amount}</td>
                <td><span className={`badge risk-${transaction.risk.toLowerCase()}`}>{transaction.risk}</span></td>
                <td><span className={`status status-${transaction.status.toLowerCase()}`}><i />{transaction.status}</span></td>
              </tr>
            ))}
            {visibleTransactions.length === 0 && (
              <tr><td className="empty-row" colSpan="5">No transactions match your search.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function TransactionsOverview() {
  return (
    <section className="transaction-summary-grid" aria-label="Transaction summary">
      <article className="transaction-summary-card">
        <span>Total processed</span><strong>18,492</strong><small>All transactions</small>
      </article>
      <article className="transaction-summary-card">
        <span>Approved</span><strong>17,080</strong><small>92.4% approval rate</small>
      </article>
      <article className="transaction-summary-card">
        <span>Under review</span><strong>944</strong><small>5.1% of transactions</small>
      </article>
      <article className="transaction-summary-card">
        <span>Blocked</span><strong>468</strong><small>2.5% of transactions</small>
      </article>
    </section>
  );
}

function RiskSignals() {
  const signals = [
    { name: "Unusual purchase velocity", detail: "48 transactions flagged", score: "68%", trend: "Down 8%", tone: "purple" },
    { name: "Device mismatch", detail: "32 transactions flagged", score: "44%", trend: "Up 4%", tone: "amber" },
    { name: "High-risk location", detail: "19 transactions flagged", score: "26%", trend: "Down 12%", tone: "green" },
  ];

  return (
    <section className="panel signals-panel" aria-labelledby="signals-title">
      <div className="panel-heading">
        <div>
          <p className="section-kicker">Risk indicators</p>
          <h2 id="signals-title">Top detection signals</h2>
        </div>
        <span className="demo-badge"><i />Sample</span>
      </div>
      <div className="signals-list">
        {signals.map((signal) => (
          <article className="signal-row" key={signal.name}>
            <div className={`signal-icon ${signal.tone}`}><Icon name="analysis" /></div>
            <div className="signal-copy">
              <strong>{signal.name}</strong>
              <span>{signal.detail}</span>
              <div className="signal-meter"><span className={signal.tone} style={{ width: signal.score }} /></div>
            </div>
            <span className={`signal-trend ${signal.trend.startsWith("Down") ? "improving" : "rising"}`}>
              {signal.trend}
            </span>
          </article>
        ))}
      </div>
    </section>
  );
}

function TransactionsPage() {
  return (
    <>
      <TransactionsOverview />
      <TransactionsTable />
    </>
  );
}

function RiskAnalysisPage() {
  return (
    <>
      <section className="metrics-grid risk-metrics" aria-label="Risk metrics">
        <MetricCard label="Fraud prevented" value="$8,740" change="+18.4%" tone="green" icon="shield" note="across 126 attempts" />
        <MetricCard label="Chargeback rate" value="0.42%" change="-0.08%" tone="amber" icon="analysis" note="vs. previous period" />
        <MetricCard label="Manual review" value="5.1%" change="-1.2%" tone="purple" icon="transactions" note="of all transactions" />
        <MetricCard label="Risk score" value="24 / 100" change="Low" tone="blue" icon="overview" note="overall account risk" />
      </section>
      <div className="risk-detail-grid">
        <RiskSnapshot />
        <RiskSignals />
      </div>
    </>
  );
}

export default function Dashboard({ userEmail, onSignOut }) {
  const [period, setPeriod] = useState("30 days");
  const [activeSection, setActiveSection] = useState("overview");
  const displayName = userEmail
    ? userEmail
        .split("@")[0]
        .split("+")[0]
        .split(/[._-]+/)
        .filter(Boolean)
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(" ")
    : "";
  const initials = displayName
    ? displayName.split(/\s+/).map((part) => part.charAt(0)).slice(0, 2).join("").toUpperCase()
    : "MS";
  const todayLabel = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(new Date()).toUpperCase();
  const navItems = [
    { id: "overview", label: "Overview", icon: "overview" },
    { id: "transactions", label: "Transactions", icon: "transactions" },
    { id: "risk-analysis", label: "Risk analysis", icon: "analysis" },
  ];
  const activeItem = navItems.find((item) => item.id === activeSection) ?? navItems[0];
  const pageSubtitle = {
    overview: "Here is what is happening with your payments and risk today.",
    transactions: "Search and review recent payments, approvals, and blocked attempts.",
    "risk-analysis": "Review fraud patterns, risk signals, and account protection.",
  }[activeSection];

  return (
    <div className="dashboard-shell">
      <aside className="sidebar">
        <a
          className="dashboard-brand"
          href="#overview"
          onClick={(event) => {
            event.preventDefault();
            setActiveSection("overview");
          }}
        >
          <span className="dashboard-brand-mark"><Icon name="shield" /></span>
          <span>Merchant<span className="brand-light">Shield</span></span>
        </a>
        <p className="sidebar-label">WORKSPACE</p>
        <nav className="sidebar-nav" aria-label="Main navigation">
          {navItems.map((item) => (
            <button
              key={item.id}
              className={`nav-link ${activeSection === item.id ? "active" : ""}`}
              type="button"
              aria-current={activeSection === item.id ? "page" : undefined}
              onClick={() => setActiveSection(item.id)}
            >
              <Icon name={item.icon} />
              {item.label}
              {item.id === "risk-analysis" && <span className="nav-count">3</span>}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="workspace-card">
            <span className="workspace-avatar">{initials}</span>
            <span><strong>{displayName || "Your business"}</strong><small>Merchant account</small></span>
            <span className="workspace-menu" aria-hidden="true">...</span>
          </div>
          <button className="signout-button" type="button" onClick={onSignOut}>Sign out</button>
        </div>
      </aside>

      <main className="dashboard-main" id="overview">
        <header className="topbar">
          <div className="breadcrumb"><span>Workspace</span><b>/</b><strong>{activeItem.label}</strong></div>
          <div className="topbar-actions">
            <span className="demo-badge"><i />Demo data</span>
            <button className="notification-button" type="button" aria-label="Notifications">
              <Icon name="bell" /><span />
            </button>
            <div className="user-avatar" aria-label={displayName ? `${displayName} account` : "Account"}>
              {initials}
            </div>
          </div>
        </header>

        <div className="dashboard-content">
          <section className="welcome-row">
            <div>
              <p className="section-kicker">{activeSection === "overview" ? todayLabel : activeItem.label}</p>
              <h1>
                {activeSection === "overview"
                  ? displayName ? `Good morning, ${displayName}` : "Welcome to your dashboard"
                  : activeItem.label}
              </h1>
              <p className="dashboard-subtitle">{pageSubtitle}</p>
            </div>
            {activeSection === "overview" && (
              <label className="period-select">
                <span className="sr-only">Chart time period</span>
                <select value={period} onChange={(event) => setPeriod(event.target.value)}>
                  {Object.keys(periods).map((range) => <option key={range}>{range}</option>)}
                </select>
              </label>
            )}
          </section>

          {activeSection === "overview" && (
            <>
              <section className="metrics-grid" aria-label="Key metrics">
                <MetricCard label="Payment volume" value="$284,392" change="+12.8%" tone="purple" icon="overview" note="vs. previous period" />
                <MetricCard label="Transactions" value="18,492" change="+8.2%" tone="blue" icon="transactions" note="vs. previous period" />
                <MetricCard label="Fraud prevented" value="$8,740" change="+18.4%" tone="green" icon="shield" note="across 126 attempts" />
                <MetricCard label="Chargeback rate" value="0.42%" change="-0.08%" tone="amber" icon="analysis" note="vs. previous period" />
              </section>
              <div className="analysis-grid">
                <section className="panel activity-panel" aria-labelledby="activity-title">
                  <div className="panel-heading">
                    <div>
                      <p className="section-kicker">PAYMENTS</p>
                      <h2 id="activity-title">Payment activity</h2>
                    </div>
                    <span className="chart-legend"><i />Volume</span>
                  </div>
                  <div className="chart-summary"><strong>$284,392</strong><span className="positive-change">+12.8%</span><small>total volume</small></div>
                  <ActivityChart period={period} />
                </section>
                <RiskSnapshot />
              </div>
              <TransactionsTable compact onViewAll={() => setActiveSection("transactions")} />
            </>
          )}
          {activeSection === "transactions" && <TransactionsPage />}
          {activeSection === "risk-analysis" && <RiskAnalysisPage />}
          <p className="sample-note">Illustrative sample data for dashboard preview. Connect your account to see live analysis.</p>
        </div>
      </main>
    </div>
  );
}
