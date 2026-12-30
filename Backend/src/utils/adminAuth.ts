import jwt, { type SignOptions } from "jsonwebtoken";
import { Admin, type AdminDocument } from "../models/admin.model.ts";

export interface SafeAdminProfile {
  id: string;
  slot: number;
  name: string;
  email: string;
  phone: string;
  portfolio: string;
  github: string;
  role: string;
  profileCompleted: boolean;
  mustChangePassword: boolean;
  needsOnboarding: boolean;
  lastLoginAt?: string | null;
  createdAt?: string;
}

export const normalizeOptionalUrl = (value: unknown): string => {
  const raw = String(value ?? "").trim();
  if (!raw) return "";
  if (/^https?:\/\//i.test(raw)) return raw;
  if (/^[a-z][a-z0-9+.-]*:/i.test(raw)) return ""; // reject non-http(s) schemes (e.g. javascript:)
  return `https://${raw}`;
};

export interface AdminTokenPayload {
  sub: string;
  slot: number;
  email: string;
  name: string;
  role: string;
  type: "access" | "refresh";
}

export const sanitizeAdminDoc = (admin: AdminDocument): SafeAdminProfile => {
  const name = (admin.name || "").trim();
  const role = (admin.role || "").trim();
  const profileCompleted =
    admin.profileCompleted === true && Boolean(name) && Boolean(role);
  const mustChangePassword = admin.mustChangePassword !== false;
  const needsOnboarding = !profileCompleted || mustChangePassword;

  return {
    id: String(admin._id),
    slot: admin.slot || 0,
    name,
    email: admin.email,
    phone: (admin.phone || "").trim(),
    portfolio: (admin.portfolio || "").trim(),
    github: (admin.github || "").trim(),
    role,
    profileCompleted,
    mustChangePassword,
    needsOnboarding,
    lastLoginAt: admin.lastLoginAt ? new Date(admin.lastLoginAt).toISOString() : null,
    createdAt: admin.createdAt ? new Date(admin.createdAt).toISOString() : undefined,
  };
};

export const getSafeAdminTeamFromDB = async (): Promise<SafeAdminProfile[]> => {
  const admins = await Admin.find().sort({ slot: 1, createdAt: 1 });
  return admins.map(sanitizeAdminDoc);
};

const getAccessSecret = (): string => {
  const secret = process.env.ACCESS_TOKEN_SECRET;
  if (!secret) {
    throw new Error("ACCESS_TOKEN_SECRET is not configured in .env");
  }
  return secret;
};

const getRefreshSecret = (): string => {
  const secret = process.env.REFRESH_TOKEN_SECRET;
  if (!secret) {
    throw new Error("REFRESH_TOKEN_SECRET is not configured in .env");
  }
  return secret;
};

export const generateAdminTokens = (admin: SafeAdminProfile) => {
  const accessPayload: AdminTokenPayload = {
    sub: admin.id,
    slot: admin.slot,
    email: admin.email,
    name: admin.name,
    role: admin.role,
    type: "access",
  };

  const refreshPayload: AdminTokenPayload = {
    sub: admin.id,
    slot: admin.slot,
    email: admin.email,
    name: admin.name,
    role: admin.role,
    type: "refresh",
  };

  const accessExpiry = (process.env.ACCESS_TOKEN_EXPIRY || "1d") as SignOptions["expiresIn"];
  const refreshExpiry = (process.env.REFRESH_TOKEN_EXPIRY || "7d") as SignOptions["expiresIn"];

  const accessToken = jwt.sign(accessPayload, getAccessSecret(), {
    expiresIn: accessExpiry,
  });

  const refreshToken = jwt.sign(refreshPayload, getRefreshSecret(), {
    expiresIn: refreshExpiry,
  });

  return { accessToken, refreshToken };
};

export const verifyAccessToken = (token: string): AdminTokenPayload =>
  jwt.verify(token, getAccessSecret()) as AdminTokenPayload;

export const verifyRefreshToken = (token: string): AdminTokenPayload =>
  jwt.verify(token, getRefreshSecret()) as AdminTokenPayload;

export const getCookieOptions = () => {
  const isProd = process.env.NODE_ENV === "production";
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: (isProd ? "none" : "lax") as "none" | "lax",
    path: "/",
  };
};
