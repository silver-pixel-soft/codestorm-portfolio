import { createSlice, createAsyncThunk, type PayloadAction } from "@reduxjs/toolkit";
import axios from "axios";
import { mapBackendReviewToItem } from "../review/review.slice";
import { type ReviewItem } from "../../pages/review/reviewData";
import { type ProjectRequest, type ProjectStatus } from "../../pages/admin/adminData";

export interface AdminProfile {
  id: string;
  slot: number;
  name: string;
  email: string;
  phone?: string;
  portfolio?: string;
  github?: string;
  role: string;
  profileCompleted?: boolean;
  mustChangePassword?: boolean;
  needsOnboarding?: boolean;
  lastLoginAt?: string | null;
  createdAt?: string;
}

export interface AdminStats {
  enquiries: {
    total: number;
    pending: number;
    accepted: number;
    inDiscussion: number;
    rejected: number;
    totalPipelineValue: number;
    acceptedValue: number;
    serviceBreakdown: Record<string, number>;
  };
  reviews: {
    total: number;
    avgRating: number;
  };
  teamCount: number;
}

export interface CreateAdminEnquiryPayload {
  clientName: string;
  company?: string;
  email: string;
  phone?: string;
  serviceNeeded: string;
  budget: string;
  timeline?: string;
  description: string;
  estimatedValue?: number;
}

export interface UpdateAdminEnquiryPayload {
  id: string;
  status?: ProjectStatus;
  notes?: string;
  estimatedValue?: number;
  timeline?: string;
  company?: string;
  phone?: string;
}

export interface AdminState {
  admin: AdminProfile | null;
  teamAdmins: AdminProfile[];
  accessToken: string | null;
  isAuthenticated: boolean;
  authChecked: boolean;
  authLoading: boolean;
  authError: string | null;
  enquiries: ProjectRequest[];
  reviews: ReviewItem[];
  stats: AdminStats | null;
  dataLoading: boolean;
  actionLoading: boolean;
  dataError: string | null;
}

const API_BASE_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:8000";
const TOKEN_STORAGE_KEY = "codestorm_admin_token";

const getStoredToken = (): string | null => {
  try {
    return typeof window !== "undefined" ? sessionStorage.getItem(TOKEN_STORAGE_KEY) : null;
  } catch {
    return null;
  }
};

const setStoredToken = (token: string | null) => {
  try {
    if (typeof window === "undefined") return;
    if (token) {
      sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // ignore storage errors
  }
};

const getAuthConfig = (token?: string | null) => {
  const activeToken = token ?? getStoredToken();
  return {
    withCredentials: true,
    headers: activeToken ? { Authorization: `Bearer ${activeToken}` } : undefined,
  };
};

// Map backend Enquary document into ProjectRequest used by Dashboard UI
export const mapBackendEnquiryToRequest = (raw: any): ProjectRequest => {
  const fullName = `${raw?.firstName || ""} ${raw?.lastName || ""}`.trim() || "Client";
  const createdDate = raw?.createdAt ? new Date(raw.createdAt) : new Date();
  const formattedDate = !isNaN(createdDate.getTime())
    ? createdDate.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "Recently";

  const avatarSeed = encodeURIComponent(fullName);

  return {
    id: raw?._id || raw?.id || "",
    clientName: fullName,
    company: raw?.company || "Direct Inbound Lead",
    email: raw?.email || "",
    phone: raw?.phone || undefined,
    service: raw?.serviceNeeded || raw?.service || "General Inquiry",
    budget: String(raw?.budget || "Custom"),
    timeline: raw?.timeline || "2 - 4 Weeks",
    status: (raw?.status as ProjectStatus) || "pending",
    date: formattedDate,
    description: raw?.message || raw?.description || "",
    notes: raw?.notes || "",
    avatar: `https://api.dicebear.com/9.x/initials/svg?seed=${avatarSeed}&backgroundColor=0ea5e9,6366f1,3b82f6`,
    estimatedValue: Number(raw?.estimatedValue) || 0,
    acceptedBy:
      raw?.acceptedByAdmin?.email || raw?.acceptedByAdmin?.name
        ? {
            name: raw.acceptedByAdmin.name || raw.acceptedByAdmin.email,
            email: raw.acceptedByAdmin.email || "",
            role: raw.acceptedByAdmin.role || "Administrator",
            acceptedAt: raw.acceptedByAdmin.acceptedAt || null,
          }
        : undefined,
  };
};

const initialState: AdminState = {
  admin: null,
  teamAdmins: [],
  accessToken: getStoredToken(),
  isAuthenticated: false,
  authChecked: false,
  authLoading: false,
  authError: null,
  enquiries: [],
  reviews: [],
  stats: null,
  dataLoading: false,
  actionLoading: false,
  dataError: null,
};

// Check if initial first-admin setup is needed (0 admins in DB)
export const checkAdminSetupStatus = createAsyncThunk<
  { count: number; maxAdmins: number; needsSetup: boolean },
  void,
  { rejectValue: string }
>("admin/setupStatus", async (_, { rejectWithValue }) => {
  try {
    const res = await axios.get(`${API_BASE_URL}/api/v1/admin/setup-status`);
    return res.data?.data as { count: number; maxAdmins: number; needsSetup: boolean };
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.message || "Failed to check setup status.");
  }
});

// Create very first admin when DB is empty
export const setupFirstAdmin = createAsyncThunk<
  { admin: AdminProfile; accessToken: string; teamAdmins: AdminProfile[] },
  {
    name: string;
    email: string;
    password: string;
    role?: string;
    phone?: string;
    portfolio?: string;
    github?: string;
  },
  { rejectValue: string }
>("admin/setupFirst", async (payload, { rejectWithValue }) => {
  try {
    const res = await axios.post(`${API_BASE_URL}/api/v1/admin/setup`, payload, {
      withCredentials: true,
    });
    const data = res.data?.data;
    if (data?.accessToken) {
      setStoredToken(data.accessToken);
    }
    return {
      admin: data.admin as AdminProfile,
      accessToken: data.accessToken as string,
      teamAdmins: (data.teamAdmins || []) as AdminProfile[],
    };
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.message || "Failed to create admin account.");
  }
});

// Add another admin account (max 4 total; name & role optional for first-login onboarding)
export const addTeamAdmin = createAsyncThunk<
  AdminProfile[],
  {
    name?: string;
    email: string;
    password: string;
    role?: string;
    phone?: string;
    portfolio?: string;
    github?: string;
  },
  { rejectValue: string }
>("admin/addTeamAdmin", async (payload, { rejectWithValue }) => {
  try {
    const res = await axios.post(
      `${API_BASE_URL}/api/v1/admin/team`,
      payload,
      getAuthConfig()
    );
    return (res.data?.data?.teamAdmins || []) as AdminProfile[];
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.message || "Failed to add admin account.");
  }
});

// Update another admin account (Slot 1 only)
export const updateTeamAdmin = createAsyncThunk<
  { teamAdmins: AdminProfile[]; admin?: AdminProfile },
  {
    id: string;
    name?: string;
    email?: string;
    role?: string;
    phone?: string;
    portfolio?: string;
    github?: string;
    newPassword?: string;
  },
  { rejectValue: string }
>("admin/updateTeamAdmin", async ({ id, ...body }, { rejectWithValue }) => {
  try {
    const res = await axios.patch(
      `${API_BASE_URL}/api/v1/admin/team/${id}`,
      body,
      getAuthConfig()
    );
    return {
      teamAdmins: (res.data?.data?.teamAdmins || []) as AdminProfile[],
      admin: res.data?.data?.admin as AdminProfile | undefined,
    };
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.message || "Failed to update admin account.");
  }
});

// Remove another admin account (Slot 1 only)
export const removeTeamAdmin = createAsyncThunk<
  AdminProfile[],
  string,
  { rejectValue: string }
>("admin/removeTeamAdmin", async (id, { rejectWithValue }) => {
  try {
    const res = await axios.delete(
      `${API_BASE_URL}/api/v1/admin/team/${id}`,
      getAuthConfig()
    );
    return (res.data?.data?.teamAdmins || []) as AdminProfile[];
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.message || "Failed to remove admin account.");
  }
});

// Login against .env-backed admin credentials
export const adminLogin = createAsyncThunk<
  { admin: AdminProfile; accessToken: string; teamAdmins: AdminProfile[] },
  { email: string; password: string },
  { rejectValue: string }
>("admin/login", async (credentials, { rejectWithValue }) => {
  try {
    const res = await axios.post(
      `${API_BASE_URL}/api/v1/admin/login`,
      credentials,
      { withCredentials: true }
    );
    const data = res.data?.data;
    if (data?.accessToken) {
      setStoredToken(data.accessToken);
    }
    return {
      admin: data.admin as AdminProfile,
      accessToken: data.accessToken as string,
      teamAdmins: (data.teamAdmins || []) as AdminProfile[],
    };
  } catch (err: any) {
    return rejectWithValue(
      err.response?.data?.message || err.message || "Invalid admin credentials."
    );
  }
});

// Check current admin session on page load
export const checkAdminSession = createAsyncThunk<
  { admin: AdminProfile; teamAdmins: AdminProfile[] },
  void,
  { rejectValue: string }
>("admin/checkSession", async (_, { rejectWithValue }) => {
  try {
    const res = await axios.get(
      `${API_BASE_URL}/api/v1/admin/me`,
      getAuthConfig()
    );
    const data = res.data?.data;
    return {
      admin: data.admin as AdminProfile,
      teamAdmins: (data.teamAdmins || []) as AdminProfile[],
    };
  } catch (err: any) {
    setStoredToken(null);
    return rejectWithValue(err.response?.data?.message || "Session expired");
  }
});

// Logout
export const adminLogout = createAsyncThunk<void, void>(
  "admin/logout",
  async () => {
    try {
      await axios.post(
        `${API_BASE_URL}/api/v1/admin/logout`,
        {},
        getAuthConfig()
      );
    } catch {
      // Clear local session regardless
    } finally {
      setStoredToken(null);
    }
  }
);

// Fetch all enquiries from MongoDB
export const fetchAdminEnquiries = createAsyncThunk<
  ProjectRequest[],
  void,
  { rejectValue: string }
>("admin/fetchEnquiries", async (_, { rejectWithValue }) => {
  try {
    const res = await axios.get(
      `${API_BASE_URL}/api/v1/admin/enquiries`,
      getAuthConfig()
    );
    const rows = Array.isArray(res.data?.data) ? res.data.data : [];
    return rows.map(mapBackendEnquiryToRequest);
  } catch (err: any) {
    return rejectWithValue(
      err.response?.data?.message || "Failed to load enquiries from server."
    );
  }
});

// Create inbound enquiry from Admin Dashboard
export const createAdminEnquiry = createAsyncThunk<
  ProjectRequest,
  CreateAdminEnquiryPayload,
  { rejectValue: string }
>("admin/createEnquiry", async (payload, { rejectWithValue }) => {
  try {
    const res = await axios.post(
      `${API_BASE_URL}/api/v1/admin/enquiries`,
      payload,
      getAuthConfig()
    );
    return mapBackendEnquiryToRequest(res.data?.data);
  } catch (err: any) {
    return rejectWithValue(
      err.response?.data?.message || "Failed to create inquiry."
    );
  }
});

// Update enquiry status / notes / estimate
export const updateAdminEnquiry = createAsyncThunk<
  { request: ProjectRequest; message: string; emailSent?: boolean },
  UpdateAdminEnquiryPayload,
  { rejectValue: string }
>("admin/updateEnquiry", async ({ id, ...body }, { rejectWithValue }) => {
  try {
    const res = await axios.patch(
      `${API_BASE_URL}/api/v1/admin/enquiries/${id}`,
      body,
      getAuthConfig()
    );
    return {
      request: mapBackendEnquiryToRequest(res.data?.data),
      message: res.data?.message || "Enquiry updated successfully.",
      emailSent: res.data?.data?.emailSent,
    };
  } catch (err: any) {
    return rejectWithValue(
      err.response?.data?.message || "Failed to update inquiry."
    );
  }
});

// Delete enquiry
export const deleteAdminEnquiry = createAsyncThunk<
  string,
  string,
  { rejectValue: string }
>("admin/deleteEnquiry", async (id, { rejectWithValue }) => {
  try {
    await axios.delete(
      `${API_BASE_URL}/api/v1/admin/enquiries/${id}`,
      getAuthConfig()
    );
    return id;
  } catch (err: any) {
    return rejectWithValue(
      err.response?.data?.message || "Failed to delete inquiry."
    );
  }
});

// Fetch all reviews for moderation
export const fetchAdminReviews = createAsyncThunk<
  ReviewItem[],
  void,
  { rejectValue: string }
>("admin/fetchReviews", async (_, { rejectWithValue }) => {
  try {
    const res = await axios.get(
      `${API_BASE_URL}/api/v1/admin/reviews`,
      getAuthConfig()
    );
    const rows = Array.isArray(res.data?.data) ? res.data.data : [];
    return rows.map(mapBackendReviewToItem);
  } catch (err: any) {
    return rejectWithValue(
      err.response?.data?.message || "Failed to load reviews from server."
    );
  }
});

// Delete review
export const deleteAdminReview = createAsyncThunk<
  string,
  string,
  { rejectValue: string }
>("admin/deleteReview", async (id, { rejectWithValue }) => {
  try {
    await axios.delete(
      `${API_BASE_URL}/api/v1/admin/reviews/${id}`,
      getAuthConfig()
    );
    return id;
  } catch (err: any) {
    return rejectWithValue(
      err.response?.data?.message || "Failed to delete review."
    );
  }
});

// Update current admin profile in MongoDB
export const updateAdminProfile = createAsyncThunk<
  { admin: AdminProfile; teamAdmins: AdminProfile[] },
  {
    name: string;
    email: string;
    role: string;
    phone?: string;
    portfolio?: string;
    github?: string;
  },
  { rejectValue: string }
>("admin/updateProfile", async (payload, { rejectWithValue }) => {
  try {
    const res = await axios.patch(
      `${API_BASE_URL}/api/v1/admin/profile`,
      payload,
      getAuthConfig()
    );
    const data = res.data?.data;
    return {
      admin: data.admin as AdminProfile,
      teamAdmins: (data.teamAdmins || []) as AdminProfile[],
    };
  } catch (err: any) {
    return rejectWithValue(
      err.response?.data?.message || "Failed to update profile."
    );
  }
});

// Complete first-login onboarding (fill name, role & set permanent bcrypt-hashed password)
export const completeAdminOnboarding = createAsyncThunk<
  { admin: AdminProfile; teamAdmins: AdminProfile[] },
  {
    name: string;
    role: string;
    phone?: string;
    portfolio?: string;
    github?: string;
    currentPassword: string;
    newPassword: string;
  },
  { rejectValue: string }
>("admin/completeOnboarding", async (payload, { rejectWithValue }) => {
  try {
    const res = await axios.post(
      `${API_BASE_URL}/api/v1/admin/complete-onboarding`,
      payload,
      getAuthConfig()
    );
    const data = res.data?.data;
    return {
      admin: data.admin as AdminProfile,
      teamAdmins: (data.teamAdmins || []) as AdminProfile[],
    };
  } catch (err: any) {
    return rejectWithValue(
      err.response?.data?.message || "Failed to complete admin setup."
    );
  }
});

// Change current admin password in MongoDB (bcrypt-hashed)
export const changeAdminPassword = createAsyncThunk<
  { admin?: AdminProfile; teamAdmins?: AdminProfile[]; message: string },
  { currentPassword: string; newPassword: string },
  { rejectValue: string }
>("admin/changePassword", async (payload, { rejectWithValue }) => {
  try {
    const res = await axios.patch(
      `${API_BASE_URL}/api/v1/admin/password`,
      payload,
      getAuthConfig()
    );
    const data = res.data?.data;
    return {
      admin: data?.admin as AdminProfile | undefined,
      teamAdmins: data?.teamAdmins as AdminProfile[] | undefined,
      message: res.data?.message || "Password updated successfully.",
    };
  } catch (err: any) {
    return rejectWithValue(
      err.response?.data?.message || "Failed to update password."
    );
  }
});

// Fetch dashboard aggregated stats
export const fetchAdminStats = createAsyncThunk<
  AdminStats,
  void,
  { rejectValue: string }
>("admin/fetchStats", async (_, { rejectWithValue }) => {
  try {
    const res = await axios.get(
      `${API_BASE_URL}/api/v1/admin/stats`,
      getAuthConfig()
    );
    return res.data?.data as AdminStats;
  } catch (err: any) {
    return rejectWithValue(
      err.response?.data?.message || "Failed to load analytics."
    );
  }
});

export const adminSlice = createSlice({
  name: "admin",
  initialState,
  reducers: {
    clearAdminErrors: (state) => {
      state.authError = null;
      state.dataError = null;
    },
  },
  extraReducers: (builder) => {
    // Setup First Admin
    builder
      .addCase(setupFirstAdmin.pending, (state) => {
        state.authLoading = true;
        state.authError = null;
      })
      .addCase(setupFirstAdmin.fulfilled, (state, action) => {
        state.authLoading = false;
        state.isAuthenticated = true;
        state.authChecked = true;
        state.admin = action.payload.admin;
        state.accessToken = action.payload.accessToken;
        state.teamAdmins = action.payload.teamAdmins;
      })
      .addCase(setupFirstAdmin.rejected, (state, action) => {
        state.authLoading = false;
        state.authError = action.payload || "Failed to create admin account.";
      });

    // Add / Remove Team Admin
    builder
      .addCase(addTeamAdmin.pending, (state) => {
        state.actionLoading = true;
        state.dataError = null;
      })
      .addCase(addTeamAdmin.fulfilled, (state, action) => {
        state.actionLoading = false;
        state.teamAdmins = action.payload;
      })
      .addCase(addTeamAdmin.rejected, (state, action) => {
        state.actionLoading = false;
        state.dataError = action.payload || "Failed to add admin account.";
      })
      .addCase(updateTeamAdmin.pending, (state) => {
        state.actionLoading = true;
        state.dataError = null;
      })
      .addCase(updateTeamAdmin.fulfilled, (state, action) => {
        state.actionLoading = false;
        state.teamAdmins = action.payload.teamAdmins;
        if (action.payload.admin) {
          state.admin = action.payload.admin;
        }
      })
      .addCase(updateTeamAdmin.rejected, (state, action) => {
        state.actionLoading = false;
        state.dataError = action.payload || "Failed to update admin account.";
      })
      .addCase(removeTeamAdmin.pending, (state) => {
        state.actionLoading = true;
        state.dataError = null;
      })
      .addCase(removeTeamAdmin.fulfilled, (state, action) => {
        state.actionLoading = false;
        state.teamAdmins = action.payload;
      })
      .addCase(removeTeamAdmin.rejected, (state, action) => {
        state.actionLoading = false;
        state.dataError = action.payload || "Failed to remove admin account.";
      });

    // Login
    builder
      .addCase(adminLogin.pending, (state) => {
        state.authLoading = true;
        state.authError = null;
      })
      .addCase(adminLogin.fulfilled, (state, action) => {
        state.authLoading = false;
        state.isAuthenticated = true;
        state.authChecked = true;
        state.admin = action.payload.admin;
        state.accessToken = action.payload.accessToken;
        state.teamAdmins = action.payload.teamAdmins;
      })
      .addCase(adminLogin.rejected, (state, action) => {
        state.authLoading = false;
        state.isAuthenticated = false;
        state.authChecked = true;
        state.authError = action.payload || "Invalid credentials.";
      });

    // Check Session
    builder
      .addCase(checkAdminSession.pending, (state) => {
        state.authLoading = true;
      })
      .addCase(checkAdminSession.fulfilled, (state, action) => {
        state.authLoading = false;
        state.authChecked = true;
        state.isAuthenticated = true;
        state.admin = action.payload.admin;
        state.teamAdmins = action.payload.teamAdmins;
      })
      .addCase(checkAdminSession.rejected, (state) => {
        state.authLoading = false;
        state.authChecked = true;
        state.isAuthenticated = false;
        state.admin = null;
        state.accessToken = null;
      });

    // Logout
    builder.addCase(adminLogout.fulfilled, (state) => {
      state.admin = null;
      state.teamAdmins = [];
      state.accessToken = null;
      state.isAuthenticated = false;
      state.enquiries = [];
      state.reviews = [];
      state.stats = null;
    });

    // Fetch Enquiries
    builder
      .addCase(fetchAdminEnquiries.pending, (state) => {
        state.dataLoading = true;
        state.dataError = null;
      })
      .addCase(
        fetchAdminEnquiries.fulfilled,
        (state, action: PayloadAction<ProjectRequest[]>) => {
          state.dataLoading = false;
          state.enquiries = action.payload;
        }
      )
      .addCase(fetchAdminEnquiries.rejected, (state, action) => {
        state.dataLoading = false;
        state.dataError = action.payload || "Failed to load enquiries.";
      });

    // Create Enquiry
    builder
      .addCase(createAdminEnquiry.pending, (state) => {
        state.actionLoading = true;
        state.dataError = null;
      })
      .addCase(createAdminEnquiry.fulfilled, (state, action) => {
        state.actionLoading = false;
        state.enquiries = [action.payload, ...state.enquiries];
      })
      .addCase(createAdminEnquiry.rejected, (state, action) => {
        state.actionLoading = false;
        state.dataError = action.payload || "Failed to create inquiry.";
      });

    // Update Enquiry
    builder
      .addCase(updateAdminEnquiry.pending, (state) => {
        state.actionLoading = true;
        state.dataError = null;
      })
      .addCase(updateAdminEnquiry.fulfilled, (state, action) => {
        state.actionLoading = false;
        state.enquiries = state.enquiries.map((e) =>
          e.id === action.payload.request.id ? action.payload.request : e
        );
      })
      .addCase(updateAdminEnquiry.rejected, (state, action) => {
        state.actionLoading = false;
        state.dataError = action.payload || "Failed to update inquiry.";
      });

    // Delete Enquiry
    builder
      .addCase(deleteAdminEnquiry.pending, (state) => {
        state.actionLoading = true;
      })
      .addCase(deleteAdminEnquiry.fulfilled, (state, action) => {
        state.actionLoading = false;
        state.enquiries = state.enquiries.filter((e) => e.id !== action.payload);
      })
      .addCase(deleteAdminEnquiry.rejected, (state, action) => {
        state.actionLoading = false;
        state.dataError = action.payload || "Failed to delete inquiry.";
      });

    // Fetch Reviews
    builder
      .addCase(fetchAdminReviews.fulfilled, (state, action) => {
        state.reviews = action.payload;
      })
      .addCase(fetchAdminReviews.rejected, (state, action) => {
        state.dataError = action.payload || "Failed to load reviews.";
      });

    // Delete Review
    builder
      .addCase(deleteAdminReview.pending, (state) => {
        state.actionLoading = true;
      })
      .addCase(deleteAdminReview.fulfilled, (state, action) => {
        state.actionLoading = false;
        state.reviews = state.reviews.filter((r) => r.id !== action.payload);
      })
      .addCase(deleteAdminReview.rejected, (state, action) => {
        state.actionLoading = false;
        state.dataError = action.payload || "Failed to delete review.";
      });

    // Update Profile
    builder
      .addCase(updateAdminProfile.pending, (state) => {
        state.actionLoading = true;
        state.dataError = null;
      })
      .addCase(updateAdminProfile.fulfilled, (state, action) => {
        state.actionLoading = false;
        state.admin = action.payload.admin;
        state.teamAdmins = action.payload.teamAdmins;
      })
      .addCase(updateAdminProfile.rejected, (state, action) => {
        state.actionLoading = false;
        state.dataError = action.payload || "Failed to update profile.";
      });

    // Complete Onboarding
    builder
      .addCase(completeAdminOnboarding.pending, (state) => {
        state.actionLoading = true;
        state.dataError = null;
      })
      .addCase(completeAdminOnboarding.fulfilled, (state, action) => {
        state.actionLoading = false;
        state.admin = action.payload.admin;
        state.teamAdmins = action.payload.teamAdmins;
      })
      .addCase(completeAdminOnboarding.rejected, (state, action) => {
        state.actionLoading = false;
        state.dataError = action.payload || "Failed to complete admin setup.";
      });

    // Change Password
    builder
      .addCase(changeAdminPassword.pending, (state) => {
        state.actionLoading = true;
        state.dataError = null;
      })
      .addCase(changeAdminPassword.fulfilled, (state, action) => {
        state.actionLoading = false;
        if (action.payload.admin) {
          state.admin = action.payload.admin;
        } else if (state.admin) {
          state.admin.mustChangePassword = false;
        }
        if (action.payload.teamAdmins) {
          state.teamAdmins = action.payload.teamAdmins;
        }
      })
      .addCase(changeAdminPassword.rejected, (state, action) => {
        state.actionLoading = false;
        state.dataError = action.payload || "Failed to update password.";
      });

    // Fetch Stats
    builder.addCase(fetchAdminStats.fulfilled, (state, action) => {
      state.stats = action.payload;
    });
  },
});

export const { clearAdminErrors } = adminSlice.actions;
export default adminSlice.reducer;
