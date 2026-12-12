import { Navigate, Route, Routes } from "react-router-dom";
import { useSelector } from "react-redux";
import CasePage from "./pages/CasePage.jsx";
import CasesPage from "./pages/CasesPage.jsx";
import CategoriesPage from "./pages/CategoriesPage.jsx";
import FieldPage from "./pages/FieldPage.jsx";
import FieldsPage from "./pages/FieldsPage.jsx";
import InsightsPage from "./pages/InsightsPage.jsx";
import IssuesPage from "./pages/IssuesPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import OverviewPage from "./pages/OverviewPage.jsx";
import TrendsPage from "./pages/TrendsPage.jsx";
import Shell from "./components/Shell.jsx";

function Protected({ children }) {
  const token = useSelector((state) => state.auth.token);
  if (!token) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/"
        element={
          <Protected>
            <Shell />
          </Protected>
        }
      >
        <Route index element={<OverviewPage />} />
        <Route path="clients" element={<Navigate to="/" replace />} />
        <Route path="clients/:clientId" element={<Navigate to="/" replace />} />
        <Route path="categories" element={<CategoriesPage />} />
        <Route path="fields" element={<FieldsPage />} />
        <Route path="issues" element={<IssuesPage />} />
        <Route path="cases" element={<CasesPage />} />
        <Route path="cases/:riskId" element={<CasePage />} />
        <Route path="insights" element={<InsightsPage />} />
        <Route path="trends" element={<TrendsPage />} />
        <Route path="field/:reportKey" element={<FieldPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
