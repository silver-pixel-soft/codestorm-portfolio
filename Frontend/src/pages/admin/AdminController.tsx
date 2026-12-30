import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import Login from "./pages/Login";
import ForgetPassword from "./pages/ForgetPassword";
import Dashboard from "./pages/Dashboard";
import ForcePasswordChange from "./pages/ForcePasswordChange";
import { useAppDispatch, useAppSelector } from "../../app/hooks";
import { adminLogout, checkAdminSession } from "../../features/admin/admin.slice";
import { useSEO } from "../../hooks/useSEO";

interface AdminControllerProps {
  defaultView?: "login" | "forget-password" | "dashboard";
}

const AdminController: React.FC<AdminControllerProps> = ({ defaultView }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { isAuthenticated, authChecked, admin } = useAppSelector((state) => state.admin);

  useSEO({
    title: "Admin Portal | CodeStorm",
    description: "Private administration portal for CodeStorm.",
    canonicalPath: location.pathname,
    noindex: true,
  });

  const getInitialView = (): "login" | "forget-password" | "dashboard" => {
    if (defaultView) return defaultView;
    const path = location.pathname.toLowerCase();
    if (path.includes("forget-password") || path.includes("forgot-password")) {
      return "forget-password";
    }
    if (path.includes("dashboard")) {
      return "dashboard";
    }
    return "login";
  };

  const [currentView, setCurrentView] = useState<"login" | "forget-password" | "dashboard">(
    getInitialView
  );

  // Verify existing HTTP-only cookie / JWT session against Backend on mount
  useEffect(() => {
    dispatch(checkAdminSession());
  }, [dispatch]);

  // Keep view synced with URL & real auth state
  useEffect(() => {
    const path = location.pathname.toLowerCase();
    if (path.includes("forget-password") || path.includes("forgot-password")) {
      setCurrentView("forget-password");
      return;
    }
    if (isAuthenticated) {
      if (path.includes("login") || path === "/admin" || path === "/admin/") {
        navigate("/admin/dashboard", { replace: true });
      }
      setCurrentView("dashboard");
    } else if (authChecked) {
      setCurrentView("login");
      if (path.includes("dashboard")) {
        navigate("/admin/login", { replace: true });
      }
    }
  }, [location.pathname, isAuthenticated, authChecked, navigate]);

  // Restore standard cursor across admin views
  useEffect(() => {
    document.body.classList.add("admin-cursor");
    return () => {
      document.body.classList.remove("admin-cursor");
    };
  }, []);

  const handleLoginSuccess = () => {
    setCurrentView("dashboard");
    navigate("/admin/dashboard", { replace: true });
  };

  const handleLogout = async () => {
    await dispatch(adminLogout());
    setCurrentView("login");
    navigate("/admin/login", { replace: true });
  };

  const handleBackToLogin = () => {
    setCurrentView("login");
    navigate("/admin/login");
  };

  const handleForgotPassword = () => {
    setCurrentView("forget-password");
    navigate("/admin/forget-password");
  };

  // Show sleek auth verification loader until backend responds
  if (!authChecked) {
    return (
      <div className="admin-cursor min-h-screen bg-[#040711] text-white flex flex-col items-center justify-center gap-4">
        <div className="relative flex h-14 w-14 items-center justify-center">
          <div className="absolute inset-0 bg-cyan-500/25 rounded-full blur-xl animate-pulse" />
          <img
            src="/codestorm-logo.png"
            alt="CodeStorm Logo"
            className="relative h-12 w-12 object-contain"
          />
        </div>
        <div className="flex items-center gap-2 text-xs font-mono text-cyan-300">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Verifying admin session...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-cursor w-full min-h-screen bg-[#040711]">
      {currentView === "forget-password" && (
        <ForgetPassword onBackToLogin={handleBackToLogin} />
      )}

      {currentView === "dashboard" && isAuthenticated && (
        admin?.needsOnboarding || admin?.mustChangePassword || !admin?.name || !admin?.profileCompleted ? (
          <ForcePasswordChange
            onSuccess={() => {
              setCurrentView("dashboard");
              navigate("/admin/dashboard", { replace: true });
            }}
            onLogout={handleLogout}
          />
        ) : (
          <Dashboard onLogout={handleLogout} />
        )
      )}

      {((currentView === "login") || (currentView === "dashboard" && !isAuthenticated)) && (
        <Login
          onLoginSuccess={handleLoginSuccess}
          onForgotPassword={handleForgotPassword}
        />
      )}
    </div>
  );
};

export default AdminController;
