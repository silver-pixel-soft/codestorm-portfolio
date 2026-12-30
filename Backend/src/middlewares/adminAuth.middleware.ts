import mongoose from "mongoose";
import { type Request, type Response, type NextFunction } from "express";
import { ApiError } from "../utils/ApiError.ts";
import { asyncHandler } from "../utils/asyncHandler.ts";
import { Admin } from "../models/admin.model.ts";
import {
  sanitizeAdminDoc,
  verifyAccessToken,
  type SafeAdminProfile,
} from "../utils/adminAuth.ts";

export interface AdminRequest extends Request {
  admin?: SafeAdminProfile;
}

export const verifyAdminJWT = asyncHandler(
  async (req: AdminRequest, _res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;
    const bearerToken =
      authHeader && authHeader.startsWith("Bearer ")
        ? authHeader.slice(7).trim()
        : undefined;

    const token = req.cookies?.adminAccessToken || bearerToken;

    if (!token) {
      throw new ApiError(401, "Admin authentication required. Please log in.");
    }

    try {
      const decoded = verifyAccessToken(token);
      if (decoded.type !== "access" || !decoded.sub) {
        throw new ApiError(401, "Invalid admin access token.");
      }

      if (!mongoose.isValidObjectId(decoded.sub)) {
        throw new ApiError(401, "Invalid admin session identifier.");
      }

      const dbAdmin = await Admin.findById(decoded.sub);
      if (!dbAdmin) {
        throw new ApiError(401, "Admin account not found or removed.");
      }

      req.admin = sanitizeAdminDoc(dbAdmin);
      next();
    } catch (error: any) {
      if (error instanceof ApiError) throw error;
      throw new ApiError(401, error?.message || "Invalid or expired admin session.");
    }
  }
);

export const requireSlot1Admin = (
  req: AdminRequest,
  _res: Response,
  next: NextFunction
) => {
  if (!req.admin || req.admin.slot !== 1) {
    throw new ApiError(
      403,
      "Access denied. Only Slot 1 (Super Admin) has permission for this action."
    );
  }
  next();
};
