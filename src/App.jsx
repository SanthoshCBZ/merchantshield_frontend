import { Navigate, Route, Routes } from "react-router-dom";
import { useSelector } from "react-redux";
import ApprovalsPage from "./pages/ApprovalsPage.jsx";
import CasePage from "./pages/CasePage.jsx";
import CasesPage from "./pages/CasesPage.jsx";
import CategoriesPage from "./pages/CategoriesPage.jsx";
import CrewPage from "./pages/CrewPage.jsx";
import CrewRunPage from "./pages/CrewRunPage.jsx";
import FieldPage from "./pages/FieldPage.jsx";
import FieldsPage from "./pages/FieldsPage.jsx";
import InsightsPage from "./pages/InsightsPage.jsx";
import IssuesPage from "./pages/IssuesPage.jsx";
import HomePage from "./pages/HomePage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import OpsPage from "./pages/OpsPage.jsx";
import OverviewPage from "./pages/OverviewPage.jsx";
import ShowcasePage from "./pages/ShowcasePage.jsx";
import TrendsPage from "./pages/TrendsPage.jsx";
import Shell from "./components/Shell.jsx";

function Protected({ children }) {
  const token = useSelector((state) => state.auth.token);
  if (!token) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route
        element={
          <Protected>
            <Shell />
          </Protected>
        }
      >
        <Route path="/overview" element={<OverviewPage />} />
        <Route path="/crew" element={<CrewPage />} />
        <Route path="/crew/:runId" element={<CrewRunPage />} />
        <Route path="/ops" element={<OpsPage />} />
        <Route path="/approvals" element={<ApprovalsPage />} />
        <Route path="/showcase" element={<ShowcasePage />} />
        <Route path="/clients" element={<Navigate to="/overview" replace />} />
        <Route path="/clients/:clientId" element={<Navigate to="/overview" replace />} />
        <Route path="/categories" element={<CategoriesPage />} />
        <Route path="/fields" element={<FieldsPage />} />
        <Route path="/issues" element={<IssuesPage />} />
        <Route path="/cases" element={<CasesPage />} />
        <Route path="/cases/:riskId" element={<CasePage />} />
        <Route path="/insights" element={<InsightsPage />} />
        <Route path="/trends" element={<TrendsPage />} />
        <Route path="/field/:reportKey" element={<FieldPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
