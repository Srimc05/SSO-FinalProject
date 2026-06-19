import React from "react";
import { AlertCircle } from "lucide-react";
import { useAuth } from "./auth/AuthContext";
import LoginPage from "./pages/LoginPage";
import Dashboard from "./pages/Dashboard";
import LoadingScreen from "./components/LoadingScreen";
import { Button } from "./ui";

function App() {
  const auth = useAuth();

  if (auth.isLoading) return <LoadingScreen />;

  if (auth.error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-surface-2 font-sans px-6">
        <div className="w-14 h-14 bg-danger-light border border-danger rounded-full flex items-center justify-center text-danger">
          <AlertCircle size={28} />
        </div>
        <div className="text-center flex flex-col gap-2">
          <h2 className="text-h2 font-bold text-ink m-0">Something went wrong</h2>
          <p className="text-body-lg text-ink-muted m-0 max-w-sm">
            {auth.error.message || "Authentication could not be completed."}
          </p>
        </div>
        <Button variant="primary" onClick={() => window.location.reload()}>
          Try again
        </Button>
      </div>
    );
  }

  if (auth.isAuthenticated) return <Dashboard />;

  return <LoginPage />;
}

export default App;
