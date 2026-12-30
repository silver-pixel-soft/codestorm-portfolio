import mongoose from "mongoose";
import { type Request, type Response } from "express";
import { asyncHandler } from "../utils/asyncHandler.ts";
import { ApiError } from "../utils/ApiError.ts";
import { ApiResponse } from "../utils/ApiResponse.ts";
import { Admin } from "../models/admin.model.ts";
import { Enquary, type EnquiryStatus } from "../models/enquari.model.ts";
import { Review } from "../models/review.model.ts";
import { sendAcceptanceEmail, sendStatusUpdateEmail } from "../utils/enquariMail.ts";
import { invalidateTeamCache } from "./ai.controller.ts";
import { type AdminRequest } from "../middlewares/adminAuth.middleware.ts";
import {
  generateAdminTokens,
  getCookieOptions,
  getSafeAdminTeamFromDB,
  normalizeOptionalUrl,
  sanitizeAdminDoc,
  verifyAccessToken,
  verifyRefreshToken,
} from "../utils/adminAuth.ts";

const VALID_STATUSES: EnquiryStatus[] = [
  "pending",
  "accepted",
  "in-discussion",
  "rejected",
];

const parseBudgetEstimate = (budget: string | number): number => {
  if (typeof budget === "number" && Number.isFinite(budget)) return budget;
  const nums = String(budget || "")
    .replace(/,/g, "")
    .match(/\d+/g)
    ?.map(Number)
    .filter((n) => Number.isFinite(n));
  if (!nums || nums.length === 0) return 0;
  if (nums.length === 1) return nums[0];
  return Math.round((nums[0] + nums[1]) / 2);
};

// GET /api/v1/admin/setup-status
const getSetupStatus = asyncHandler(async (_req: Request, res: Response) => {
  const count = await Admin.countDocuments();
  return res.status(200).json(
    new ApiResponse(
      200,
      { count, maxAdmins: 4, needsSetup: count === 0 },
      "Admin setup status retrieved."
    )
  );
});

// POST /api/v1/admin/setup (only works when 0 admins exist in MongoDB)
const setupFirstAdmin = asyncHandler(async (req: Request, res: Response) => {
  const count = await Admin.countDocuments();
  if (count > 0) {
    throw new ApiError(403, "Initial setup is already complete. Please sign in.");
  }

  const { name, email, password, role, phone, portfolio, github } = req.body || {};
  if (!name || !email || !password) {
    throw new ApiError(400, "Name, email, and password are required.");
  }
  if (typeof password !== "string" || password.length < 6) {
    throw new ApiError(400, "Password must be at least 6 characters long.");
  }

  const adminDoc = await Admin.create({
    slot: 1,
    name: String(name).trim(),
    email: String(email).trim().toLowerCase(),
    phone: phone ? String(phone).trim() : "",
    portfolio: normalizeOptionalUrl(portfolio),
    github: normalizeOptionalUrl(github),
    password,
    role: role ? String(role).trim() : "Principal Director",
    profileCompleted: true,
    mustChangePassword: false,
    lastLoginAt: new Date(),
  });
  invalidateTeamCache();

  const safeAdmin = sanitizeAdminDoc(adminDoc);
  const { accessToken, refreshToken } = generateAdminTokens(safeAdmin);
  adminDoc.refreshToken = refreshToken;
  await adminDoc.save({ validateBeforeSave: false });

  const cookieOpts = getCookieOptions();
  return res
    .cookie("adminAccessToken", accessToken, { ...cookieOpts, maxAge: 24 * 60 * 60 * 1000 })
    .cookie("adminRefreshToken", refreshToken, { ...cookieOpts, maxAge: 7 * 24 * 60 * 60 * 1000 })
    .status(201)
    .json(
      new ApiResponse(
        201,
        { admin: safeAdmin, accessToken, teamAdmins: [safeAdmin] },
        "First admin account created in MongoDB."
      )
    );
});

// POST /api/v1/admin/team (protected — add admin up to max 4; name/role optional so they can fill on first login)
const addTeamAdmin = asyncHandler(async (req: AdminRequest, res: Response) => {
  const existingAdmins = await Admin.find().sort({ slot: 1 });
  if (existingAdmins.length >= 4) {
    throw new ApiError(400, "Maximum limit of 4 admin accounts reached.");
  }

  const { name, email, password, role, phone, portfolio, github } = req.body || {};
  if (!email || !password) {
    throw new ApiError(400, "Email and temporary password are required.");
  }
  if (typeof password !== "string" || password.length < 6) {
    throw new ApiError(400, "Password must be at least 6 characters long.");
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  if (existingAdmins.some((a) => a.email === normalizedEmail)) {
    throw new ApiError(409, "An admin with that email already exists.");
  }

  const usedSlots = new Set(existingAdmins.map((a) => a.slot).filter(Boolean));
  const nextSlot = [1, 2, 3, 4].find((s) => !usedSlots.has(s)) || existingAdmins.length + 1;

  await Admin.create({
    slot: nextSlot,
    name: name ? String(name).trim() : "",
    email: normalizedEmail,
    phone: phone ? String(phone).trim() : "",
    portfolio: normalizeOptionalUrl(portfolio),
    github: normalizeOptionalUrl(github),
    password,
    role: role ? String(role).trim() : "",
    profileCompleted: false,
    mustChangePassword: true,
  });
  invalidateTeamCache();

  const teamAdmins = await getSafeAdminTeamFromDB();
  return res
    .status(201)
    .json(new ApiResponse(201, { teamAdmins }, "Admin account added to MongoDB."));
});

// POST /api/v1/admin/complete-onboarding (protected — fill profile details & set permanent password)
const completeOnboarding = asyncHandler(async (req: AdminRequest, res: Response) => {
  if (!req.admin?.id) {
    throw new ApiError(401, "Unauthorized.");
  }

  const { name, role, phone, portfolio, github, currentPassword, newPassword } = req.body || {};
  if (!name || !String(name).trim()) {
    throw new ApiError(400, "Full name is required.");
  }
  if (!role || !String(role).trim()) {
    throw new ApiError(400, "Role / title is required.");
  }
  if (!currentPassword || !newPassword) {
    throw new ApiError(400, "Temporary password and new password are required.");
  }
  if (typeof newPassword !== "string" || newPassword.length < 6) {
    throw new ApiError(400, "New password must be at least 6 characters long.");
  }
  if (newPassword === currentPassword) {
    throw new ApiError(400, "New password must be different from your temporary password.");
  }

  const adminDoc = await Admin.findById(req.admin.id).select("+password");
  if (!adminDoc) {
    throw new ApiError(404, "Admin account not found.");
  }

  const isMatch = await adminDoc.comparePassword(currentPassword);
  if (!isMatch) {
    throw new ApiError(401, "Current temporary password is incorrect.");
  }

  adminDoc.name = String(name).trim();
  adminDoc.role = String(role).trim();
  if (phone !== undefined) adminDoc.phone = String(phone).trim();
  if (portfolio !== undefined) adminDoc.portfolio = normalizeOptionalUrl(portfolio);
  if (github !== undefined) adminDoc.github = normalizeOptionalUrl(github);
  adminDoc.password = newPassword; // pre-save hook bcrypt-hashes automatically
  adminDoc.profileCompleted = true;
  adminDoc.mustChangePassword = false;
  await adminDoc.save();
  invalidateTeamCache();

  const safeAdmin = sanitizeAdminDoc(adminDoc);
  const teamAdmins = await getSafeAdminTeamFromDB();

  return res.status(200).json(
    new ApiResponse(
      200,
      { admin: safeAdmin, teamAdmins },
      "Admin profile completed and password updated."
    )
  );
});

// PATCH /api/v1/admin/team/:id (Slot 1 ONLY — edit another admin's details or reset password)
const updateTeamAdmin = asyncHandler(async (req: AdminRequest, res: Response) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, "Invalid admin ID.");
  }

  const target = await Admin.findById(id).select("+password");
  if (!target) {
    throw new ApiError(404, "Admin account not found.");
  }

  const { name, email, role, phone, portfolio, github, newPassword } = req.body || {};

  if (typeof name === "string") target.name = name.trim();
  if (typeof role === "string") target.role = role.trim();
  if (typeof phone === "string") target.phone = phone.trim();
  if (typeof portfolio === "string") target.portfolio = normalizeOptionalUrl(portfolio);
  if (typeof github === "string") target.github = normalizeOptionalUrl(github);

  if (typeof email === "string" && email.trim()) {
    const normalized = email.trim().toLowerCase();
    if (normalized !== target.email) {
      const duplicate = await Admin.findOne({ email: normalized });
      if (duplicate) {
        throw new ApiError(409, "Another admin is already using that email address.");
      }
      target.email = normalized;
    }
  }

  if (typeof newPassword === "string" && newPassword.length > 0) {
    if (newPassword.length < 6) {
      throw new ApiError(400, "New password must be at least 6 characters long.");
    }
    target.password = newPassword; // pre-save hook bcrypt-hashes automatically
  }

  await target.save();
  invalidateTeamCache();

  const teamAdmins = await getSafeAdminTeamFromDB();
  const updatedCurrent =
    req.admin?.id === String(target._id) ? sanitizeAdminDoc(target) : undefined;

  return res.status(200).json(
    new ApiResponse(
      200,
      { teamAdmins, admin: updatedCurrent },
      "Team admin updated successfully."
    )
  );
});

// DELETE /api/v1/admin/team/:id (Slot 1 ONLY — cannot delete yourself / Slot 1)
const removeTeamAdmin = asyncHandler(async (req: AdminRequest, res: Response) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, "Invalid admin ID.");
  }
  if (req.admin?.id === id) {
    throw new ApiError(400, "You cannot remove your own currently signed-in account.");
  }

  const target = await Admin.findById(id);
  if (!target) {
    throw new ApiError(404, "Admin account not found.");
  }
  if (target.slot === 1) {
    throw new ApiError(403, "Slot 1 (Super Admin) account cannot be deleted.");
  }

  await Admin.findByIdAndDelete(id);
  invalidateTeamCache();

  const teamAdmins = await getSafeAdminTeamFromDB();
  return res
    .status(200)
    .json(new ApiResponse(200, { teamAdmins }, "Admin account removed."));
});

// POST /api/v1/admin/login
const loginAdmin = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body || {};

  if (!email || !password || typeof email !== "string" || typeof password !== "string") {
    throw new ApiError(400, "Email and password are required.");
  }

  const normalizedEmail = email.trim().toLowerCase();
  const adminDoc = await Admin.findOne({ email: normalizedEmail }).select(
    "+password +refreshToken"
  );

  if (!adminDoc) {
    throw new ApiError(401, "Invalid admin email or password.");
  }

  const isPasswordValid = await adminDoc.comparePassword(password);
  if (!isPasswordValid) {
    throw new ApiError(401, "Invalid admin email or password.");
  }

  const safeAdmin = sanitizeAdminDoc(adminDoc);
  const { accessToken, refreshToken } = generateAdminTokens(safeAdmin);

  adminDoc.refreshToken = refreshToken;
  adminDoc.lastLoginAt = new Date();
  await adminDoc.save({ validateBeforeSave: false });

  const cookieOpts = getCookieOptions();
  const updatedSafeAdmin = sanitizeAdminDoc(adminDoc);
  const teamAdmins = await getSafeAdminTeamFromDB();

  res
    .cookie("adminAccessToken", accessToken, {
      ...cookieOpts,
      maxAge: 24 * 60 * 60 * 1000,
    })
    .cookie("adminRefreshToken", refreshToken, {
      ...cookieOpts,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    })
    .status(200)
    .json(
      new ApiResponse(
        200,
        {
          admin: updatedSafeAdmin,
          accessToken,
          teamAdmins,
        },
        `Welcome back, ${updatedSafeAdmin.name}`
      )
    );
});

// POST /api/v1/admin/logout
const logoutAdmin = asyncHandler(async (req: AdminRequest, res: Response) => {
  const cookieOpts = getCookieOptions();
  const authHeader = req.headers.authorization;
  const bearerToken =
    authHeader && authHeader.startsWith("Bearer ")
      ? authHeader.slice(7).trim()
      : undefined;
  const token = req.cookies?.adminAccessToken || bearerToken;

  let adminId = req.admin?.id;
  if (!adminId && token) {
    try {
      const decoded = verifyAccessToken(token);
      adminId = decoded.sub;
    } catch {
      // ignore expired token on logout
    }
  }

  if (adminId && mongoose.isValidObjectId(adminId)) {
    await Admin.findByIdAndUpdate(adminId, { $set: { refreshToken: "" } });
  }

  return res
    .clearCookie("adminAccessToken", cookieOpts)
    .clearCookie("adminRefreshToken", cookieOpts)
    .status(200)
    .json(new ApiResponse(200, {}, "Logged out successfully."));
});

// POST /api/v1/admin/refresh
const refreshAdminToken = asyncHandler(async (req: Request, res: Response) => {
  const incomingToken = req.cookies?.adminRefreshToken || req.body?.refreshToken;
  if (!incomingToken) {
    throw new ApiError(401, "Refresh token missing.");
  }

  try {
    const decoded = verifyRefreshToken(incomingToken);
    if (decoded.type !== "refresh" || !decoded.sub) {
      throw new ApiError(401, "Invalid refresh token.");
    }

    const adminDoc = await Admin.findById(decoded.sub).select("+refreshToken");
    if (!adminDoc || adminDoc.refreshToken !== incomingToken) {
      throw new ApiError(401, "Refresh token revoked or expired.");
    }

    const safeAdmin = sanitizeAdminDoc(adminDoc);
    const { accessToken, refreshToken } = generateAdminTokens(safeAdmin);

    adminDoc.refreshToken = refreshToken;
    await adminDoc.save({ validateBeforeSave: false });

    const cookieOpts = getCookieOptions();

    return res
      .cookie("adminAccessToken", accessToken, {
        ...cookieOpts,
        maxAge: 24 * 60 * 60 * 1000,
      })
      .cookie("adminRefreshToken", refreshToken, {
        ...cookieOpts,
        maxAge: 7 * 24 * 60 * 60 * 1000,
      })
      .status(200)
      .json(
        new ApiResponse(
          200,
          { admin: safeAdmin, accessToken },
          "Session refreshed."
        )
      );
  } catch {
    throw new ApiError(401, "Expired or invalid refresh token.");
  }
});

// GET /api/v1/admin/me
const getCurrentAdmin = asyncHandler(async (req: AdminRequest, res: Response) => {
  const teamAdmins = await getSafeAdminTeamFromDB();
  return res.status(200).json(
    new ApiResponse(
      200,
      {
        admin: req.admin,
        teamAdmins,
        totalConfiguredAdmins: teamAdmins.length,
      },
      "Admin session active."
    )
  );
});

// PATCH /api/v1/admin/profile
const updateAdminProfile = asyncHandler(async (req: AdminRequest, res: Response) => {
  if (!req.admin?.id) {
    throw new ApiError(401, "Unauthorized.");
  }

  const { name, email, role, phone, portfolio, github } = req.body || {};
  const adminDoc = await Admin.findById(req.admin.id);
  if (!adminDoc) {
    throw new ApiError(404, "Admin account not found.");
  }

  if (typeof name === "string" && name.trim()) {
    adminDoc.name = name.trim();
  }
  if (typeof role === "string" && role.trim()) {
    adminDoc.role = role.trim();
  }
  if (typeof phone === "string") {
    adminDoc.phone = phone.trim();
  }
  if (typeof portfolio === "string") {
    adminDoc.portfolio = normalizeOptionalUrl(portfolio);
  }
  if (typeof github === "string") {
    adminDoc.github = normalizeOptionalUrl(github);
  }
  if (typeof email === "string" && email.trim()) {
    const normalized = email.trim().toLowerCase();
    if (normalized !== adminDoc.email) {
      const duplicate = await Admin.findOne({ email: normalized });
      if (duplicate) {
        throw new ApiError(409, "Another admin is already using that email address.");
      }
      adminDoc.email = normalized;
    }
  }

  await adminDoc.save();
  invalidateTeamCache();
  const safeAdmin = sanitizeAdminDoc(adminDoc);
  const teamAdmins = await getSafeAdminTeamFromDB();

  return res.status(200).json(
    new ApiResponse(
      200,
      { admin: safeAdmin, teamAdmins },
      "Admin profile updated in MongoDB."
    )
  );
});

// PATCH /api/v1/admin/password
const changeAdminPassword = asyncHandler(async (req: AdminRequest, res: Response) => {
  if (!req.admin?.id) {
    throw new ApiError(401, "Unauthorized.");
  }

  const { currentPassword, newPassword } = req.body || {};
  if (!currentPassword || !newPassword) {
    throw new ApiError(400, "Current password and new password are required.");
  }
  if (typeof newPassword !== "string" || newPassword.length < 6) {
    throw new ApiError(400, "New password must be at least 6 characters long.");
  }

  const adminDoc = await Admin.findById(req.admin.id).select("+password");
  if (!adminDoc) {
    throw new ApiError(404, "Admin account not found.");
  }

  const isMatch = await adminDoc.comparePassword(currentPassword);
  if (!isMatch) {
    throw new ApiError(401, "Current password is incorrect.");
  }

  if (newPassword === currentPassword) {
    throw new ApiError(400, "New password must be different from your current password.");
  }

  adminDoc.password = newPassword; // pre-save hook bcrypt-hashes automatically
  adminDoc.mustChangePassword = false;
  await adminDoc.save();

  const safeAdmin = sanitizeAdminDoc(adminDoc);
  const teamAdmins = await getSafeAdminTeamFromDB();

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { admin: safeAdmin, teamAdmins },
        "Admin password updated in MongoDB."
      )
    );
});

// GET /api/v1/admin/stats
const getDashboardStats = asyncHandler(async (_req: AdminRequest, res: Response) => {
  const [enquiries, reviews, teamCount] = await Promise.all([
    Enquary.find().lean(),
    Review.find().lean(),
    Admin.countDocuments(),
  ]);

  const total = enquiries.length;
  const pending = enquiries.filter((e) => (e.status || "pending") === "pending").length;
  const accepted = enquiries.filter((e) => e.status === "accepted").length;
  const inDiscussion = enquiries.filter((e) => e.status === "in-discussion").length;
  const rejected = enquiries.filter((e) => e.status === "rejected").length;

  const totalPipelineValue = enquiries.reduce(
    (sum, e) => sum + (Number(e.estimatedValue) || parseBudgetEstimate(e.budget)),
    0
  );
  const acceptedValue = enquiries
    .filter((e) => e.status === "accepted")
    .reduce(
      (sum, e) => sum + (Number(e.estimatedValue) || parseBudgetEstimate(e.budget)),
      0
    );

  const serviceBreakdown: Record<string, number> = {};
  for (const e of enquiries) {
    const key = e.serviceNeeded || "Other";
    serviceBreakdown[key] = (serviceBreakdown[key] || 0) + 1;
  }

  const totalReviews = reviews.length;
  const avgRating =
    totalReviews > 0
      ? Number(
          (
            reviews.reduce((sum, r) => sum + Number(r.overallReating || 5), 0) /
            totalReviews
          ).toFixed(1)
        )
      : 5.0;

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        enquiries: {
          total,
          pending,
          accepted,
          inDiscussion,
          rejected,
          totalPipelineValue,
          acceptedValue,
          serviceBreakdown,
        },
        reviews: {
          total: totalReviews,
          avgRating,
        },
        teamCount,
      },
      "Dashboard analytics fetched successfully."
    )
  );
});

// GET /api/v1/admin/enquiries
const getAllEnquiries = asyncHandler(async (req: AdminRequest, res: Response) => {
  const { status, service, search } = req.query;
  const filter: Record<string, any> = {};

  if (typeof status === "string" && status !== "all") {
    if (status === "pending") {
      filter.$or = [{ status: "pending" }, { status: { $exists: false } }];
    } else if (VALID_STATUSES.includes(status as EnquiryStatus)) {
      filter.status = status;
    }
  }

  if (typeof service === "string" && service !== "all") {
    filter.serviceNeeded = service;
  }

  let enquiries = await Enquary.find(filter).sort({ createdAt: -1 }).lean();

  if (typeof search === "string" && search.trim()) {
    const q = search.trim().toLowerCase();
    enquiries = enquiries.filter((e) => {
      const fullName = `${e.firstName} ${e.lastName}`.toLowerCase();
      return (
        fullName.includes(q) ||
        (e.email || "").toLowerCase().includes(q) ||
        (e.company || "").toLowerCase().includes(q) ||
        (e.serviceNeeded || "").toLowerCase().includes(q) ||
        (e.message || "").toLowerCase().includes(q)
      );
    });
  }

  return res
    .status(200)
    .json(new ApiResponse(200, enquiries, "Enquiries fetched successfully."));
});

// POST /api/v1/admin/enquiries
const createEnquiryAdmin = asyncHandler(async (req: AdminRequest, res: Response) => {
  const {
    firstName,
    lastName,
    clientName,
    email,
    company,
    phone,
    serviceNeeded,
    service,
    budget,
    timeline,
    message,
    description,
    estimatedValue,
    notes,
    status,
  } = req.body || {};

  const resolvedName = String(clientName || `${firstName || ""} ${lastName || ""}`).trim();
  const [splitFirst, ...splitRest] = resolvedName.split(/\s+/);
  const finalFirst = (firstName || splitFirst || "").trim();
  const finalLast = (lastName || splitRest.join(" ") || finalFirst).trim();
  const finalService = (serviceNeeded || service || "").trim();
  const finalMessage = (message || description || "").trim();
  const finalBudget = String(budget || "₹25,000 - ₹35,000").trim();

  if (!finalFirst || !email || !finalService || !finalMessage) {
    throw new ApiError(400, "Client name, email, service, and description are required.");
  }

  const finalStatus: EnquiryStatus = VALID_STATUSES.includes(status) ? status : "pending";
  const finalEstimate =
    estimatedValue !== undefined && Number.isFinite(Number(estimatedValue))
      ? Number(estimatedValue)
      : parseBudgetEstimate(finalBudget);

  const created = await Enquary.create({
    firstName: finalFirst,
    lastName: finalLast,
    email: String(email).trim().toLowerCase(),
    company: company ? String(company).trim() : "",
    phone: phone ? String(phone).trim() : "",
    serviceNeeded: finalService,
    budget: finalBudget,
    timeline: timeline ? String(timeline).trim() : "4 - 6 Weeks",
    message: finalMessage,
    notes: notes ? String(notes).trim() : "",
    status: finalStatus,
    estimatedValue: finalEstimate,
    createdByAdmin: req.admin?.email || "",
  });

  return res
    .status(201)
    .json(new ApiResponse(201, created, "Inbound project request created."));
});

// PATCH /api/v1/admin/enquiries/:id
const updateEnquiry = asyncHandler(async (req: AdminRequest, res: Response) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, "Invalid enquiry ID.");
  }

  const existing = await Enquary.findById(id);
  if (!existing) {
    throw new ApiError(404, "Enquiry not found.");
  }

  const { status, notes, estimatedValue, timeline, company, phone } = req.body || {};
  const updates: Record<string, any> = {};
  let isTransitioningToAccepted = false;

  if (status !== undefined) {
    if (!VALID_STATUSES.includes(status)) {
      throw new ApiError(
        400,
        `Invalid status. Must be one of: ${VALID_STATUSES.join(", ")}`
      );
    }
    updates.status = status;

    if (status === "accepted" && existing.status !== "accepted") {
      isTransitioningToAccepted = true;
      updates.acceptedByAdmin = {
        name: req.admin?.name || req.admin?.email || "CodeStorm Admin",
        email: req.admin?.email || "",
        role: req.admin?.role || "Administrator",
        acceptedAt: new Date(),
      };
    }
  }

  if (notes !== undefined) updates.notes = String(notes);
  if (timeline !== undefined) updates.timeline = String(timeline).trim();
  if (company !== undefined) updates.company = String(company).trim();
  if (phone !== undefined) updates.phone = String(phone).trim();
  if (estimatedValue !== undefined) {
    const val = Number(estimatedValue);
    if (!Number.isFinite(val) || val < 0) {
      throw new ApiError(400, "estimatedValue must be a non-negative number.");
    }
    updates.estimatedValue = val;
  }

  const updated = await Enquary.findByIdAndUpdate(
    id,
    { $set: updates },
    { new: true }
  );

  if (!updated) {
    throw new ApiError(404, "Enquiry not found.");
  }

  let emailSent: boolean | undefined = undefined;
  const adminName = req.admin?.name || req.admin?.email || "CodeStorm Admin";
  const adminEmail = req.admin?.email || "";
  const adminRole = req.admin?.role || "Administrator";
  const adminPhone = req.admin?.phone || "";
  const adminPortfolio = req.admin?.portfolio || "";
  const adminGithub = req.admin?.github || "";

  if (isTransitioningToAccepted) {
    emailSent = await sendAcceptanceEmail({
      clientFirstName: updated.firstName,
      clientLastName: updated.lastName,
      clientEmail: updated.email,
      serviceNeeded: updated.serviceNeeded,
      budget: updated.budget,
      company: updated.company,
      timeline: updated.timeline,
      adminName,
      adminEmail,
      adminRole,
      adminPhone,
      adminPortfolio,
      adminGithub,
    });
  } else if (
    (status === "in-discussion" || status === "rejected") &&
    existing.status !== status
  ) {
    emailSent = await sendStatusUpdateEmail({
      clientFirstName: updated.firstName,
      clientEmail: updated.email,
      serviceNeeded: updated.serviceNeeded,
      status,
      company: updated.company,
      adminName,
      adminEmail,
      adminRole,
      adminPhone,
      adminPortfolio,
      adminGithub,
    });
  }

  const message = isTransitioningToAccepted
    ? emailSent
      ? `Project accepted by ${adminName}. Confirmation email sent to ${updated.email}.`
      : `Project accepted by ${adminName}, but confirmation email could not be sent.`
    : status === "in-discussion" && existing.status !== "in-discussion"
    ? emailSent
      ? `Moved to In Discussion. Update email sent to ${updated.email}.`
      : "Moved to In Discussion."
    : status === "rejected" && existing.status !== "rejected"
    ? emailSent
      ? `Proposal declined. Update email sent to ${updated.email}.`
      : "Proposal declined."
    : "Enquiry updated successfully.";

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        emailSent !== undefined ? { ...updated.toObject(), emailSent } : updated,
        message
      )
    );
});

// DELETE /api/v1/admin/enquiries/:id
const deleteEnquiry = asyncHandler(async (req: AdminRequest, res: Response) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, "Invalid enquiry ID.");
  }

  const deleted = await Enquary.findByIdAndDelete(id);
  if (!deleted) {
    throw new ApiError(404, "Enquiry not found.");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, { id }, "Enquiry deleted successfully."));
});

// GET /api/v1/admin/reviews
const getAllReviewsAdmin = asyncHandler(async (_req: AdminRequest, res: Response) => {
  const reviews = await Review.find().populate("tags_").sort({ createdAt: -1 }).lean();
  return res
    .status(200)
    .json(new ApiResponse(200, reviews, "Reviews fetched successfully."));
});

// DELETE /api/v1/admin/reviews/:id
const deleteReviewAdmin = asyncHandler(async (req: AdminRequest, res: Response) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, "Invalid review ID.");
  }

  const deleted = await Review.findByIdAndDelete(id);
  if (!deleted) {
    throw new ApiError(404, "Review not found.");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, { id }, "Review deleted successfully."));
});

export {
  getSetupStatus,
  setupFirstAdmin,
  addTeamAdmin,
  updateTeamAdmin,
  removeTeamAdmin,
  completeOnboarding,
  loginAdmin,
  logoutAdmin,
  refreshAdminToken,
  getCurrentAdmin,
  updateAdminProfile,
  changeAdminPassword,
  getDashboardStats,
  getAllEnquiries,
  createEnquiryAdmin,
  updateEnquiry,
  deleteEnquiry,
  getAllReviewsAdmin,
  deleteReviewAdmin,
};
