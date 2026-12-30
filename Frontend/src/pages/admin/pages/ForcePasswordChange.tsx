import React, { useState } from "react";
import { Lock, ShieldCheck, AlertCircle, LogOut, ArrowRight, User, Briefcase, Phone, Globe } from "lucide-react";
import { GithubIcon } from "../../../components/ui/Icons";
import { useAppDispatch, useAppSelector } from "../../../app/hooks";
import { completeAdminOnboarding } from "../../../features/admin/admin.slice";

interface ForcePasswordChangeProps {
  onSuccess: () => void;
  onLogout: () => void;
}

const ForcePasswordChange: React.FC<ForcePasswordChangeProps> = ({
  onSuccess,
  onLogout,
}) => {
  const dispatch = useAppDispatch();
  const { admin, actionLoading } = useAppSelector((state) => state.admin);

  const [name, setName] = useState(admin?.name || "");
  const [role, setRole] = useState(admin?.role || "");
  const [phone, setPhone] = useState(admin?.phone || "");
  const [portfolio, setPortfolio] = useState(admin?.portfolio || "");
  const [github, setGithub] = useState(admin?.github || "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError("Please enter your full name.");
      return;
    }
    if (!role.trim()) {
      setError("Please enter your role or title.");
      return;
    }
    if (!currentPassword || !newPassword) {
      setError("Please enter your temporary password and a new password.");
      return;
    }
    if (newPassword.length < 6) {
      setError("New password must be at least 6 characters long.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("New passwords do not match.");
      return;
    }
    if (newPassword === currentPassword) {
      setError("New password must be different from your temporary password.");
      return;
    }

    const res = await dispatch(
      completeAdminOnboarding({
        name: name.trim(),
        role: role.trim(),
        phone: phone.trim(),
        portfolio: portfolio.trim(),
        github: github.trim(),
        currentPassword,
        newPassword,
      })
    );

    if (completeAdminOnboarding.fulfilled.match(res)) {
      onSuccess();
    } else {
      setError(String(res.payload || "Failed to save your details."));
    }
  };

  return (
    <div className="min-h-screen bg-[#040711] flex flex-col justify-center items-center px-4 sm:px-6 relative overflow-x-clip py-12">
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[620px] h-[360px] bg-cyan-500/[0.1] rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-[400px] h-[400px] bg-indigo-600/[0.1] rounded-full blur-[140px] pointer-events-none" />

      <div className="electric-border w-full max-w-md rounded-3xl bg-[#090e1c]/95 p-8 sm:p-10 shadow-[0_24px_70px_rgba(0,0,0,0.85)] backdrop-blur-2xl relative z-10 overflow-hidden">
        <div className="relative z-10 space-y-6">
          <div className="text-center">
            <div className="mx-auto w-12 h-12 rounded-2xl bg-cyan-500/15 border border-cyan-400/30 flex items-center justify-center mb-4">
              <ShieldCheck className="w-6 h-6 text-cyan-400" />
            </div>
            <h1 className="text-2xl font-extrabold text-white tracking-tight">
              Complete Your Admin Profile
            </h1>
            <p className="text-xs text-slate-400 mt-2 leading-relaxed">
              Signed in as <strong className="text-cyan-300">{admin?.email}</strong>. Fill in your details and choose your permanent password to unlock the dashboard.
            </p>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-400/30 text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Full Name *
              </label>
              <div className="relative flex items-center">
                <User className="w-4 h-4 text-slate-500 absolute left-3.5" />
                <input
                  type="text"
                  placeholder="Enter your full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#050811] border border-white/10 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Role / Title *
              </label>
              <div className="relative flex items-center">
                <Briefcase className="w-4 h-4 text-slate-500 absolute left-3.5" />
                <input
                  type="text"
                  placeholder="e.g. Lead Engineer, Co-Founder"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  required
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#050811] border border-white/10 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Contact Number
              </label>
              <div className="relative flex items-center">
                <Phone className="w-4 h-4 text-slate-500 absolute left-3.5" />
                <input
                  type="tel"
                  placeholder="e.g. +91 9876543210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#050811] border border-white/10 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Portfolio URL
                </label>
                <div className="relative flex items-center">
                  <Globe className="w-4 h-4 text-slate-500 absolute left-3.5" />
                  <input
                    type="text"
                    placeholder="https://..."
                    value={portfolio}
                    onChange={(e) => setPortfolio(e.target.value)}
                    className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-[#050811] border border-white/10 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-cyan-400"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  GitHub URL
                </label>
                <div className="relative flex items-center">
                  <GithubIcon className="w-4 h-4 text-slate-500 absolute left-3.5" />
                  <input
                    type="text"
                    placeholder="github.com/..."
                    value={github}
                    onChange={(e) => setGithub(e.target.value)}
                    className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-[#050811] border border-white/10 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-cyan-400"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Temporary / Current Password *
              </label>
              <div className="relative flex items-center">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5" />
                <input
                  type="password"
                  placeholder="Password added in DB"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#050811] border border-white/10 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                New Permanent Password * (min 6 chars)
              </label>
              <div className="relative flex items-center">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5" />
                <input
                  type="password"
                  placeholder="Create a strong password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#050811] border border-white/10 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Confirm New Password *
              </label>
              <div className="relative flex items-center">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5" />
                <input
                  type="password"
                  placeholder="Repeat new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#050811] border border-white/10 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={actionLoading}
              className="btn-shimmer w-full py-3 rounded-full bg-gradient-to-r from-cyan-500 via-blue-500 to-indigo-600 text-white font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <span>{actionLoading ? "Saving..." : "Save Details & Enter Dashboard"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <button
            type="button"
            onClick={onLogout}
            className="w-full py-2 text-xs text-slate-400 hover:text-rose-300 flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign out</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ForcePasswordChange;
