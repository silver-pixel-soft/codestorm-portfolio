import mongoose, { Schema, Document } from "mongoose";

export type EnquiryStatus = "pending" | "accepted" | "in-discussion" | "rejected";

export interface AcceptedByAdmin {
  name: string;
  email: string;
  role: string;
  acceptedAt: Date;
}

// Interface for enquary Document
export interface EnquaryDocument extends Document {
  firstName: string;
  lastName: string;
  email: string;
  serviceNeeded: string;
  budget: string;
  message: string;
  company?: string;
  phone?: string;
  timeline?: string;
  status: EnquiryStatus;
  notes?: string;
  estimatedValue: number;
  createdByAdmin?: string;
  acceptedByAdmin?: AcceptedByAdmin;
  createdAt?: Date;
  updatedAt?: Date;
}

const enquarySchema = new Schema<EnquaryDocument>(
  {
    firstName: {
      type: String,
      required: true,
      trim: true,
    },
    lastName: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    serviceNeeded: {
      type: String,
      required: true,
      trim: true,
    },
    budget: {
      type: String,
      required: true,
      trim: true,
    },
    message: {
      type: String,
      required: true,
      trim: true,
    },
    company: {
      type: String,
      trim: true,
      default: "",
    },
    phone: {
      type: String,
      trim: true,
      default: "",
    },
    timeline: {
      type: String,
      trim: true,
      default: "2 - 4 Weeks",
    },
    status: {
      type: String,
      enum: ["pending", "accepted", "in-discussion", "rejected"],
      default: "pending",
    },
    notes: {
      type: String,
      default: "",
    },
    estimatedValue: {
      type: Number,
      default: 0,
    },
    createdByAdmin: {
      type: String,
      default: "",
    },
    acceptedByAdmin: {
      name: { type: String, default: "" },
      email: { type: String, default: "" },
      role: { type: String, default: "" },
      acceptedAt: { type: Date, default: null },
    },
  },
  { timestamps: true }
);

// Export enquary model
export const Enquary = mongoose.model<EnquaryDocument>("Enquary", enquarySchema);
