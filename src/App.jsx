import { useState } from "react";
import Dashboard from "./Dashboard.jsx";
import Login from "./Login.jsx";

export default function App() {
  const [page, setPage] = useState("login");
  const [userEmail, setUserEmail] = useState("");

  if (page === "login") {
    return (
      <Login
        onSignIn={(email) => {
          setUserEmail(email);
          setPage("dashboard");
        }}
        onOpenDashboard={() => setPage("dashboard")}
      />
    );
  }

  return (
    <Dashboard
      userEmail={userEmail}
      onSignOut={() => {
        setUserEmail("");
        setPage("login");
      }}
    />
  );
}
