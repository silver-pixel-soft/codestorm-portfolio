import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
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
  Briefcase,
  KeyRound,
  MailCheck,
  Activity,
  Users,
  AlertTriangle,
} from "lucide-react";
import { StormCanvas } from "../../../components/ui/StormCanvas";
import { useAppDispatch, useAppSelector } from "../../../app/hooks";
import {
  adminLogin,
  checkAdminSetupStatus,
  clearAdminErrors,
  setupFirstAdmin,
} from "../../../features/admin/admin.slice";

interface LoginProps {
  onLoginSuccess: () => void;
}

const securityHighlights = [
  {
    icon: ShieldCheck,
    title: "JWT + HTTP-Only Sessions",
    desc: "Signed access & refresh tokens with instant DB revocation.",
    color: "text-cyan-400",
    bg: "bg-cyan-500/10 border-cyan-400/25",
  },
  {
    icon: KeyRound,
    title: "Bcrypt-Hashed Credentials",
    desc: "Stored exclusively in MongoDB with zero secrets in .env.",
    color: "text-indigo-400",
    bg: "bg-indigo-500/10 border-indigo-400/25",
  },
  {
    icon: Users,
    title: "Slot 1 RBAC Governance",
    desc: "Up to 4 admin slots managed solely by Super Admin.",
    color: "text-[#c4b5fd]",
    bg: "bg-[#c4b5fd]/10 border-[#c4b5fd]/25",
  },
  {
    icon: MailCheck,
    title: "Instant Client Notifications",
    desc: "Automated branded acceptance emails naming the approver.",
    color: "text-emerald-400",
    bg: "bg-emerald-500/10 border-emerald-400/25",
  },
];

const Login: React.FC<LoginProps> = ({ onLoginSuccess }) => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { authLoading, authError } = useAppSelector((state) => state.admin);

  const pageRef = useRef<HTMLDivElement>(null);
  const leftRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  const [needsSetup, setNeedsSetup] = useState(false);
  const [name, setName] = useState("");
  const [role, setRole] = useState("Principal Director");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [capsLockOn, setCapsLockOn] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    dispatch(checkAdminSetupStatus()).then((res) => {
      if (checkAdminSetupStatus.fulfilled.match(res)) {
        setNeedsSetup(res.payload.needsSetup);
      }
    });
  }, [dispatch]);

  useGSAP(
    () => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      if (leftRef.current) {
        tl.from(leftRef.current.querySelectorAll("[data-stagger]"), {
          y: 24,
          opacity: 0,
          duration: 0.65,
          stagger: 0.08,
          clearProps: "transform,opacity",
        });
      }
      if (cardRef.current) {
        tl.from(
          cardRef.current,
          {
            y: 30,
            scale: 0.96,
            opacity: 0,
            duration: 0.75,
            clearProps: "transform,opacity",
          },
          "-=0.45"
        );
      }
    },
    { scope: pageRef }
  );

  const handleKeyState = (e: React.KeyboardEvent<HTMLInputElement>) => {
    setCapsLockOn(e.getModifierState("CapsLock"));
  };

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
      }, 380);
    }
  };

  const displayError = localError || authError;

  return (
    <div
      ref={pageRef}
      className="min-h-screen w-full bg-[#040711] text-white relative overflow-x-clip flex flex-col"
    >
      {/* Interactive Electric Storm Canvas & Subtle Grid */}
      <StormCanvas className="opacity-55" />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-grid-cyber opacity-50"
        style={{
          maskImage:
            "radial-gradient(ellipse 80% 70% at 50% 45%, rgba(0,0,0,1) 20%, rgba(0,0,0,0) 80%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 80% 70% at 50% 45%, rgba(0,0,0,1) 20%, rgba(0,0,0,0) 80%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-1/4 w-[600px] h-[420px] bg-cyan-500/[0.12] rounded-full blur-[140px] animate-glow-breathe"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed bottom-0 right-1/5 w-[520px] h-[420px] bg-indigo-600/[0.14] rounded-full blur-[140px] animate-float-slow"
      />

      {/* Top Navigation Bar */}
      <header className="relative z-20 w-full max-w-7xl mx-auto px-4 sm:px-8 h-20 flex items-center justify-between">
        <button
          onClick={() => navigate("/")}
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-300 hover:text-white px-3.5 py-2 rounded-full bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 transition-all cursor-pointer group backdrop-blur-md"
        >
          <ArrowLeft className="w-4 h-4 transform group-hover:-translate-x-1 transition-transform" />
          <span>Back to Portfolio</span>
        </button>

        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-400/25 text-[11px] font-mono text-emerald-300 backdrop-blur-md">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 animate-ping" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
          </span>
          <span>Auth Systems Online</span>
        </div>
      </header>

      {/* Main Split-Screen Stage */}
      <main className="relative z-10 flex-1 w-full max-w-7xl mx-auto px-4 sm:px-8 py-6 lg:py-10 flex items-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* LEFT: Command Center Brand Showcase */}
          <div ref={leftRef} className="hidden lg:flex lg:col-span-7 flex-col gap-8">
            <div
              data-stagger
              className="inline-flex items-center gap-3 w-fit px-4 py-2 rounded-full bg-white/[0.04] border border-cyan-400/25 backdrop-blur-xl"
            >
              <img
                src="/codestorm-logo.png"
                alt="CodeStorm Logo"
                className="w-6 h-6 object-contain drop-shadow-[0_0_10px_rgba(34,211,238,0.75)]"
              />
              <span className="text-xs font-bold tracking-wider uppercase text-cyan-200">
                CodeStorm Command Center
              </span>
              <span className="text-white/25">•</span>
              <span className="text-[11px] font-mono text-slate-400">v4.0</span>
            </div>

            <div data-stagger className="space-y-4">
              <h1 className="text-4xl xl:text-5xl font-black tracking-tight leading-[1.08] text-white">
                Manage Leads, Reviews <br />
                &amp; Team Operations <br />
                <span className="gradient-text-shimmer">From One Cockpit.</span>
              </h1>
              <p className="text-base text-slate-300/90 max-w-xl leading-relaxed">
                Approve client inquiries with instant branded confirmation emails, moderate your Wall of Love, and govern administrator access with strict Slot 1 permissions.
              </p>
            </div>

            {/* Security Capability Grid */}
            <div data-stagger className="grid grid-cols-2 gap-4 max-w-2xl">
              {securityHighlights.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl bg-[#090e1c]/80 border border-white/[0.08] hover:border-cyan-400/30 transition-all backdrop-blur-xl group"
                  >
                    <div
                      className={`w-9 h-9 rounded-xl border flex items-center justify-center mb-3 group-hover:scale-105 transition-transform ${item.bg}`}
                    >
                      <Icon className={`w-4 h-4 ${item.color}`} />
                    </div>
                    <h3 className="text-xs font-bold text-white mb-1">{item.title}</h3>
                    <p className="text-[11px] text-slate-400 leading-relaxed">{item.desc}</p>
                  </div>
                );
              })}
            </div>

            {/* Telemetry strip */}
            <div
              data-stagger
              className="flex items-center gap-6 text-[11px] font-mono text-slate-400 pt-2"
            >
              <span className="flex items-center gap-2">
                <Activity className="w-3.5 h-3.5 text-cyan-400" />
                MongoDB Live Sync
              </span>
              <span className="text-white/15">|</span>
              <span>TLS Encrypted</span>
              <span className="text-white/15">|</span>
              <span>Strict No-Index Route</span>
            </div>
          </div>

          {/* RIGHT: Elevated Auth Card */}
          <div className="lg:col-span-5 w-full max-w-md mx-auto lg:ml-auto lg:mr-0">
            <div
              ref={cardRef}
              className="electric-border relative rounded-3xl bg-[#090e1c]/92 p-7 sm:p-9 shadow-[0_28px_80px_rgba(0,0,0,0.85)] backdrop-blur-2xl overflow-hidden"
            >
              {/* Subtle top scanline */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-cyan-400/[0.06] to-transparent animate-scanline"
              />

              <div className="relative z-10">
                {/* Brand Emblem */}
                <div className="text-center mb-7">
                  <div className="relative inline-flex h-16 w-16 items-center justify-center mb-4">
                    <div className="absolute inset-0 bg-gradient-to-tr from-cyan-500/35 to-indigo-500/35 rounded-2xl blur-xl animate-pulse" />
                    <div className="relative h-14 w-14 rounded-2xl bg-[#050811] border border-white/10 flex items-center justify-center shadow-inner">
                      <img
                        src="/codestorm-logo.png"
                        alt="CodeStorm Logo"
                        className="h-9 w-9 object-contain drop-shadow-[0_0_12px_rgba(34,211,238,0.65)]"
                      />
                    </div>
                  </div>
                  <h2 className="text-2xl font-extrabold text-white tracking-tight">
                    {needsSetup ? "Create First Admin" : "Welcome Back"}
                  </h2>
                  <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                    {needsSetup
                      ? "Initialize Slot 1 (Super Admin) in MongoDB to unlock the cockpit."
                      : "Sign in to access CodeStorm Admin Cockpit."}
                  </p>
                </div>

                {/* Alert banners */}
                {displayError && (
                  <div className="mb-5 p-3.5 rounded-xl bg-rose-500/10 border border-rose-400/30 text-rose-300 text-xs flex items-start gap-2.5">
                    <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                    <span>{displayError}</span>
                  </div>
                )}

                {success && (
                  <div className="mb-5 p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-400/30 text-emerald-300 text-xs flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Authenticated! Launching dashboard...</span>
                  </div>
                )}

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-4">
                  {needsSetup && (
                    <>
                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                          Full Name
                        </label>
                        <div className="relative flex items-center group">
                          <User className="w-4 h-4 text-slate-500 group-focus-within:text-cyan-400 transition-colors absolute left-3.5" />
                          <input
                            type="text"
                            placeholder="Your full name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#050811] border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/15 text-sm transition-all"
                            required
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                          Role / Title
                        </label>
                        <div className="relative flex items-center group">
                          <Briefcase className="w-4 h-4 text-slate-500 group-focus-within:text-cyan-400 transition-colors absolute left-3.5" />
                          <input
                            type="text"
                            placeholder="Principal Director"
                            value={role}
                            onChange={(e) => setRole(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#050811] border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/15 text-sm transition-all"
                          />
                        </div>
                      </div>
                    </>
                  )}

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Administrator Email
                    </label>
                    <div className="relative flex items-center group">
                      <Mail className="w-4 h-4 text-slate-500 group-focus-within:text-cyan-400 transition-colors absolute left-3.5" />
                      <input
                        type="email"
                        placeholder="admin@codestorm.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#050811] border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/15 text-sm transition-all"
                        autoComplete="email"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Password
                    </label>
                    <div className="relative flex items-center group">
                      <Lock className="w-4 h-4 text-slate-500 group-focus-within:text-cyan-400 transition-colors absolute left-3.5" />
                      <input
                        type={showPassword ? "text" : "password"}
                        placeholder="••••••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        onKeyUp={handleKeyState}
                        onKeyDown={handleKeyState}
                        className="w-full pl-10 pr-11 py-2.5 rounded-xl bg-[#050811] border border-white/10 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/15 text-sm transition-all"
                        autoComplete={needsSetup ? "new-password" : "current-password"}
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3.5 text-slate-500 hover:text-cyan-300 transition-colors cursor-pointer"
                        aria-label="Toggle password visibility"
                      >
                        {showPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                    {capsLockOn && (
                      <p className="mt-1.5 text-[11px] text-amber-400 flex items-center gap-1.5">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        <span>Caps Lock is on</span>
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={authLoading || success}
                    className="btn-shimmer mt-2 w-full py-3 rounded-full bg-gradient-to-r from-cyan-500 via-blue-500 to-indigo-600 text-white font-semibold text-sm shadow-[0_0_26px_rgba(34,211,238,0.28)] hover:shadow-[0_0_38px_rgba(34,211,238,0.48)] hover:scale-[1.015] active:scale-[0.985] transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer border border-cyan-300/25 group"
                  >
                    {authLoading ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>{needsSetup ? "Creating account..." : "Signing in..."}</span>
                      </>
                    ) : (
                      <>
                        <span>
                          {needsSetup
                            ? "Create Admin & Launch Cockpit"
                            : "Sign In to Cockpit"}
                        </span>
                        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                      </>
                    )}
                  </button>
                </form>

                {/* Inline recovery guidance (replaces removed Forget Password page) */}
                {!needsSetup && (
                  <p className="mt-5 text-center text-[11px] text-slate-400 leading-relaxed">
                    Need a password reset? Contact your{" "}
                    <span className="text-[#d8b4fe] font-semibold">
                      Slot 1 Super Admin
                    </span>
                    .
                  </p>
                )}

                {/* Security badge */}
                <div className="mt-6 pt-5 border-t border-white/[0.08] flex items-center justify-between text-[10px] font-mono text-slate-500">
                  <span className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Encrypted Session
                  </span>
                  <span>CodeStorm Admin</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Login;
