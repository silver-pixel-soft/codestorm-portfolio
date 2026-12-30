import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldAlert,
  ArrowLeft,
  ShieldCheck,
  CheckCircle2,
  User,
} from "lucide-react";
import { useAppDispatch, useAppSelector } from "../../../app/hooks";
import {
  adminLogin,
  checkAdminSetupStatus,
  clearAdminErrors,
  setupFirstAdmin,
} from "../../../features/admin/admin.slice";

interface LoginProps {
  onLoginSuccess: () => void;
  onForgotPassword: () => void;
}

const Login: React.FC<LoginProps> = ({ onLoginSuccess, onForgotPassword }) => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { authLoading, authError } = useAppSelector((state) => state.admin);

  const [needsSetup, setNeedsSetup] = useState(false);
  const [name, setName] = useState("");
  const [role, setRole] = useState("Principal Director");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    dispatch(checkAdminSetupStatus()).then((res) => {
      if (checkAdminSetupStatus.fulfilled.match(res)) {
        setNeedsSetup(res.payload.needsSetup);
      }
    });
  }, [dispatch]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    dispatch(clearAdminErrors());

    if (needsSetup && !name.trim()) {
      setLocalError("Please enter your full name.");
      return;
    }
    if (!email.trim()) {
      setLocalError("Please enter your admin email address.");
      return;
    }
    if (!password || (needsSetup && password.length < 6)) {
      setLocalError(
        needsSetup
          ? "Password must be at least 6 characters long."
          : "Please enter your password."
      );
      return;
    }

    const result = needsSetup
      ? await dispatch(
          setupFirstAdmin({
            name: name.trim(),
            email: email.trim(),
            password,
            role: role.trim() || "Principal Director",
          })
        )
      : await dispatch(adminLogin({ email: email.trim(), password }));

    if (
      (needsSetup && setupFirstAdmin.fulfilled.match(result)) ||
      (!needsSetup && adminLogin.fulfilled.match(result))
    ) {
      setSuccess(true);
      setTimeout(() => {
        onLoginSuccess();
      }, 350);
    }
  };

  const displayError = localError || authError;

  return (
    <div className="min-h-screen bg-[#040711] flex flex-col justify-center items-center px-4 sm:px-6 relative overflow-x-clip py-12">
      {/* Ambient lighting */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[620px] h-[360px] bg-cyan-500/[0.1] rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-[420px] h-[420px] bg-indigo-500/[0.1] rounded-full blur-[140px] pointer-events-none" />

      {/* Top Bar */}
      <div className="w-full max-w-md flex items-center justify-between mb-8 z-10">
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white px-3 py-1.5 rounded-full bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 transition-all cursor-pointer group"
        >
          <ArrowLeft className="w-4 h-4 transform group-hover:-translate-x-1 transition-transform" />
          <span>Back to Portfolio</span>
        </button>

        <span className="text-[10px] font-mono uppercase tracking-widest text-cyan-300 bg-cyan-500/10 px-2.5 py-1 rounded-full border border-cyan-400/25">
          4-Admin Access
        </span>
      </div>

      {/* Main Login Card */}
      <div className="electric-border w-full max-w-md rounded-3xl bg-[#090e1c]/95 p-8 sm:p-10 shadow-[0_24px_70px_rgba(0,0,0,0.85)] backdrop-blur-2xl relative z-10 overflow-hidden">
        <div className="relative z-10">
          {/* Logo and Header */}
          <div className="text-center mb-8">
            <div className="relative inline-flex h-14 w-14 items-center justify-center mb-4">
              <div className="absolute inset-0 bg-cyan-500/30 rounded-2xl blur-lg animate-pulse" />
              <img
                src="/codestorm-logo.png"
                alt="CodeStorm Logo"
                className="relative h-12 w-12 object-contain drop-shadow-[0_0_15px_rgba(34,211,238,0.55)]"
              />
            </div>
            <h1 className="text-2xl font-extrabold text-white tracking-tight">
              {needsSetup ? "Create First Admin" : "CodeStorm Admin Cockpit"}
            </h1>
            <p className="text-xs text-slate-400 mt-1.5">
              {needsSetup
                ? "No admins exist in MongoDB yet. Create Admin #1 to get started, then add up to 3 more inside Settings."
                : "Sign in with one of the 4 authorized administrator accounts stored in MongoDB."}
            </p>
          </div>

          {/* Info badge */}
          <div className="mb-6 p-3 rounded-2xl bg-cyan-500/10 border border-cyan-400/20 flex items-center gap-2.5 text-xs text-cyan-200">
            <ShieldCheck className="w-4 h-4 text-cyan-400 shrink-0" />
            <span className="text-[11px] leading-tight">
              All 4 admin accounts are stored securely in MongoDB with bcrypt-hashed passwords.
            </span>
          </div>

          {/* Error notification */}
          {displayError && (
            <div className="mb-6 p-3.5 rounded-xl bg-rose-500/10 border border-rose-400/30 text-rose-300 text-xs flex items-center gap-2.5">
              <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{displayError}</span>
            </div>
          )}

          {/* Success notification */}
          {success && (
            <div className="mb-6 p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-400/30 text-emerald-300 text-xs flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Authenticated successfully. Opening dashboard...</span>
            </div>
          )}

          {/* Login / Setup Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {needsSetup && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Full Name
                  </label>
                  <div className="relative flex items-center">
                    <User className="w-4 h-4 text-slate-500 absolute left-3.5" />
                    <input
                      type="text"
                      placeholder="Your Name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#050811] border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 text-sm transition-all"
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Role / Title
                  </label>
                  <input
                    type="text"
                    placeholder="Principal Director"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#050811] border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 text-sm transition-all"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Administrator Email
              </label>
              <div className="relative flex items-center">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3.5" />
                <input
                  type="email"
                  placeholder="admin1@codestorm.local"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#050811] border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 text-sm transition-all"
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-slate-300">
                  Password
                </label>
                {!needsSetup && (
                  <button
                    type="button"
                    onClick={onForgotPassword}
                    className="text-xs text-cyan-400 hover:text-cyan-300 font-medium transition-colors cursor-pointer"
                  >
                    Forgot Password?
                  </button>
                )}
              </div>
              <div className="relative flex items-center">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5" />
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-11 py-2.5 rounded-xl bg-[#050811] border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 text-sm transition-all"
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 text-slate-500 hover:text-slate-300 cursor-pointer"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={authLoading || success}
              className="btn-shimmer w-full py-3 rounded-full bg-gradient-to-r from-cyan-500 via-blue-500 to-indigo-600 text-white font-semibold text-sm shadow-[0_0_24px_rgba(34,211,238,0.3)] hover:shadow-[0_0_36px_rgba(34,211,238,0.5)] hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              {authLoading ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Verifying credentials...</span>
                </div>
              ) : (
                <>
                  <span>{needsSetup ? "Create Admin & Enter Dashboard" : "Sign In to Dashboard"}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-white/[0.08] text-center">
            <p className="text-[11px] font-mono text-slate-500 flex items-center justify-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>JWT HTTP-Only Session • MongoDB Bcrypt Auth</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
