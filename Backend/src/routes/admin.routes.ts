import { Router } from "express";
import { verifyAdminJWT, requireSlot1Admin } from "../middlewares/adminAuth.middleware.ts";
import {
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
} from "../controllers/admin.controller.ts";

const router: Router = Router();

// Public admin auth & first-time setup routes
router.route("/setup-status").get(getSetupStatus);
router.route("/setup").post(setupFirstAdmin);
router.route("/login").post(loginAdmin);
router.route("/logout").post(logoutAdmin);
router.route("/refresh").post(refreshAdminToken);

// Protected admin routes (requires valid JWT cookie or Bearer token)
router.use(verifyAdminJWT);

router.route("/me").get(getCurrentAdmin);
router.route("/complete-onboarding").post(completeOnboarding);
router.route("/profile").patch(updateAdminProfile);

// Slot 1 (Super Admin) ONLY routes
router.route("/password").patch(requireSlot1Admin, changeAdminPassword);
router.route("/team").post(requireSlot1Admin, addTeamAdmin);
router.route("/team/:id").patch(requireSlot1Admin, updateTeamAdmin).delete(requireSlot1Admin, removeTeamAdmin);

// Enquiries, Stats & Reviews moderation (all authenticated admins)
router.route("/stats").get(getDashboardStats);
router.route("/enquiries").get(getAllEnquiries).post(createEnquiryAdmin);
router.route("/enquiries/:id").patch(updateEnquiry).delete(deleteEnquiry);
router.route("/reviews").get(getAllReviewsAdmin);
router.route("/reviews/:id").delete(deleteReviewAdmin);

export { router };
