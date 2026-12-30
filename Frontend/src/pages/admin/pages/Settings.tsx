import React, { useEffect, useState } from "react";
import {
  Users,
  Shield,
  Building,
  Save,
  CheckCircle2,
  Mail,
  Phone,
  Globe,
  User,
  Lock,
  AlertCircle,
  Clock,
  Plus,
  Trash2,
  Pencil,
  X,
} from "lucide-react";
import { GithubIcon } from "../../../components/ui/Icons";
import {
  getAgencyPreferences,
  saveAgencyPreferences,
  type AgencyPreferences,
} from "../adminData";
import { useAppDispatch, useAppSelector } from "../../../app/hooks";
import {
  addTeamAdmin,
  changeAdminPassword,
  removeTeamAdmin,
  updateAdminProfile,
  updateTeamAdmin,
  type AdminProfile,
} from "../../../features/admin/admin.slice";

export const Settings: React.FC = () => {
  const dispatch = useAppDispatch();
  const { admin, teamAdmins, actionLoading } = useAppSelector((state) => state.admin);
  const isSlot1 = admin?.slot === 1;

  const [prefs, setPrefs] = useState<AgencyPreferences>(() => getAgencyPreferences());
  const [activeTab, setActiveTab] = useState<"team" | "profile" | "security" | "agency">("team");
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Own profile form
  const [name, setName] = useState(admin?.name || "");
  const [email, setEmail] = useState(admin?.email || "");
  const [role, setRole] = useState(admin?.role || "");
  const [phone, setPhone] = useState(admin?.phone || "");
  const [portfolio, setPortfolio] = useState(admin?.portfolio || "");
  const [github, setGithub] = useState(admin?.github || "");

  // Own password form (Slot 1 ONLY)
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Add new admin form (Slot 1 ONLY)
  const [newAdminName, setNewAdminName] = useState("");
  const [newAdminEmail, setNewAdminEmail] = useState("");
  const [newAdminRole, setNewAdminRole] = useState("");
  const [newAdminPhone, setNewAdminPhone] = useState("");
  const [newAdminPortfolio, setNewAdminPortfolio] = useState("");
  const [newAdminGithub, setNewAdminGithub] = useState("");
  const [newAdminPassword, setNewAdminPassword] = useState("");

  // Edit team admin modal (Slot 1 ONLY)
  const [editingMember, setEditingMember] = useState<AdminProfile | null>(null);
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editRole, setEditRole] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editPortfolio, setEditPortfolio] = useState("");
  const [editGithub, setEditGithub] = useState("");
  const [editPassword, setEditPassword] = useState("");

  useEffect(() => {
    if (admin) {
      setName(admin.name);
      setEmail(admin.email);
      setRole(admin.role);
      setPhone(admin.phone || "");
      setPortfolio(admin.portfolio || "");
      setGithub(admin.github || "");
    }
  }, [admin]);

  const showToast = (text: string, type: "ok" | "err" = "ok") => {
    setToast({ text, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      showToast("Name and email are required.", "err");
      return;
    }
    const res = await dispatch(
      updateAdminProfile({
        name: name.trim(),
        email: email.trim(),
        role: role.trim(),
        phone: phone.trim(),
        portfolio: portfolio.trim(),
        github: github.trim(),
      })
    );
    if (updateAdminProfile.fulfilled.match(res)) {
      showToast("Profile updated in MongoDB!");
    } else {
      showToast(String(res.payload || "Failed to update profile."), "err");
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSlot1) {
      showToast("Only Slot 1 (Super Admin) can change passwords.", "err");
      return;
    }
    if (!currentPassword || !newPassword) {
      showToast("Please fill in both password fields.", "err");
      return;
    }
    if (newPassword.length < 6) {
      showToast("New password must be at least 6 characters.", "err");
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast("New passwords do not match.", "err");
      return;
    }
    const res = await dispatch(
      changeAdminPassword({ currentPassword, newPassword })
    );
    if (changeAdminPassword.fulfilled.match(res)) {
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      showToast("Password updated and bcrypt-hashed in MongoDB!");
    } else {
      showToast(String(res.payload || "Failed to update password."), "err");
    }
  };

  const handleSavePrefs = (e: React.FormEvent) => {
    e.preventDefault();
    saveAgencyPreferences(prefs);
    showToast("Agency preferences saved.");
  };

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSlot1) return;
    if (!newAdminEmail.trim() || newAdminPassword.length < 6) {
      showToast("Provide email and temporary password (min 6 chars).", "err");
      return;
    }
    const res = await dispatch(
      addTeamAdmin({
        name: newAdminName.trim() || undefined,
        email: newAdminEmail.trim(),
        role: newAdminRole.trim() || undefined,
        phone: newAdminPhone.trim() || undefined,
        portfolio: newAdminPortfolio.trim() || undefined,
        github: newAdminGithub.trim() || undefined,
        password: newAdminPassword,
      })
    );
    if (addTeamAdmin.fulfilled.match(res)) {
      setNewAdminName("");
      setNewAdminEmail("");
      setNewAdminRole("");
      setNewAdminPhone("");
      setNewAdminPortfolio("");
      setNewAdminGithub("");
      setNewAdminPassword("");
      showToast("Admin added! They will complete their details on first login.");
    } else {
      showToast(String(res.payload || "Failed to add admin."), "err");
    }
  };

  const openEditModal = (member: AdminProfile) => {
    setEditingMember(member);
    setEditName(member.name || "");
    setEditEmail(member.email || "");
    setEditRole(member.role || "");
    setEditPhone(member.phone || "");
    setEditPortfolio(member.portfolio || "");
    setEditGithub(member.github || "");
    setEditPassword("");
  };

  const handleUpdateTeamMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMember || !isSlot1) return;
    if (editPassword && editPassword.length < 6) {
      showToast("New password must be at least 6 characters.", "err");
      return;
    }
    const res = await dispatch(
      updateTeamAdmin({
        id: editingMember.id,
        name: editName.trim(),
        email: editEmail.trim(),
        role: editRole.trim(),
        phone: editPhone.trim(),
        portfolio: editPortfolio.trim(),
        github: editGithub.trim(),
        newPassword: editPassword || undefined,
      })
    );
    if (updateTeamAdmin.fulfilled.match(res)) {
      setEditingMember(null);
      setEditPassword("");
      showToast("Team admin updated in MongoDB!");
    } else {
      showToast(String(res.payload || "Failed to update admin."), "err");
    }
  };

  const handleRemoveAdmin = async (id: string, memberName: string) => {
    if (!isSlot1) return;
    if (!window.confirm(`Remove admin "${memberName}" from MongoDB?`)) return;
    const res = await dispatch(removeTeamAdmin(id));
    if (removeTeamAdmin.fulfilled.match(res)) {
      showToast("Admin account removed.");
    } else {
      showToast(String(res.payload || "Failed to remove admin."), "err");
    }
  };

  const formatLastLogin = (val?: string | null) => {
    if (!val) return "Never logged in";
    const d = new Date(val);
    if (isNaN(d.getTime())) return "Recently";
    return d.toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const tabs = [
    { id: "team", label: `Admin Team (${teamAdmins.length || 0})`, icon: Users },
    { id: "profile", label: "My Profile", icon: User },
    ...(isSlot1 ? [{ id: "security", label: "Change Password", icon: Shield }] : []),
    { id: "agency", label: "Agency Preferences", icon: Building },
  ];

  return (
    <div className="space-y-8">
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-50 p-4 rounded-2xl border text-xs flex items-center gap-2.5 shadow-2xl backdrop-blur-xl ${
            toast.type === "ok"
              ? "bg-emerald-500/15 border-emerald-400/30 text-emerald-200"
              : "bg-rose-500/15 border-rose-400/30 text-rose-200"
          }`}
        >
          {toast.type === "ok" ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
          )}
          <span className="font-semibold">{toast.text}</span>
        </div>
      )}

      <div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          Settings & Admin Team
        </h2>
        <p className="text-sm text-slate-400 mt-1">
          {isSlot1
            ? "As Slot 1 (Super Admin), you can add, edit, or delete team admins and change passwords."
            : "Team editing, deletion, and password changes are restricted exclusively to Slot 1 (Super Admin)."}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2 border-b border-white/[0.08] pb-4">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                isActive
                  ? "bg-cyan-500/20 text-cyan-200 border border-cyan-400/40"
                  : "bg-[#090e1c] text-slate-400 hover:text-white border border-white/[0.06]"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Team Tab */}
      {activeTab === "team" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {teamAdmins.map((member) => {
              const isCurrent = member.email === admin?.email;
              const displayName = member.name || "Pending Onboarding";
              const initials = (member.name || member.email || "A")
                .split(/[\s@.]+/)
                .filter(Boolean)
                .map((p) => p[0])
                .join("")
                .slice(0, 2)
                .toUpperCase();

              return (
                <div
                  key={member.id}
                  className={`p-5 rounded-2xl bg-[#090e1c] border flex items-center justify-between gap-4 ${
                    isCurrent
                      ? "border-cyan-400/45 shadow-[0_0_24px_rgba(34,211,238,0.12)]"
                      : "border-white/[0.08]"
                  }`}
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-500/30 to-indigo-500/40 border border-cyan-400/30 flex items-center justify-center text-sm font-extrabold text-white shrink-0">
                      {initials}
                    </div>
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-bold text-white truncate">
                          {displayName}
                        </h3>
                        {member.slot === 1 && (
                          <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded bg-indigo-500/25 text-indigo-200 border border-indigo-400/35">
                            Super Admin
                          </span>
                        )}
                        {isCurrent && (
                          <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-400/30">
                            You
                          </span>
                        )}
                        {member.needsOnboarding && (
                          <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-400/30">
                            Pending Setup
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-indigo-300 font-medium truncate">
                        {member.role || "Will set on first login"}
                      </p>
                      <p className="text-[11px] font-mono text-slate-400 flex items-center gap-1 truncate">
                        <Mail className="w-3 h-3 shrink-0" />
                        {member.email}
                      </p>
                      {member.phone && (
                        <p className="text-[11px] font-mono text-slate-400 flex items-center gap-1 truncate">
                          <Phone className="w-3 h-3 shrink-0 text-emerald-400/80" />
                          {member.phone}
                        </p>
                      )}
                      {(member.portfolio || member.github) && (
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          {member.portfolio && (
                            <a
                              href={member.portfolio}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[10px] font-mono text-cyan-300 hover:text-cyan-200 underline underline-offset-2"
                            >
                              <Globe className="w-3 h-3" />
                              Portfolio
                            </a>
                          )}
                          {member.github && (
                            <a
                              href={member.github}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[10px] font-mono text-indigo-300 hover:text-indigo-200 underline underline-offset-2"
                            >
                              <GithubIcon className="w-3 h-3" />
                              GitHub
                            </a>
                          )}
                        </div>
                      )}
                      <p className="text-[10px] font-mono text-slate-500 flex items-center gap-1">
                        <Clock className="w-3 h-3 shrink-0" />
                        Last login: {formatLastLogin(member.lastLoginAt)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="text-[10px] font-mono px-2.5 py-1 rounded-full bg-white/[0.05] text-slate-300 border border-white/[0.08]">
                      #{member.slot}
                    </span>
                    {isSlot1 && (
                      <button
                        type="button"
                        disabled={actionLoading}
                        onClick={() => openEditModal(member)}
                        className="p-2 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-400/20 text-cyan-300 cursor-pointer disabled:opacity-50"
                        title="Edit admin"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {isSlot1 && member.slot !== 1 && !isCurrent && (
                      <button
                        type="button"
                        disabled={actionLoading}
                        onClick={() => handleRemoveAdmin(member.id, displayName)}
                        className="p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-400/20 text-rose-300 cursor-pointer disabled:opacity-50"
                        title="Remove admin"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {!isSlot1 && (
            <div className="p-4 rounded-2xl bg-[#090e1c] border border-white/[0.08] flex items-center gap-2.5 text-xs text-slate-400">
              <Lock className="w-4 h-4 text-slate-500 shrink-0" />
              <span>
                Read-only view: only <strong className="text-white">Slot 1 (Super Admin)</strong> can add, edit, or delete admin accounts.
              </span>
            </div>
          )}

          {isSlot1 && teamAdmins.length < 4 && (
            <form
              onSubmit={handleAddAdmin}
              className="p-6 rounded-2xl bg-[#090e1c] border border-cyan-400/20 space-y-4"
            >
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Plus className="w-4 h-4 text-cyan-400" />
                  <span>Add Admin Account ({teamAdmins.length} / 4 used)</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Only email &amp; temporary password are required — they&apos;ll complete their details on first login.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <input
                  type="text"
                  placeholder="Full Name (optional)"
                  value={newAdminName}
                  onChange={(e) => setNewAdminName(e.target.value)}
                  className="px-3.5 py-2.5 rounded-xl bg-[#050811] border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
                <input
                  type="email"
                  placeholder="Email *"
                  value={newAdminEmail}
                  onChange={(e) => setNewAdminEmail(e.target.value)}
                  required
                  className="px-3.5 py-2.5 rounded-xl bg-[#050811] border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
                <input
                  type="text"
                  placeholder="Role (optional)"
                  value={newAdminRole}
                  onChange={(e) => setNewAdminRole(e.target.value)}
                  className="px-3.5 py-2.5 rounded-xl bg-[#050811] border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
                <input
                  type="password"
                  placeholder="Password (min 6) *"
                  value={newAdminPassword}
                  onChange={(e) => setNewAdminPassword(e.target.value)}
                  required
                  className="px-3.5 py-2.5 rounded-xl bg-[#050811] border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
                <input
                  type="tel"
                  placeholder="Contact No. (optional)"
                  value={newAdminPhone}
                  onChange={(e) => setNewAdminPhone(e.target.value)}
                  className="px-3.5 py-2.5 rounded-xl bg-[#050811] border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
                <input
                  type="text"
                  placeholder="Portfolio URL (optional)"
                  value={newAdminPortfolio}
                  onChange={(e) => setNewAdminPortfolio(e.target.value)}
                  className="px-3.5 py-2.5 rounded-xl bg-[#050811] border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
                <input
                  type="text"
                  placeholder="GitHub URL (optional)"
                  value={newAdminGithub}
                  onChange={(e) => setNewAdminGithub(e.target.value)}
                  className="px-3.5 py-2.5 rounded-xl bg-[#050811] border border-white/10 text-xs text-white sm:col-span-2 lg:col-span-2 focus:outline-none focus:border-cyan-400"
                />
              </div>
              <button
                type="submit"
                disabled={actionLoading}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 text-white text-xs font-semibold flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{actionLoading ? "Adding..." : "Add Admin to MongoDB"}</span>
              </button>
            </form>
          )}
        </div>
      )}

      {/* My Profile Tab */}
      {activeTab === "profile" && (
        <form
          onSubmit={handleSaveProfile}
          className="max-w-2xl p-6 rounded-2xl bg-[#090e1c] border border-white/[0.08] space-y-5"
        >
          <div>
            <h3 className="text-base font-bold text-white">Edit My Profile</h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Changes are saved directly to your document in the MongoDB <code className="font-mono text-cyan-300">admins</code> collection.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#050811] border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Role / Title
              </label>
              <input
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#050811] border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#050811] border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Contact Number
              </label>
              <input
                type="tel"
                placeholder="e.g. +91 9876543210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#050811] border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Portfolio URL
              </label>
              <input
                type="text"
                placeholder="https://yourportfolio.com"
                value={portfolio}
                onChange={(e) => setPortfolio(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#050811] border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                GitHub URL
              </label>
              <input
                type="text"
                placeholder="https://github.com/username"
                value={github}
                onChange={(e) => setGithub(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#050811] border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={actionLoading}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 text-white text-xs font-semibold flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{actionLoading ? "Saving..." : "Save Profile to MongoDB"}</span>
          </button>
        </form>
      )}

      {/* Security / Change Password Tab (Slot 1 ONLY) */}
      {activeTab === "security" && isSlot1 && (
        <form
          onSubmit={handleChangePassword}
          className="max-w-lg p-6 rounded-2xl bg-[#090e1c] border border-white/[0.08] space-y-5"
        >
          <div>
            <h3 className="text-base font-bold text-white">Change Password (Slot 1 Only)</h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Your new password is automatically hashed with bcrypt before being stored in MongoDB.
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Current Password
              </label>
              <div className="relative flex items-center">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5" />
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#050811] border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                New Password (min 6 characters)
              </label>
              <div className="relative flex items-center">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5" />
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#050811] border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Confirm New Password
              </label>
              <div className="relative flex items-center">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5" />
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#050811] border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={actionLoading}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 text-white text-xs font-semibold flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <Shield className="w-4 h-4" />
            <span>{actionLoading ? "Updating..." : "Update Password in DB"}</span>
          </button>
        </form>
      )}

      {/* Agency Preferences Tab */}
      {activeTab === "agency" && (
        <form
          onSubmit={handleSavePrefs}
          className="p-6 rounded-2xl bg-[#090e1c] border border-white/[0.08] space-y-5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Agency Name
              </label>
              <input
                type="text"
                value={prefs.agencyName}
                onChange={(e) => setPrefs({ ...prefs, agencyName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#050811] border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Default Currency
              </label>
              <input
                type="text"
                value={prefs.defaultCurrency}
                onChange={(e) => setPrefs({ ...prefs, defaultCurrency: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#050811] border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Support Email
              </label>
              <input
                type="email"
                value={prefs.supportEmail}
                onChange={(e) => setPrefs({ ...prefs, supportEmail: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#050811] border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Preview Domain
              </label>
              <input
                type="text"
                value={prefs.previewDomain}
                onChange={(e) => setPrefs({ ...prefs, previewDomain: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#050811] border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
              />
            </div>
          </div>

          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 text-white text-xs font-semibold flex items-center gap-2 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Save Preferences</span>
          </button>
        </form>
      )}

      {/* Edit Team Admin Modal (Slot 1 ONLY) */}
      {isSlot1 && editingMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <form
            onSubmit={handleUpdateTeamMember}
            className="relative max-w-md w-full bg-[#090e1c] border border-white/15 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
              <h3 className="text-lg font-extrabold text-white">
                Edit Admin #{editingMember.slot}
              </h3>
              <button
                type="button"
                onClick={() => setEditingMember(null)}
                className="p-1.5 rounded-xl bg-white/[0.05] text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Name</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#050811] border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Email</label>
                <input
                  type="email"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#050811] border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Role</label>
                <input
                  type="text"
                  value={editRole}
                  onChange={(e) => setEditRole(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#050811] border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Contact Number</label>
                <input
                  type="tel"
                  placeholder="+91 9876543210"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#050811] border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Portfolio URL</label>
                  <input
                    type="text"
                    placeholder="https://..."
                    value={editPortfolio}
                    onChange={(e) => setEditPortfolio(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#050811] border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">GitHub URL</label>
                  <input
                    type="text"
                    placeholder="github.com/..."
                    value={editGithub}
                    onChange={(e) => setEditGithub(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#050811] border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Reset Password (optional, min 6 chars)
                </label>
                <input
                  type="password"
                  placeholder="Leave blank to keep current"
                  value={editPassword}
                  onChange={(e) => setEditPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#050811] border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingMember(null)}
                className="px-4 py-2 rounded-xl bg-white/[0.05] text-slate-300 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={actionLoading}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                {actionLoading ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
