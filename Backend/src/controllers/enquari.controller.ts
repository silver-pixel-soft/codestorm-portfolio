import { asyncHandler } from "../utils/asyncHandler.ts";
import { ApiError } from "../utils/ApiError.ts";
import { ApiResponse } from "../utils/ApiResponse.ts";
import { type Request, type Response } from "express";
import { Enquary } from "../models/enquari.model.ts";
import { sendEmail, sendClientAcknowledgementEmail } from "../utils/enquariMail.ts";

const parseEstimatedValue = (budget: string | number): number => {
  if (typeof budget === "number" && Number.isFinite(budget)) return budget;
  const numbers = String(budget)
    .replace(/,/g, "")
    .match(/\d+/g)
    ?.map(Number)
    .filter((n) => Number.isFinite(n));
  if (!numbers || numbers.length === 0) return 0;
  if (numbers.length === 1) return numbers[0];
  return Math.round((numbers[0] + numbers[1]) / 2);
};

const enquaryController = asyncHandler(async (req: Request, res: Response) => {
  try {
    const {
      firstName,
      lastName,
      email,
      serviceNeeded,
      budget,
      message,
      company,
      phone,
      timeline,
    } = req.body;

    if (!firstName || !lastName || !email || !serviceNeeded || !budget || !message) {
      throw new ApiError(400, "All fields are required");
    }

    // Saving Enquary in DB for Admins
    const enquary = await Enquary.create({
      firstName,
      lastName,
      email,
      serviceNeeded,
      budget: String(budget),
      message,
      company: company || "",
      phone: phone || "",
      timeline: timeline || "2 - 4 Weeks",
      status: "pending",
      estimatedValue: parseEstimatedValue(budget),
    });

    // Sending Admin Notification + Client Acknowledgement (non-blocking if mail service fails)
    try {
      await Promise.allSettled([
        sendEmail({
          firstName,
          lastName,
          email,
          serviceNeeded,
          budget,
          message,
          company,
          phone,
          timeline,
        }),
        sendClientAcknowledgementEmail({
          firstName,
          lastName,
          email,
          serviceNeeded,
          budget,
          message,
          company,
          phone,
          timeline,
        }),
      ]);
    } catch (mailError) {
      console.error("Enquiry saved, but notification email failed:", mailError);
    }

    return res
      .status(201)
      .json(new ApiResponse(201, enquary, "Enquary created successfully"));
  } catch (error: any) {
    throw new ApiError(
      error?.statusCode || 400,
      error?.message || "Failed to create enquary"
    );
  }
});

export { enquaryController };
