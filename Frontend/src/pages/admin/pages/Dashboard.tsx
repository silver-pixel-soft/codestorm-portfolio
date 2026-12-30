import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Inbox,
  CheckCircle2,
  Clock,
  DollarSign,
  Search,
  Mail,
  Phone,
  Calendar,
  ExternalLink,
  Plus,
  MessageSquare,
  LogOut,
  Settings as SettingsIcon,
  BarChart3,
  Check,
  X,
  FileText,
  Star,
  Send,
  Trash2,
  RefreshCw,
  AlertCircle,
  Loader2,
  Users,
} from "lucide-react";
import { type ProjectRequest, type ProjectStatus } from "../adminData";
import { Settings } from "./Settings";
import { useAppDispatch, useAppSelector } from "../../../app/hooks";
import {
  createAdminEnquiry,
  deleteAdminEnquiry,
  deleteAdminReview,
  fetchAdminEnquiries,
  fetchAdminReviews,
  fetchAdminStats,
  updateAdminEnquiry,
} from "../../../features/admin/admin.slice";

interface DashboardProps {
  onLogout: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onLogout }) => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const {
    admin,
    teamAdmins,
    enquiries: requests,
    reviews,
    dataLoading,
    actionLoading,
    dataError,
  } = useAppSelector((state) => state.admin);

  const [activeTab, setActiveTab] = useState<
    "requests" | "analytics" | "reviews" | "settings"
  >("requests");

  const [selectedStatus, setSelectedStatus] = useState<string>("all");
  const [selectedService, setSelectedService] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Modals & toast
  const [selectedRequest, setSelectedRequest] = useState<ProjectRequest | null>(null);
  const [showNewLeadModal, setShowNewLeadModal] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // New Lead Form state
  const [newClientName, setNewClientName] = useState("");
  const [newCompany, setNewCompany] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newService, setNewService] = useState("Web Development");
  const [newBudget, setNewBudget] = useState("₹25,000 - ₹35,000");
  const [newEstimatedValue, setNewEstimatedValue] = useState("30000");
  const [newTimeline, setNewTimeline] = useState("4 - 6 Weeks");
  const [newDescription, setNewDescription] = useState("");

  // Notes editor inside modal
  const [modalNotes, setModalNotes] = useState("");

  const refreshAll = () => {
    dispatch(fetchAdminEnquiries());
    dispatch(fetchAdminReviews());
    dispatch(fetchAdminStats());
  };

  useEffect(() => {
    refreshAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch]);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleUpdateStatus = async (id: string, newStatus: ProjectStatus) => {
    const result = await dispatch(updateAdminEnquiry({ id, status: newStatus }));
    if (updateAdminEnquiry.fulfilled.match(result)) {
      if (selectedRequest && selectedRequest.id === id) {
        setSelectedRequest(result.payload.request);
      }
      dispatch(fetchAdminStats());
      triggerToast(result.payload.message);
    } else {
      triggerToast(String(result.payload || "Failed to update status."));
    }
  };

  const handleSaveNotes = async (id: string) => {
    const result = await dispatch(updateAdminEnquiry({ id, notes: modalNotes }));
    if (updateAdminEnquiry.fulfilled.match(result)) {
      setSelectedRequest(result.payload.request);
      triggerToast("Internal notes saved to MongoDB.");
    } else {
      triggerToast(String(result.payload || "Failed to save notes."));
    }
  };

  const handleDeleteEnquiry = async (id: string, clientName: string) => {
    if (!window.confirm(`Delete inquiry from "${clientName}" permanently?`)) return;
    const result = await dispatch(deleteAdminEnquiry(id));
    if (deleteAdminEnquiry.fulfilled.match(result)) {
      if (selectedRequest?.id === id) setSelectedRequest(null);
      dispatch(fetchAdminStats());
      triggerToast("Inquiry deleted permanently.");
    } else {
      triggerToast(String(result.payload || "Failed to delete inquiry."));
    }
  };

  const handleDeleteReview = async (id: string, author: string) => {
    if (!window.confirm(`Delete review by "${author}" permanently?`)) return;
    const result = await dispatch(deleteAdminReview(id));
    if (deleteAdminReview.fulfilled.match(result)) {
      dispatch(fetchAdminStats());
      triggerToast("Review removed from database.");
    } else {
      triggerToast(String(result.payload || "Failed to delete review."));
    }
  };

  const handleCreateLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClientName.trim() || !newEmail.trim() || !newDescription.trim()) return;

    const result = await dispatch(
      createAdminEnquiry({
        clientName: newClientName.trim(),
        company: newCompany.trim() || "Independent / Startup",
        email: newEmail.trim(),
        phone: newPhone.trim() || undefined,
        serviceNeeded: newService,
        budget: newBudget,
        timeline: newTimeline,
        description: newDescription.trim(),
        estimatedValue: Number(newEstimatedValue) || 0,
      })
    );

    if (createAdminEnquiry.fulfilled.match(result)) {
      setShowNewLeadModal(false);
      dispatch(fetchAdminStats());
      triggerToast(`New inquiry from ${newClientName} saved to MongoDB!`);
      setNewClientName("");
      setNewCompany("");
      setNewEmail("");
      setNewPhone("");
      setNewDescription("");
    } else {
      triggerToast(String(result.payload || "Failed to create inquiry."));
    }
  };

  // Aggregated metrics from live enquiries
  const stats = useMemo(() => {
    const total = requests.length;
    const pending = requests.filter((r) => r.status === "pending").length;
    const accepted = requests.filter((r) => r.status === "accepted").length;
    const inDiscussion = requests.filter((r) => r.status === "in-discussion").length;
    const rejected = requests.filter((r) => r.status === "rejected").length;
    const totalPipelineValue = requests.reduce(
      (acc, curr) => acc + (curr.estimatedValue || 0),
      0
    );
    const acceptedValue = requests
      .filter((r) => r.status === "accepted")
      .reduce((acc, curr) => acc + (curr.estimatedValue || 0), 0);

    const byService: Record<string, number> = {};
    for (const r of requests) {
      byService[r.service] = (byService[r.service] || 0) + 1;
    }

    const avgRating =
      reviews.length > 0
        ? (
            reviews.reduce((sum, r) => sum + (Number(r.rating) || 5), 0) /
            reviews.length
          ).toFixed(1)
        : "5.0";

    return {
      total,
      pending,
      accepted,
      inDiscussion,
      rejected,
      totalPipelineValue,
      acceptedValue,
      byService,
      avgRating,
    };
  }, [requests, reviews]);

  const serviceOptions = useMemo(() => {
    const unique = new Set<string>([
      "Web Development",
      "AI & Agents",
      "UI/UX Design",
      "Enterprise Systems",
      "Mobile Apps",
      ...requests.map((r) => r.service),
    ]);
    return Array.from(unique);
  }, [requests]);

  const filteredRequests = useMemo(() => {
    return requests.filter((r) => {
      if (selectedStatus !== "all" && r.status !== selectedStatus) return false;
      if (selectedService !== "all" && r.service !== selectedService) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          r.clientName.toLowerCase().includes(q) ||
          r.company.toLowerCase().includes(q) ||
          r.email.toLowerCase().includes(q) ||
          r.service.toLowerCase().includes(q) ||
          r.description.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [requests, selectedStatus, selectedService, searchQuery]);

  const formatCurrency = (val: number) =>
    val >= 1000 ? `₹${(val / 1000).toFixed(val % 1000 === 0 ? 0 : 1)}k` : `₹${val}`;

  const adminInitials = (admin?.name || "A")
    .split(/\s+/)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen bg-[#040711] text-white w-full relative">
      {/* Ambient lighting */}
      <div className="absolute top-0 right-1/4 w-[700px] h-[300px] bg-indigo-600/[0.08] rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute top-96 left-10 w-[500px] h-[500px] bg-cyan-500/[0.05] rounded-full blur-[140px] pointer-events-none" />

      {/* Toast */}
      {toastMessage && (
        <div className="fixed top-24 right-6 z-50 p-4 rounded-2xl bg-[#0a1428]/95 border border-cyan-400/40 text-white text-xs flex items-center gap-3 shadow-[0_0_30px_rgba(34,211,238,0.28)] backdrop-blur-xl">
          <CheckCircle2 className="w-5 h-5 text-cyan-400 shrink-0" />
          <span className="font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* ================= TOP ADMIN BAR ================= */}
      <header className="sticky top-0 z-40 bg-[#070c18]/92 backdrop-blur-xl border-b border-white/[0.08]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          <div
            onClick={() => navigate("/")}
            className="flex items-center gap-3 cursor-pointer group shrink-0"
            title="Return to Public Portfolio"
          >
            <div className="relative flex h-9 w-9 items-center justify-center">
              <div className="absolute inset-0 bg-cyan-500/25 rounded-full blur-sm opacity-70 group-hover:opacity-100 transition-opacity" />
              <img
                src="/codestorm-logo.png"
                alt="CodeStorm Logo"
                className="relative h-9 w-9 object-contain"
              />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-extrabold text-white tracking-tight">
                CodeStorm
              </span>
              <span className="text-[9px] uppercase tracking-widest text-cyan-400 font-mono font-bold flex items-center gap-1">
                <span>Admin Cockpit</span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              </span>
            </div>
          </div>

          <div className="hidden md:flex items-center relative flex-1 max-w-md mx-4">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5" />
            <input
              type="text"
              placeholder="Search client, email, company, or message..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#0d1426] border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 transition-all"
            />
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <button
              onClick={refreshAll}
              disabled={dataLoading}
              className="p-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.1] border border-white/10 text-slate-300 hover:text-cyan-300 transition-colors cursor-pointer disabled:opacity-50"
              title="Refresh live data"
            >
              <RefreshCw className={`w-4 h-4 ${dataLoading ? "animate-spin text-cyan-400" : ""}`} />
            </button>

            <button
              onClick={() => setShowNewLeadModal(true)}
              className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 text-white text-xs font-semibold flex items-center gap-1.5 shadow-md hover:scale-105 active:scale-95 transition-all cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Add Request</span>
            </button>

            <div className="flex items-center gap-2.5 pl-2 border-l border-white/10">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-cyan-500 to-indigo-600 flex items-center justify-center text-[11px] font-bold text-white border border-cyan-300/40 shrink-0">
                {adminInitials}
              </div>
              <div className="hidden lg:flex flex-col text-left">
                <span className="text-xs font-bold text-white leading-tight">
                  {admin?.name || "Admin"}
                </span>
                <span className="text-[10px] text-cyan-300 font-mono">
                  {admin?.role || "Administrator"} • #{admin?.slot || 1}
                </span>
              </div>
              <button
                onClick={onLogout}
                className="p-2 rounded-xl bg-white/[0.04] hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 border border-white/10 transition-colors cursor-pointer"
                title="Log Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* ================= SUB-NAVIGATION TABS ================= */}
      <div className="border-b border-white/[0.08] bg-[#090e1c]/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-2 overflow-x-auto py-2.5">
          {[
            {
              id: "requests",
              label: "Enquiries & Proposals",
              icon: Inbox,
              badge: stats.pending > 0 ? stats.pending : undefined,
            },
            { id: "analytics", label: "Pipeline & Analytics", icon: BarChart3 },
            { id: "reviews", label: "Reviews Moderation", icon: Star, badge: reviews.length },
            { id: "settings", label: "Settings & Team", icon: SettingsIcon, badge: teamAdmins.length || 4 },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                  isActive
                    ? "bg-gradient-to-r from-cyan-500/25 to-indigo-500/25 text-cyan-200 border border-cyan-400/40"
                    : "text-slate-400 hover:text-white hover:bg-white/[0.04] border border-transparent"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
                {tab.badge !== undefined && (
                  <span
                    className={`text-[10px] font-mono px-2 py-0.2 rounded-full font-bold ${
                      isActive
                        ? "bg-cyan-400/20 text-cyan-200"
                        : "bg-white/[0.06] text-slate-300"
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* ================= MAIN CONTENT ================= */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
        {dataError && (
          <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-400/30 text-rose-300 text-xs flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{dataError}</span>
          </div>
        )}

        {/* ================= TAB 1: ENQUIRIES ================= */}
        {activeTab === "requests" && (
          <div className="space-y-8">
            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              <div className="p-5 rounded-2xl bg-[#090e1c] border border-white/[0.08]">
                <div className="flex items-center justify-between text-slate-400 mb-2">
                  <span className="text-xs font-semibold">Total Enquiries</span>
                  <Inbox className="w-4 h-4 text-cyan-400" />
                </div>
                <div className="text-3xl font-extrabold text-white">{stats.total}</div>
                <span className="text-[11px] font-mono text-cyan-300 mt-1 block">
                  Live from MongoDB
                </span>
              </div>

              <div className="p-5 rounded-2xl bg-[#090e1c] border border-amber-400/30">
                <div className="flex items-center justify-between text-amber-300 mb-2">
                  <span className="text-xs font-semibold">Pending Review</span>
                  <Clock className="w-4 h-4 text-amber-400" />
                </div>
                <div className="text-3xl font-extrabold text-amber-400">{stats.pending}</div>
                <span className="text-[11px] font-mono text-amber-200/80 mt-1 block">
                  Awaiting response
                </span>
              </div>

              <div className="p-5 rounded-2xl bg-[#090e1c] border border-emerald-400/30">
                <div className="flex items-center justify-between text-emerald-300 mb-2">
                  <span className="text-xs font-semibold">Accepted Projects</span>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="text-3xl font-extrabold text-emerald-400">{stats.accepted}</div>
                <span className="text-[11px] font-mono text-emerald-200/80 mt-1 block">
                  {formatCurrency(stats.acceptedValue)} Accepted
                </span>
              </div>

              <div className="p-5 rounded-2xl bg-[#090e1c] border border-indigo-400/30">
                <div className="flex items-center justify-between text-indigo-300 mb-2">
                  <span className="text-xs font-semibold">Pipeline Estimate</span>
                  <DollarSign className="w-4 h-4 text-indigo-400" />
                </div>
                <div className="text-3xl font-extrabold text-white">
                  {formatCurrency(stats.totalPipelineValue)}
                </div>
                <span className="text-[11px] font-mono text-indigo-300 mt-1 block">
                  All active proposals
                </span>
              </div>
            </div>

            {/* Filters */}
            <div className="p-4 rounded-2xl bg-[#090e1c] border border-white/[0.08] flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-1.5 w-full md:w-auto">
                {[
                  { id: "all", label: "All" },
                  { id: "pending", label: "Pending", badge: stats.pending },
                  { id: "accepted", label: "Accepted", badge: stats.accepted },
                  { id: "in-discussion", label: "In Discussion", badge: stats.inDiscussion },
                  { id: "rejected", label: "Declined" },
                ].map((st) => (
                  <button
                    key={st.id}
                    onClick={() => setSelectedStatus(st.id)}
                    className={`text-xs px-3 py-1.5 rounded-lg font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                      selectedStatus === st.id
                        ? "bg-cyan-500/20 text-cyan-200 border border-cyan-400/40"
                        : "bg-[#050811] text-slate-400 hover:text-white border border-white/[0.06]"
                    }`}
                  >
                    <span>{st.label}</span>
                    {st.badge !== undefined && st.badge > 0 && (
                      <span className="text-[10px] font-mono opacity-80">({st.badge})</span>
                    )}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2 w-full md:w-auto">
                <span className="text-xs text-slate-400 whitespace-nowrap">Service:</span>
                <select
                  value={selectedService}
                  onChange={(e) => setSelectedService(e.target.value)}
                  className="px-3 py-1.5 rounded-xl bg-[#050811] border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
                >
                  <option value="all">All Services</option>
                  {serviceOptions.map((svc) => (
                    <option key={svc} value={svc}>
                      {svc}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Loading / Empty / List */}
            {dataLoading && requests.length === 0 ? (
              <div className="p-16 rounded-3xl bg-[#090e1c] border border-white/[0.08] flex flex-col items-center gap-3 text-cyan-300 text-xs font-mono">
                <Loader2 className="w-6 h-6 animate-spin" />
                <span>Loading enquiries from MongoDB...</span>
              </div>
            ) : filteredRequests.length === 0 ? (
              <div className="p-16 rounded-3xl bg-[#090e1c] border border-white/[0.08] text-center space-y-3">
                <Inbox className="w-12 h-12 text-slate-600 mx-auto" />
                <h3 className="text-lg font-bold text-white">No enquiries found</h3>
                <p className="text-xs text-slate-400">
                  {requests.length === 0
                    ? "New submissions from the website contact form will appear here automatically."
                    : "Try clearing your search or choosing another filter."}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {filteredRequests.map((req) => {
                  const statusBadge =
                    req.status === "accepted"
                      ? "bg-emerald-500/15 text-emerald-300 border-emerald-400/30"
                      : req.status === "in-discussion"
                      ? "bg-cyan-500/15 text-cyan-300 border-cyan-400/30"
                      : req.status === "rejected"
                      ? "bg-rose-500/15 text-rose-300 border-rose-400/30"
                      : "bg-amber-500/15 text-amber-300 border-amber-400/30";

                  return (
                    <div
                      key={req.id}
                      className="p-6 rounded-2xl bg-[#090e1c] border border-white/[0.08] hover:border-cyan-400/35 transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-6"
                    >
                      <div className="space-y-3 flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-3">
                          <img
                            src={req.avatar}
                            alt={req.clientName}
                            className="w-10 h-10 rounded-full object-cover border border-white/15 shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <h4 className="text-sm font-bold text-white truncate">
                                {req.clientName}
                              </h4>
                              <span
                                className={`text-[10px] font-mono uppercase font-bold px-2 py-0.5 rounded-full border ${statusBadge}`}
                              >
                                {req.status}
                              </span>
                            </div>
                            <p className="text-xs text-slate-400 truncate">
                              {req.company} • {req.email}
                            </p>
                          </div>
                        </div>

                        <p className="text-xs sm:text-sm text-slate-300 line-clamp-2">
                          {req.description}
                        </p>

                        <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono text-slate-400">
                          <span className="px-2.5 py-0.5 rounded-md bg-white/[0.05] text-cyan-300 border border-white/[0.06]">
                            {req.service}
                          </span>
                          <span className="text-emerald-300">{req.budget}</span>
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {req.date}
                          </span>
                          {req.notes && (
                            <span className="flex items-center gap-1 text-indigo-300">
                              <FileText className="w-3 h-3" />
                              Has Notes
                            </span>
                          )}
                          {req.status === "accepted" && req.acceptedBy && (
                            <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-400/25 text-emerald-300">
                              <CheckCircle2 className="w-3 h-3" />
                              Accepted by {req.acceptedBy.name}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {req.status !== "accepted" && (
                          <button
                            disabled={actionLoading}
                            onClick={() => handleUpdateStatus(req.id, "accepted")}
                            className="px-3 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/30 text-emerald-300 text-xs font-semibold flex items-center gap-1 cursor-pointer disabled:opacity-50"
                          >
                            <Check className="w-3.5 h-3.5" />
                            Accept
                          </button>
                        )}
                        {req.status !== "in-discussion" && req.status !== "accepted" && (
                          <button
                            disabled={actionLoading}
                            onClick={() => handleUpdateStatus(req.id, "in-discussion")}
                            className="px-3 py-1.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/30 text-cyan-300 text-xs font-semibold flex items-center gap-1 cursor-pointer disabled:opacity-50"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                            Discuss
                          </button>
                        )}
                        <button
                          onClick={() => {
                            setSelectedRequest(req);
                            setModalNotes(req.notes || "");
                          }}
                          className="px-3 py-1.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-white text-xs font-semibold cursor-pointer"
                        >
                          Details
                        </button>
                        <button
                          disabled={actionLoading}
                          onClick={() => handleDeleteEnquiry(req.id, req.clientName)}
                          className="p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-400/20 text-rose-300 cursor-pointer disabled:opacity-50"
                          title="Delete enquiry"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ================= TAB 2: ANALYTICS ================= */}
        {activeTab === "analytics" && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-extrabold text-white">Pipeline & Analytics</h2>
              <p className="text-xs text-slate-400 mt-1">
                Real-time breakdown computed directly from MongoDB enquiries and reviews.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-6 rounded-2xl bg-[#090e1c] border border-white/[0.08]">
                <div className="text-xs text-slate-400 mb-1">Average Review Score</div>
                <div className="text-4xl font-black text-amber-400 flex items-center gap-2">
                  <Star className="w-7 h-7 fill-amber-400" />
                  {stats.avgRating} / 5.0
                </div>
                <div className="text-xs font-mono text-slate-400 mt-2">
                  Across {reviews.length} published review{reviews.length === 1 ? "" : "s"}
                </div>
              </div>

              <div className="p-6 rounded-2xl bg-[#090e1c] border border-white/[0.08]">
                <div className="text-xs text-slate-400 mb-1">Acceptance Rate</div>
                <div className="text-4xl font-black text-emerald-400">
                  {stats.total > 0 ? `${Math.round((stats.accepted / stats.total) * 100)}%` : "0%"}
                </div>
                <div className="text-xs font-mono text-slate-400 mt-2">
                  {stats.accepted} accepted of {stats.total} enquiries
                </div>
              </div>

              <div className="p-6 rounded-2xl bg-[#090e1c] border border-white/[0.08]">
                <div className="text-xs text-slate-400 mb-1">Configured Admin Team</div>
                <div className="text-4xl font-black text-cyan-400 flex items-center gap-2">
                  <Users className="w-7 h-7" />
                  {teamAdmins.length || 4}
                </div>
                <div className="text-xs font-mono text-slate-400 mt-2">
                  Managed via Backend .env
                </div>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-[#090e1c] border border-white/[0.08] space-y-4">
              <h3 className="text-base font-bold text-white">Enquiries by Service</h3>
              {Object.keys(stats.byService).length === 0 ? (
                <p className="text-xs text-slate-400">No enquiry data available yet.</p>
              ) : (
                <div className="space-y-3">
                  {Object.entries(stats.byService)
                    .sort((a, b) => b[1] - a[1])
                    .map(([svc, count]) => {
                      const pct = stats.total > 0 ? Math.round((count / stats.total) * 100) : 0;
                      return (
                        <div key={svc} className="space-y-1">
                          <div className="flex justify-between text-xs">
                            <span className="text-slate-200 font-medium">{svc}</span>
                            <span className="font-mono text-cyan-300">
                              {count} ({pct}%)
                            </span>
                          </div>
                          <div className="h-2 rounded-full bg-white/[0.06] overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-cyan-400 to-indigo-500 rounded-full transition-all duration-500"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ================= TAB 3: REVIEWS MODERATION ================= */}
        {activeTab === "reviews" && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-extrabold text-white">Client Reviews Moderation</h2>
                <p className="text-xs text-slate-400 mt-1">
                  Manage live client testimonials stored in MongoDB.
                </p>
              </div>
              <button
                onClick={() => navigate("/user/review")}
                className="px-4 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-xs font-semibold text-slate-300 hover:text-white flex items-center gap-1.5 cursor-pointer w-fit"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Open Public Wall of Love</span>
              </button>
            </div>

            {reviews.length === 0 ? (
              <div className="p-16 rounded-3xl bg-[#090e1c] border border-white/[0.08] text-center text-xs text-slate-400">
                No reviews found in the database yet.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="p-6 rounded-2xl bg-[#090e1c] border border-white/[0.08] space-y-4 flex flex-col justify-between"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`w-3.5 h-3.5 ${
                                i < rev.rating
                                  ? "fill-amber-400 text-amber-400"
                                  : "text-slate-700"
                              }`}
                            />
                          ))}
                        </div>
                        <button
                          disabled={actionLoading}
                          onClick={() => handleDeleteReview(rev.id, rev.author)}
                          className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-400/20 text-rose-300 cursor-pointer disabled:opacity-50"
                          title="Delete review"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <h4 className="text-sm font-bold text-white">{rev.title}</h4>
                      <p className="text-xs text-slate-300 italic">&ldquo;{rev.quote}&rdquo;</p>
                      {rev.tags && rev.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 pt-1">
                          {rev.tags.map((t, i) => (
                            <span
                              key={i}
                              className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/[0.05] text-cyan-300 border border-white/[0.06]"
                            >
                              {t}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="pt-4 border-t border-white/[0.08] flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={rev.avatar}
                          alt={rev.author}
                          className="w-8 h-8 rounded-full object-cover border border-white/10"
                        />
                        <div>
                          <div className="text-xs font-bold text-white">{rev.author}</div>
                          <div className="text-[10px] text-slate-400">
                            {rev.role} • {rev.company}
                          </div>
                        </div>
                      </div>
                      <span className="text-[11px] font-mono text-slate-500">{rev.date}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ================= TAB 4: SETTINGS & TEAM ================= */}
        {activeTab === "settings" && <Settings />}
      </main>

      {/* ================= ENQUIRY DETAIL MODAL ================= */}
      {selectedRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="relative max-w-2xl w-full bg-[#090e1c] border border-white/15 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between border-b border-white/[0.08] pb-4">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-widest text-cyan-400">
                  Enquiry Details
                </span>
                <h3 className="text-xl font-extrabold text-white mt-0.5">
                  {selectedRequest.clientName} • {selectedRequest.company}
                </h3>
              </div>
              <button
                onClick={() => setSelectedRequest(null)}
                className="p-1.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 rounded-xl bg-[#050811] border border-white/[0.06]">
                <span className="text-[10px] font-mono text-slate-400 block">Service</span>
                <span className="text-xs font-bold text-white">{selectedRequest.service}</span>
              </div>
              <div className="p-3 rounded-xl bg-[#050811] border border-white/[0.06]">
                <span className="text-[10px] font-mono text-slate-400 block">Budget</span>
                <span className="text-xs font-bold text-cyan-400">{selectedRequest.budget}</span>
              </div>
              <div className="p-3 rounded-xl bg-[#050811] border border-white/[0.06]">
                <span className="text-[10px] font-mono text-slate-400 block">Timeline</span>
                <span className="text-xs font-bold text-white">{selectedRequest.timeline}</span>
              </div>
              <div className="p-3 rounded-xl bg-[#050811] border border-white/[0.06]">
                <span className="text-[10px] font-mono text-slate-400 block">Status</span>
                <span className="text-xs font-bold uppercase text-amber-400">
                  {selectedRequest.status}
                </span>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#050811] border border-white/[0.06] flex flex-wrap gap-4 text-xs">
              <a
                href={`mailto:${selectedRequest.email}`}
                className="text-cyan-400 hover:underline flex items-center gap-1.5"
              >
                <Mail className="w-3.5 h-3.5" />
                {selectedRequest.email}
              </a>
              {selectedRequest.phone && (
                <a
                  href={`tel:${selectedRequest.phone}`}
                  className="text-emerald-400 hover:underline flex items-center gap-1.5"
                >
                  <Phone className="w-3.5 h-3.5" />
                  {selectedRequest.phone}
                </a>
              )}
              {selectedRequest.status === "accepted" && selectedRequest.acceptedBy && (
                <span className="text-emerald-300 font-mono flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Accepted by {selectedRequest.acceptedBy.name} ({selectedRequest.acceptedBy.role})
                </span>
              )}
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase font-mono text-slate-400">
                Client Message
              </h4>
              <p className="text-sm text-slate-200 leading-relaxed p-4 rounded-xl bg-[#050811] border border-white/[0.06]">
                {selectedRequest.description}
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase font-mono text-slate-400">
                Internal Admin Notes
              </h4>
              <textarea
                rows={3}
                value={modalNotes}
                onChange={(e) => setModalNotes(e.target.value)}
                placeholder="Add call notes, pricing decisions, or next steps..."
                className="w-full p-3 rounded-xl bg-[#050811] border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
              />
              <button
                disabled={actionLoading}
                onClick={() => handleSaveNotes(selectedRequest.id)}
                className="px-4 py-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/30 text-cyan-200 text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                Save Notes
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/[0.08]">
              <div className="flex flex-wrap gap-2">
                {selectedRequest.status !== "accepted" && (
                  <button
                    onClick={() => handleUpdateStatus(selectedRequest.id, "accepted")}
                    className="px-4 py-2 rounded-full bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/30 text-emerald-300 text-xs font-semibold cursor-pointer"
                  >
                    Accept Project
                  </button>
                )}
                {selectedRequest.status !== "rejected" && (
                  <button
                    onClick={() => handleUpdateStatus(selectedRequest.id, "rejected")}
                    className="px-4 py-2 rounded-full bg-rose-500/10 hover:bg-rose-500/20 border border-rose-400/25 text-rose-300 text-xs font-semibold cursor-pointer"
                  >
                    Decline
                  </button>
                )}
              </div>

              <a
                href={`mailto:${selectedRequest.email}?subject=CodeStorm Proposal: ${encodeURIComponent(selectedRequest.company)}`}
                className="px-4 py-2 rounded-full bg-gradient-to-r from-cyan-500 to-indigo-600 text-white text-xs font-semibold flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Email Client</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* ================= ADD NEW LEAD MODAL ================= */}
      {showNewLeadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <form
            onSubmit={handleCreateLead}
            className="relative max-w-lg w-full bg-[#090e1c] border border-white/15 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
              <h3 className="text-lg font-extrabold text-white">Add Inbound Request</h3>
              <button
                type="button"
                onClick={() => setShowNewLeadModal(false)}
                className="p-1.5 rounded-xl bg-white/[0.05] text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="Client Name *"
                value={newClientName}
                onChange={(e) => setNewClientName(e.target.value)}
                required
                className="px-3.5 py-2.5 rounded-xl bg-[#050811] border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
              />
              <input
                type="text"
                placeholder="Company"
                value={newCompany}
                onChange={(e) => setNewCompany(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl bg-[#050811] border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
              />
              <input
                type="email"
                placeholder="Email *"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                required
                className="px-3.5 py-2.5 rounded-xl bg-[#050811] border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
              />
              <input
                type="text"
                placeholder="Phone (optional)"
                value={newPhone}
                onChange={(e) => setNewPhone(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl bg-[#050811] border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
              />
              <select
                value={newService}
                onChange={(e) => setNewService(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl bg-[#050811] border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
              >
                <option value="Web Development">Web Development</option>
                <option value="AI & Agents">AI & Agents</option>
                <option value="UI/UX Design">UI/UX Design</option>
                <option value="Enterprise Systems">Enterprise Systems</option>
                <option value="Mobile Apps">Mobile Apps</option>
              </select>
              <input
                type="text"
                placeholder="Budget (e.g. ₹25,000 - ₹35,000)"
                value={newBudget}
                onChange={(e) => setNewBudget(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl bg-[#050811] border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
              />
              <input
                type="number"
                placeholder="Estimated Value"
                value={newEstimatedValue}
                onChange={(e) => setNewEstimatedValue(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl bg-[#050811] border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
              />
              <input
                type="text"
                placeholder="Timeline (e.g. 4 - 6 Weeks)"
                value={newTimeline}
                onChange={(e) => setNewTimeline(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl bg-[#050811] border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
              />
            </div>

            <textarea
              rows={4}
              placeholder="Project description & scope *"
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
              required
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#050811] border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
            />

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowNewLeadModal(false)}
                className="px-4 py-2 rounded-xl bg-white/[0.05] text-slate-300 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={actionLoading}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                {actionLoading ? "Saving..." : "Save to Database"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
