interface EmailOptions {
  firstName: string;
  lastName: string;
  email: string;
  serviceNeeded: string;
  budget: string | number;
  message: string;
  company?: string;
  phone?: string;
  timeline?: string;
}

interface AcceptanceEmailOptions {
  clientFirstName: string;
  clientLastName?: string;
  clientEmail: string;
  serviceNeeded: string;
  budget: string | number;
  company?: string;
  timeline?: string;
  adminName: string;
  adminEmail: string;
  adminRole?: string;
  adminPhone?: string;
  adminPortfolio?: string;
  adminGithub?: string;
}

interface StatusUpdateEmailOptions {
  clientFirstName: string;
  clientEmail: string;
  serviceNeeded: string;
  status: "in-discussion" | "rejected";
  company?: string;
  adminName: string;
  adminEmail: string;
  adminRole?: string;
  adminPhone?: string;
  adminPortfolio?: string;
  adminGithub?: string;
}

const SITE_URL = "https://www.silverpixelsoft.com";
const LOGO_URL = `${SITE_URL}/codestorm-logo.png`;

const escapeHtml = (value: unknown): string =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const formatBudget = (budget: string | number): string => {
  const str = String(budget ?? "").trim();
  if (!str) return "To be discussed";
  if (/[₹$€£]/.test(str)) return escapeHtml(str);
  return `₹${escapeHtml(str)}`;
};

interface ShellOptions {
  preheader: string;
  badge: string;
  badgeColor?: string;
  headline: string;
  subtitle: string;
  bodyHtml: string;
  footerNote?: string;
}

/**
 * Shared CodeStorm email layout shell — email-client safe table layout
 * matching the Electric Obsidian + Cyan → Cobalt → Indigo identity.
 */
function renderCodeStormEmailShell({
  preheader,
  badge,
  badgeColor = "#22d3ee",
  headline,
  subtitle,
  bodyHtml,
  footerNote,
}: ShellOptions): string {
  const year = new Date().getFullYear();

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(headline)}</title>
</head>
<body style="margin:0;padding:0;background-color:#0b1020;font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#1e293b;-webkit-font-smoothing:antialiased;">
  <!-- Hidden inbox preview text -->
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">
    ${escapeHtml(preheader)}
  </div>

  <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color:#eef2f7;padding:36px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="600" style="max-width:600px;width:100%;background-color:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #dbe4f0;box-shadow:0 12px 32px rgba(4,7,17,0.12);">

          <!-- Top Electric Accent Bar -->
          <tr>
            <td style="height:4px;background:linear-gradient(90deg,#22d3ee 0%,#3b82f6 50%,#6366f1 100%);background-color:#22d3ee;font-size:0;line-height:0;">&nbsp;</td>
          </tr>

          <!-- CodeStorm Brand Header -->
          <tr>
            <td align="center" style="background:linear-gradient(135deg,#040711 0%,#0c1733 55%,#1b1945 100%);background-color:#040711;padding:36px 32px 32px 32px;text-align:center;">
              <table role="presentation" border="0" cellpadding="0" cellspacing="0" align="center" style="margin:0 auto 14px auto;">
                <tr>
                  <td align="center">
                    <img src="${LOGO_URL}" alt="CodeStorm" width="52" height="52" style="display:block;width:52px;height:52px;border:0;outline:none;object-fit:contain;" />
                  </td>
                </tr>
              </table>
              <div style="font-size:24px;font-weight:800;color:#ffffff;letter-spacing:-0.4px;margin:0;">
                Code<span style="color:#22d3ee;">Storm</span>
              </div>
              <div style="margin-top:12px;">
                <span style="display:inline-block;padding:5px 14px;border-radius:999px;border:1px solid rgba(34,211,238,0.35);background-color:rgba(34,211,238,0.12);color:${badgeColor};font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1.4px;">
                  ${escapeHtml(badge)}
                </span>
              </div>
              <h1 style="margin:16px 0 6px 0;font-size:21px;font-weight:700;color:#f8fafc;line-height:1.3;">
                ${escapeHtml(headline)}
              </h1>
              <p style="margin:0;font-size:13px;color:#94a3b8;line-height:1.5;">
                ${escapeHtml(subtitle)}
              </p>
            </td>
          </tr>

          <!-- Main Body -->
          <tr>
            <td style="padding:32px 36px 28px 36px;">
              ${bodyHtml}
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color:#f8fafc;padding:24px 36px;text-align:center;border-top:1px solid #e2e8f0;">
              ${
                footerNote
                  ? `<p style="margin:0 0 8px 0;font-size:12px;color:#64748b;line-height:1.5;">${footerNote}</p>`
                  : ""
              }
              <p style="margin:0 0 6px 0;font-size:12px;color:#64748b;">
                <a href="${SITE_URL}" target="_blank" style="color:#2563eb;text-decoration:none;font-weight:600;">CodeStorm Studio</a>
                &nbsp;•&nbsp; Web, Mobile &amp; AI Engineering
                &nbsp;•&nbsp; Ranchi, India
              </p>
              <p style="margin:0;font-size:11px;color:#94a3b8;">
                © ${year} CodeStorm. All rights reserved.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

async function dispatchMail(
  recipients: string,
  subject: string,
  body: string
): Promise<boolean> {
  const mailServiceUrl = process.env.MAIL_SERVICE_URL || "";
  if (!mailServiceUrl || !recipients) {
    console.error("Missing MAIL_SERVICE_URL or recipients configuration");
    return false;
  }

  try {
    const response = await fetch(mailServiceUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ recipients, subject, body }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`Mail service error (status ${response.status}):`, errorText);
      return false;
    }

    return true;
  } catch (error) {
    console.error("Failed to send email via mail service:", error);
    return false;
  }
}

/**
 * 1) Admin Team Notification — sent when a new contact inquiry arrives.
 */
async function sendEmail({
  firstName,
  lastName,
  email,
  serviceNeeded,
  budget,
  message,
  company,
  phone,
  timeline,
}: EmailOptions): Promise<boolean> {
  const recipient = process.env.DEFAULT_EMAIL_RECEPITENT || "";
  const safeFirst = escapeHtml(firstName);
  const safeLast = escapeHtml(lastName);
  const safeEmail = escapeHtml(email);
  const safeService = escapeHtml(serviceNeeded);
  const safeMessage = escapeHtml(message).replace(/\n/g, "<br/>");
  const safeCompany = company ? escapeHtml(company) : "";
  const safePhone = phone ? escapeHtml(phone) : "";
  const safeTimeline = timeline ? escapeHtml(timeline) : "";

  const subject = `[New Lead] ${firstName} ${lastName} — ${serviceNeeded} | CodeStorm`;

  const bodyHtml = `
    <p style="margin:0 0 18px 0;font-size:15px;color:#334155;line-height:1.6;">
      Hello CodeStorm Team, a new project inquiry has just been submitted through the website contact form. Here are the details:
    </p>

    <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;margin-bottom:22px;">
      <tr>
        <td width="34%" style="padding:12px 16px;font-size:13px;font-weight:600;color:#64748b;border-bottom:1px solid #e2e8f0;">Client Name</td>
        <td width="66%" style="padding:12px 16px;font-size:14px;font-weight:700;color:#0f172a;border-bottom:1px solid #e2e8f0;">${safeFirst} ${safeLast}</td>
      </tr>
      <tr>
        <td style="padding:12px 16px;font-size:13px;font-weight:600;color:#64748b;border-bottom:1px solid #e2e8f0;">Email Address</td>
        <td style="padding:12px 16px;font-size:13px;border-bottom:1px solid #e2e8f0;">
          <a href="mailto:${safeEmail}" style="color:#0284c7;text-decoration:none;font-weight:600;">${safeEmail}</a>
        </td>
      </tr>
      ${safeCompany ? `<tr>
        <td style="padding:12px 16px;font-size:13px;font-weight:600;color:#64748b;border-bottom:1px solid #e2e8f0;">Company</td>
        <td style="padding:12px 16px;font-size:13px;color:#0f172a;border-bottom:1px solid #e2e8f0;">${safeCompany}</td>
      </tr>` : ""}
      ${safePhone ? `<tr>
        <td style="padding:12px 16px;font-size:13px;font-weight:600;color:#64748b;border-bottom:1px solid #e2e8f0;">Phone</td>
        <td style="padding:12px 16px;font-size:13px;color:#0f172a;border-bottom:1px solid #e2e8f0;">${safePhone}</td>
      </tr>` : ""}
      <tr>
        <td style="padding:12px 16px;font-size:13px;font-weight:600;color:#64748b;border-bottom:1px solid #e2e8f0;">Service Needed</td>
        <td style="padding:12px 16px;border-bottom:1px solid #e2e8f0;">
          <span style="display:inline-block;padding:4px 12px;border-radius:999px;background-color:#e0f2fe;color:#0369a1;font-size:12px;font-weight:700;">${safeService}</span>
        </td>
      </tr>
      <tr>
        <td style="padding:12px 16px;font-size:13px;font-weight:600;color:#64748b;${safeTimeline ? "border-bottom:1px solid #e2e8f0;" : ""}">Estimated Budget</td>
        <td style="padding:12px 16px;font-size:14px;font-weight:800;color:#15803d;${safeTimeline ? "border-bottom:1px solid #e2e8f0;" : ""}">${formatBudget(budget)}</td>
      </tr>
      ${safeTimeline ? `<tr>
        <td style="padding:12px 16px;font-size:13px;font-weight:600;color:#64748b;">Timeline</td>
        <td style="padding:12px 16px;font-size:13px;color:#0f172a;">${safeTimeline}</td>
      </tr>` : ""}
    </table>

    <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1.1px;color:#64748b;margin:0 0 8px 0;">
      Project Brief / Message
    </div>
    <div style="background-color:#f8fafc;border-left:4px solid #3b82f6;border-radius:0 8px 8px 0;padding:16px 18px;font-size:14px;color:#334155;line-height:1.65;margin-bottom:26px;">
      ${safeMessage}
    </div>

    <table role="presentation" border="0" cellpadding="0" cellspacing="0" align="center" style="margin:0 auto;">
      <tr>
        <td style="padding:0 6px;">
          <a href="mailto:${safeEmail}?subject=Re:%20${encodeURIComponent(serviceNeeded)}%20Inquiry" target="_blank" style="display:inline-block;padding:12px 24px;border-radius:999px;background:linear-gradient(90deg,#06b6d4,#4f46e5);background-color:#2563eb;color:#ffffff;font-size:13px;font-weight:700;text-decoration:none;">
            Reply to Client
          </a>
        </td>
        <td style="padding:0 6px;">
          <a href="${SITE_URL}/admin/dashboard" target="_blank" style="display:inline-block;padding:12px 24px;border-radius:999px;background-color:#0f172a;color:#e2e8f0;font-size:13px;font-weight:600;text-decoration:none;">
            Open Admin Cockpit
          </a>
        </td>
      </tr>
    </table>
  `;

  const html = renderCodeStormEmailShell({
    preheader: `New inquiry from ${firstName} ${lastName} for ${serviceNeeded}`,
    badge: "New Service Inquiry",
    headline: `${firstName} ${lastName} reached out`,
    subtitle: `Interested in ${serviceNeeded} • Budget: ${String(budget)}`,
    bodyHtml,
    footerNote: "Sent automatically from the CodeStorm website contact form.",
  });

  return dispatchMail(recipient, subject, html);
}

/**
 * 2) Client Acknowledgement — sent immediately to the client confirming receipt.
 */
async function sendClientAcknowledgementEmail({
  firstName,
  email,
  serviceNeeded,
  budget,
  message,
}: EmailOptions): Promise<boolean> {
  const safeFirst = escapeHtml(firstName);
  const safeService = escapeHtml(serviceNeeded);
  const safeMessage = escapeHtml(message).replace(/\n/g, "<br/>");
  const subject = `We Received Your Inquiry — CodeStorm`;

  const bodyHtml = `
    <p style="margin:0 0 16px 0;font-size:15px;color:#334155;line-height:1.65;">
      Hi <strong style="color:#0f172a;">${safeFirst}</strong>,
    </p>
    <p style="margin:0 0 22px 0;font-size:15px;color:#475569;line-height:1.65;">
      Thank you for reaching out to <strong style="color:#0f172a;">CodeStorm</strong>! Your inquiry for <strong style="color:#0284c7;">${safeService}</strong> is safely in our inbox. One of our team leads will review your scope and get back to you within <strong>24 business hours</strong>.
    </p>

    <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;margin-bottom:22px;">
      <tr>
        <td width="35%" style="padding:11px 16px;font-size:13px;font-weight:600;color:#64748b;border-bottom:1px solid #e2e8f0;">Service Requested</td>
        <td width="65%" style="padding:11px 16px;font-size:13px;font-weight:700;color:#0f172a;border-bottom:1px solid #e2e8f0;">${safeService}</td>
      </tr>
      <tr>
        <td style="padding:11px 16px;font-size:13px;font-weight:600;color:#64748b;">Estimated Budget</td>
        <td style="padding:11px 16px;font-size:13px;font-weight:700;color:#15803d;">${formatBudget(budget)}</td>
      </tr>
    </table>

    <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1.1px;color:#64748b;margin:0 0 8px 0;">
      Your Submitted Brief
    </div>
    <div style="background-color:#f8fafc;border-left:4px solid #22d3ee;border-radius:0 8px 8px 0;padding:14px 18px;font-size:13px;color:#475569;line-height:1.65;margin-bottom:26px;">
      ${safeMessage}
    </div>

    <table role="presentation" border="0" cellpadding="0" cellspacing="0" align="center" style="margin:0 auto;">
      <tr>
        <td>
          <a href="${SITE_URL}/all-projects" target="_blank" style="display:inline-block;padding:12px 28px;border-radius:999px;background:linear-gradient(90deg,#06b6d4,#4f46e5);background-color:#2563eb;color:#ffffff;font-size:13px;font-weight:700;text-decoration:none;">
            Explore Our Case Studies
          </a>
        </td>
      </tr>
    </table>
  `;

  const html = renderCodeStormEmailShell({
    preheader: `Thanks ${firstName}! We've received your ${serviceNeeded} inquiry.`,
    badge: "Inquiry Received",
    headline: "Thanks for reaching out!",
    subtitle: "We'll reply with next steps within 24 business hours.",
    bodyHtml,
    footerNote: "If you didn't submit this inquiry, you can safely ignore this email.",
  });

  return dispatchMail(email, subject, html);
}

/**
 * 3) Client Acceptance Email — sent when an admin clicks Accept.
 *    Clearly identifies which admin accepted the project.
 */
async function sendAcceptanceEmail({
  clientFirstName,
  clientEmail,
  serviceNeeded,
  budget,
  company,
  timeline,
  adminName,
  adminEmail,
  adminRole,
  adminPhone,
  adminPortfolio,
  adminGithub,
}: AcceptanceEmailOptions): Promise<boolean> {
  const safeClient = escapeHtml(clientFirstName);
  const safeService = escapeHtml(serviceNeeded);
  const safeCompany = company ? escapeHtml(company) : "";
  const safeTimeline = timeline ? escapeHtml(timeline) : "";
  const safeAdminName = escapeHtml(adminName || adminEmail);
  const safeAdminEmail = escapeHtml(adminEmail);
  const safeAdminRole = escapeHtml(adminRole || "Administrator");
  const safeAdminPhone = adminPhone ? escapeHtml(adminPhone) : "";
  const safeAdminPortfolio = adminPortfolio ? escapeHtml(adminPortfolio) : "";
  const safeAdminGithub = adminGithub ? escapeHtml(adminGithub) : "";

  const subject = `Project Accepted by ${adminName || adminEmail} — ${serviceNeeded} | CodeStorm`;

  const bodyHtml = `
    <p style="margin:0 0 16px 0;font-size:15px;color:#334155;line-height:1.65;">
      Great news, <strong style="color:#0f172a;">${safeClient}</strong>!
    </p>
    <p style="margin:0 0 22px 0;font-size:15px;color:#475569;line-height:1.65;">
      Your project inquiry for <strong style="color:#0f172a;">${safeService}</strong> has been <strong style="color:#15803d;">officially accepted</strong> by our team at CodeStorm. You&rsquo;re ready to move into discovery and kickoff.
    </p>

    <!-- Accepting Admin Card -->
    <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color:#f0f9ff;border:1px solid #bae6fd;border-radius:12px;margin-bottom:20px;">
      <tr>
        <td style="padding:18px 20px;">
          <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1.2px;color:#0369a1;margin-bottom:10px;">
            Accepted By (Your Point of Contact)
          </div>
          <div style="font-size:16px;font-weight:800;color:#0f172a;">${safeAdminName}</div>
          <div style="font-size:13px;color:#475569;margin-top:2px;">${safeAdminRole}</div>
          <div style="font-size:13px;margin-top:8px;line-height:1.7;">
            <div><strong style="color:#334155;">Email:</strong> <a href="mailto:${safeAdminEmail}" style="color:#0284c7;text-decoration:none;font-weight:600;">${safeAdminEmail}</a></div>
            ${safeAdminPhone ? `<div><strong style="color:#334155;">Phone:</strong> <a href="tel:${safeAdminPhone.replace(/\s+/g, "")}" style="color:#0284c7;text-decoration:none;font-weight:600;">${safeAdminPhone}</a></div>` : ""}
            ${safeAdminPortfolio ? `<div><strong style="color:#334155;">Portfolio:</strong> <a href="${safeAdminPortfolio}" target="_blank" style="color:#0284c7;text-decoration:none;font-weight:600;">${safeAdminPortfolio}</a></div>` : ""}
            ${safeAdminGithub ? `<div><strong style="color:#334155;">GitHub:</strong> <a href="${safeAdminGithub}" target="_blank" style="color:#0284c7;text-decoration:none;font-weight:600;">${safeAdminGithub}</a></div>` : ""}
          </div>
        </td>
      </tr>
    </table>

    <!-- Project Summary -->
    <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;margin-bottom:24px;">
      <tr>
        <td width="35%" style="padding:11px 16px;font-size:13px;font-weight:600;color:#64748b;border-bottom:1px solid #e2e8f0;">Service</td>
        <td width="65%" style="padding:11px 16px;font-size:13px;font-weight:700;color:#0f172a;border-bottom:1px solid #e2e8f0;">${safeService}</td>
      </tr>
      ${safeCompany ? `<tr>
        <td style="padding:11px 16px;font-size:13px;font-weight:600;color:#64748b;border-bottom:1px solid #e2e8f0;">Company / Project</td>
        <td style="padding:11px 16px;font-size:13px;color:#0f172a;border-bottom:1px solid #e2e8f0;">${safeCompany}</td>
      </tr>` : ""}
      <tr>
        <td style="padding:11px 16px;font-size:13px;font-weight:600;color:#64748b;${safeTimeline ? "border-bottom:1px solid #e2e8f0;" : ""}">Budget</td>
        <td style="padding:11px 16px;font-size:13px;font-weight:800;color:#15803d;${safeTimeline ? "border-bottom:1px solid #e2e8f0;" : ""}">${formatBudget(budget)}</td>
      </tr>
      ${safeTimeline ? `<tr>
        <td style="padding:11px 16px;font-size:13px;font-weight:600;color:#64748b;">Target Timeline</td>
        <td style="padding:11px 16px;font-size:13px;color:#0f172a;">${safeTimeline}</td>
      </tr>` : ""}
    </table>

    <p style="margin:0 0 26px 0;font-size:14px;color:#475569;line-height:1.6;">
      ${safeAdminName} will follow up shortly with milestones and onboarding details. Feel free to reply directly to start right away.
    </p>

    <table role="presentation" border="0" cellpadding="0" cellspacing="0" align="center" style="margin:0 auto;">
      <tr>
        <td>
          <a href="mailto:${safeAdminEmail}?subject=Re:%20${encodeURIComponent(serviceNeeded)}%20Project%20Kickoff" target="_blank" style="display:inline-block;padding:12px 28px;border-radius:999px;background:linear-gradient(90deg,#06b6d4,#4f46e5);background-color:#2563eb;color:#ffffff;font-size:13px;font-weight:700;text-decoration:none;">
            Reply to ${safeAdminName}
          </a>
        </td>
      </tr>
    </table>
  `;

  const html = renderCodeStormEmailShell({
    preheader: `Good news! ${adminName || adminEmail} accepted your ${serviceNeeded} inquiry.`,
    badge: "Project Accepted",
    badgeColor: "#4ade80",
    headline: "Your inquiry has been accepted",
    subtitle: `Approved by ${adminName || adminEmail} • ${adminRole || "Administrator"}`,
    bodyHtml,
    footerNote: `Handled by ${safeAdminName} (${safeAdminEmail}).`,
  });

  return dispatchMail(clientEmail, subject, html);
}

/**
 * 4) Client Status Update Email — sent when an admin moves an inquiry to
 *    "in-discussion" or "rejected".
 */
async function sendStatusUpdateEmail({
  clientFirstName,
  clientEmail,
  serviceNeeded,
  status,
  company,
  adminName,
  adminEmail,
  adminRole,
  adminPhone,
  adminPortfolio,
  adminGithub,
}: StatusUpdateEmailOptions): Promise<boolean> {
  const safeClient = escapeHtml(clientFirstName);
  const safeService = escapeHtml(serviceNeeded);
  const safeCompany = company ? escapeHtml(company) : "";
  const safeAdminName = escapeHtml(adminName || adminEmail);
  const safeAdminEmail = escapeHtml(adminEmail);
  const safeAdminRole = escapeHtml(adminRole || "Administrator");
  const safeAdminPhone = adminPhone ? escapeHtml(adminPhone) : "";
  const safeAdminPortfolio = adminPortfolio ? escapeHtml(adminPortfolio) : "";
  const safeAdminGithub = adminGithub ? escapeHtml(adminGithub) : "";

  const isDiscussion = status === "in-discussion";
  const subject = isDiscussion
    ? `Update on Your ${serviceNeeded} Inquiry — CodeStorm`
    : `Regarding Your ${serviceNeeded} Inquiry — CodeStorm`;

  const bodyHtml = `
    <p style="margin:0 0 16px 0;font-size:15px;color:#334155;line-height:1.65;">
      Hi <strong style="color:#0f172a;">${safeClient}</strong>,
    </p>
    <p style="margin:0 0 20px 0;font-size:15px;color:#475569;line-height:1.65;">
      ${
        isDiscussion
          ? `Your inquiry for <strong style="color:#0f172a;">${safeService}</strong>${safeCompany ? ` (${safeCompany})` : ""} is currently <strong>under review / in discussion</strong> with our team. <strong style="color:#0f172a;">${safeAdminName}</strong> may reach out shortly with follow-up questions to tailor our proposal.`
          : `Thank you for considering CodeStorm for <strong style="color:#0f172a;">${safeService}</strong>${safeCompany ? ` (${safeCompany})` : ""}. After careful review, we&rsquo;re unable to take this engagement on right now. Please feel free to reach back out anytime for future projects.`
      }
    </p>

    <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;margin-bottom:24px;">
      <tr>
        <td style="padding:14px 18px;font-size:13px;color:#475569;line-height:1.7;">
          <strong style="color:#0f172a;">Reviewed by:</strong> ${safeAdminName} (${safeAdminRole})<br/>
          <strong style="color:#0f172a;">Email:</strong> <a href="mailto:${safeAdminEmail}" style="color:#0284c7;text-decoration:none;font-weight:600;">${safeAdminEmail}</a>
          ${safeAdminPhone ? `<br/><strong style="color:#0f172a;">Phone:</strong> <a href="tel:${safeAdminPhone.replace(/\s+/g, "")}" style="color:#0284c7;text-decoration:none;font-weight:600;">${safeAdminPhone}</a>` : ""}
          ${safeAdminPortfolio ? `<br/><strong style="color:#0f172a;">Portfolio:</strong> <a href="${safeAdminPortfolio}" target="_blank" style="color:#0284c7;text-decoration:none;font-weight:600;">${safeAdminPortfolio}</a>` : ""}
          ${safeAdminGithub ? `<br/><strong style="color:#0f172a;">GitHub:</strong> <a href="${safeAdminGithub}" target="_blank" style="color:#0284c7;text-decoration:none;font-weight:600;">${safeAdminGithub}</a>` : ""}
        </td>
      </tr>
    </table>

    <table role="presentation" border="0" cellpadding="0" cellspacing="0" align="center" style="margin:0 auto;">
      <tr>
        <td>
          <a href="mailto:${safeAdminEmail}?subject=Re:%20${encodeURIComponent(serviceNeeded)}%20Inquiry" target="_blank" style="display:inline-block;padding:12px 26px;border-radius:999px;background:linear-gradient(90deg,#06b6d4,#4f46e5);background-color:#2563eb;color:#ffffff;font-size:13px;font-weight:700;text-decoration:none;">
            Reply to ${safeAdminName}
          </a>
        </td>
      </tr>
    </table>
  `;

  const html = renderCodeStormEmailShell({
    preheader: isDiscussion
      ? `Your ${serviceNeeded} inquiry is now in discussion.`
      : `An update regarding your ${serviceNeeded} inquiry.`,
    badge: isDiscussion ? "In Discussion" : "Inquiry Update",
    badgeColor: isDiscussion ? "#38bdf8" : "#cbd5e1",
    headline: isDiscussion
      ? "We're reviewing your project"
      : "Update on your inquiry",
    subtitle: `Handled by ${adminName || adminEmail}`,
    bodyHtml,
  });

  return dispatchMail(clientEmail, subject, html);
}

export {
  sendEmail,
  sendClientAcknowledgementEmail,
  sendAcceptanceEmail,
  sendStatusUpdateEmail,
};
