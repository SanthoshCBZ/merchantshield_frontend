import { Link, NavLink, Outlet, useNavigate, useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { signedOut } from "../authSlice";
import Brand from "./Brand";
import ClientFilter from "./ClientFilter";
import WindowNote from "./WindowNote";
import { withClient } from "../lib";

function Icon({ name }) {
  const common = {
    width: 18,
    height: 18,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
  };
  if (name === "overview") {
    return (
      <svg {...common}>
        <rect x="3" y="3" width="8" height="8" rx="1.5" />
        <rect x="13" y="3" width="8" height="5" rx="1.5" />
        <rect x="13" y="10" width="8" height="11" rx="1.5" />
        <rect x="3" y="13" width="8" height="8" rx="1.5" />
      </svg>
    );
  }
  if (name === "categories") {
    return (
      <svg {...common}>
        <path d="M4 7h16M4 12h16M4 17h10" />
      </svg>
    );
  }
  if (name === "fields") {
    return (
      <svg {...common}>
        <rect x="4" y="4" width="16" height="16" rx="2" />
        <path d="M8 9h8M8 12h8M8 15h5" />
      </svg>
    );
  }
  if (name === "issues") {
    return (
      <svg {...common}>
        <path d="M12 4 3.8 19h16.4L12 4Z" />
        <path d="M12 10v4" />
        <circle cx="12" cy="16.5" r="0.7" fill="currentColor" />
      </svg>
    );
  }
  if (name === "cases") {
    return (
      <svg {...common}>
        <rect x="4" y="5" width="16" height="15" rx="2" />
        <path d="M8 5V4h8v1M8 11h8M8 15h5" />
      </svg>
    );
  }
  if (name === "crew") {
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="3" />
        <path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1" />
      </svg>
    );
  }
  if (name === "ops") {
    return (
      <svg {...common}>
        <path d="M8 7h11v12H8z" />
        <path d="M5 9h3v10H5z" />
        <path d="M11 11h5M11 14h5" />
      </svg>
    );
  }
  if (name === "showcase") {
    return (
      <svg {...common}>
        <rect x="4" y="5" width="16" height="14" rx="2" />
        <path d="M8 9h8M8 12h5" />
        <path d="M16 15.5 18 18" />
        <circle cx="15" cy="14.5" r="2.2" />
      </svg>
    );
  }
  if (name === "approvals") {
    return (
      <svg {...common}>
        <path d="M5 12.5 9.2 17 19 7" />
      </svg>
    );
  }
  if (name === "insights") {
    return (
      <svg {...common}>
        <path d="M9 18h6M10 21h4" />
        <path d="M8 14.5A6 6 0 1 1 16 14.5c0 1.6-.8 2.4-1.5 3.2H9.5C8.8 16.9 8 16.1 8 14.5Z" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <path d="M4 17 9 11l4 3 7-8" />
      <path d="M4 20h16" />
    </svg>
  );
}

const GROUPS = [
  {
    label: "Workspace",
    links: [["/overview", "Overview", "overview"]],
  },
  {
    label: "Crew",
    links: [
      ["/crew", "Crew", "crew"],
      ["/ops", "OPS review", "ops"],
      ["/approvals", "Approvals", "approvals"],
    ],
  },
  {
    label: "Analysis",
    links: [
      ["/categories", "Categories", "categories"],
      ["/fields", "Fields", "fields"],
      ["/issues", "Issues", "issues"],
      ["/insights", "Insights", "insights"],
      ["/trends", "Trends", "trends"],
    ],
  },
  {
    label: "Records",
    links: [
      ["/showcase", "Showcase", "showcase"],
      ["/cases", "Cases", "cases"],
    ],
  },
];

export default function Shell() {
  const user = useSelector((state) => state.auth.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const clientId = searchParams.get("clientId") || "";

  function setClient(nextId) {
    const next = new URLSearchParams(searchParams);
    if (nextId) next.set("clientId", nextId);
    else next.delete("clientId");
    setSearchParams(next, { replace: true });
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link to="/" className="brand-link" aria-label="Acuris AI home">
          <Brand subtitle="Signal board" />
        </Link>
        <nav>
          {GROUPS.map((group) => (
            <div key={group.label} className="nav-group">
              <p>{group.label}</p>
              {group.links.map(([to, label, icon]) => (
                <NavLink key={to} to={withClient(to, clientId)} end={to === "/overview"}>
                  <Icon name={icon} />
                  <span>{label}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
        <div className="sidebar-foot">
          <div className="user-card">
            <span>{(user?.full_name || "A").slice(0, 1)}</span>
            <div>
              <p>{user?.full_name || "Analyst"}</p>
              <small>{user?.email}</small>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              dispatch(signedOut());
              navigate("/");
            }}
          >
            Sign out
          </button>
        </div>
      </aside>
      <div className="stage">
        <div className="topbar">
          <WindowNote />
          <ClientFilter value={clientId} onChange={setClient} />
        </div>
        <div className="workspace">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
