export type ProjectStatus = "pending" | "accepted" | "in-discussion" | "rejected";

export interface ProjectRequest {
  id: string;
  clientName: string;
  company: string;
  email: string;
  phone?: string;
  service: string;
  budget: string;
  timeline: string;
  status: ProjectStatus;
  date: string;
  description: string;
  notes?: string;
  tags?: string[];
  avatar?: string;
  estimatedValue: number;
  acceptedBy?: {
    name: string;
    email: string;
    role: string;
    acceptedAt?: string | null;
  };
}

export interface AgencyPreferences {
  agencyName: string;
  defaultCurrency: string;
  defaultTimeline: string;
  supportEmail: string;
  notificationsEnabled: boolean;
  twoFactorReminder: boolean;
  previewDomain: string;
}

export const STORAGE_KEY_AGENCY_PREFS = "codestorm_agency_prefs";

export const DEFAULT_AGENCY_PREFS: AgencyPreferences = {
  agencyName: "CodeStorm Studio & Labs",
  defaultCurrency: "INR (₹)",
  defaultTimeline: "2 - 4 Weeks",
  supportEmail: "noreplyonlymail@gmail.com",
  notificationsEnabled: true,
  twoFactorReminder: false,
  previewDomain: "https://www.silverpixelsoft.com",
};

export function getAgencyPreferences(): AgencyPreferences {
  try {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem(STORAGE_KEY_AGENCY_PREFS);
      if (stored) {
        return { ...DEFAULT_AGENCY_PREFS, ...JSON.parse(stored) };
      }
    }
  } catch {
    // ignore
  }
  return DEFAULT_AGENCY_PREFS;
}

export function saveAgencyPreferences(prefs: AgencyPreferences): void {
  try {
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEY_AGENCY_PREFS, JSON.stringify(prefs));
    }
  } catch {
    // ignore
  }
}
