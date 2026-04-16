/**
 * Notification Configuration
 * Configure faculty contact details and notification methods
 */

export const notificationConfig = {
  // Faculty email address (update with actual faculty email)
  facultyEmail: process.env.FACULTY_EMAIL || "faculty@university.edu",

  // Faculty name
  facultyName: process.env.FACULTY_NAME || "Professor",

  // Email configuration (if using email notifications)
  email: {
    enabled: process.env.EMAIL_ENABLED === "true" || false,
    service: "gmail", // or "smtp"
    host: process.env.EMAIL_HOST || "smtp.gmail.com",
    port: process.env.EMAIL_PORT || 587,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER || "",
      pass: process.env.EMAIL_PASSWORD || "",
    },
  },

  // SMS configuration (if using Twilio)
  sms: {
    enabled: process.env.SMS_ENABLED === "true" || false,
    accountSid: process.env.TWILIO_ACCOUNT_SID || "",
    authToken: process.env.TWILIO_AUTH_TOKEN || "",
    fromNumber: process.env.TWILIO_FROM_NUMBER || "",
    toNumber: process.env.FACULTY_PHONE || "",
  },

  // Discord webhook (alternative notification method)
  discord: {
    enabled: process.env.DISCORD_ENABLED === "true" || false,
    webhookUrl: process.env.DISCORD_WEBHOOK_URL || "",
  },

  // Slack webhook (alternative notification method)
  slack: {
    enabled: process.env.SLACK_ENABLED === "true" || false,
    webhookUrl: process.env.SLACK_WEBHOOK_URL || "",
  },

  // General settings
  settings: {
    // Minimum streak count before sending notifications
    minStreakToNotify: 3,
    // Send daily summary at specific time (24-hour format, e.g., "18:00")
    dailySummaryTime: "18:00",
    // Include student details in notification
    includeStudentDetails: true,
  },
};

// Helper function to get enabled notification methods
export function getEnabledNotificationMethods() {
  const methods = [];
  
  if (notificationConfig.email.enabled) methods.push("email");
  if (notificationConfig.sms.enabled) methods.push("sms");
  if (notificationConfig.discord.enabled) methods.push("discord");
  if (notificationConfig.slack.enabled) methods.push("slack");
  
  return methods.length > 0 ? methods : ["console"]; // Default to console logging
}

