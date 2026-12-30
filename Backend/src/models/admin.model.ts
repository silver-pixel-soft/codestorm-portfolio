import crypto from "crypto";
import mongoose, { Schema, Document } from "mongoose";
import bcrypt from "bcryptjs";

export interface AdminDocument extends Document {
  slot?: number;
  name: string;
  email: string;
  phone: string;
  portfolio: string;
  github: string;
  password: string;
  role: string;
  profileCompleted: boolean;
  mustChangePassword: boolean;
  refreshToken?: string;
  lastLoginAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
  comparePassword(candidatePassword: string): Promise<boolean>;
}

const adminSchema = new Schema<AdminDocument>(
  {
    slot: {
      type: Number,
      sparse: true,
      unique: true,
    },
    name: {
      type: String,
      default: "",
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      default: "",
      trim: true,
    },
    portfolio: {
      type: String,
      default: "",
      trim: true,
    },
    github: {
      type: String,
      default: "",
      trim: true,
    },
    password: {
      type: String,
      required: true,
      select: false,
    },
    role: {
      type: String,
      default: "",
      trim: true,
    },
    profileCompleted: {
      type: Boolean,
      default: false,
    },
    mustChangePassword: {
      type: Boolean,
      default: true,
    },
    refreshToken: {
      type: String,
      select: false,
      default: "",
    },
    lastLoginAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

// Hash password automatically before saving when created or modified
adminSchema.pre("save", async function () {
  // Auto-assign slot number if not set (works even if doc was inserted with only email+password)
  if (!this.slot) {
    const existing = await mongoose
      .model<AdminDocument>("Admin")
      .find({ slot: { $exists: true, $ne: null } })
      .select("slot")
      .lean();
    const used = new Set(existing.map((d) => d.slot).filter(Boolean));
    let next = 1;
    while (used.has(next)) next++;
    this.slot = next;
  }

  if (!this.isModified("password")) return;

  // Don't double-hash if already a bcrypt hash
  if (/^\$2[aby]\$\d{2}\$/.test(this.password)) {
    return;
  }

  this.password = await bcrypt.hash(this.password, 10);
});

adminSchema.methods.comparePassword = async function (
  candidatePassword: string
): Promise<boolean> {
  if (!candidatePassword || !this.password) return false;

  // Standard bcrypt comparison
  if (/^\$2[aby]\$\d{2}\$/.test(this.password)) {
    return bcrypt.compare(candidatePassword, this.password);
  }

  // Supports manually inserted plain-text temporary passwords in MongoDB
  // (gets automatically bcrypt-hashed as soon as the admin completes onboarding)
  const a = crypto.createHash("sha256").update(candidatePassword).digest();
  const b = crypto.createHash("sha256").update(this.password).digest();
  return crypto.timingSafeEqual(a, b);
};

export const Admin = mongoose.model<AdminDocument>("Admin", adminSchema);
