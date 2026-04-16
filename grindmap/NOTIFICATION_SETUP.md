# 📧 GrindMap Streak Notification Setup

This guide explains how to set up automatic notifications to faculty when a student's coding streak is broken.

## 🎯 How It Works

1. **Student logs in** and fetches their platform data daily
2. **System checks streak** - if the student hasn't coded for more than 1 day, the streak is broken
3. **Notification is sent** to the faculty automatically
4. **Faculty receives alert** with student name, days missed, and previous streak count

---

## 🔧 Quick Setup (Console Logging - Already Working!)

By default, notifications are **logged to the backend console**. This is already configured and working!

### Test It:
1. Start the backend: `cd grindmap/backend && npm start`
2. When a streak breaks, you'll see this in the backend console:

```
============================================================
🚨 STREAK BROKEN ALERT 🚨

Student: admin
Username: admin
Previous Streak: 5 days 🔥
Last Activity: 2024-01-15
Days Missed: 3
Alert Time: 1/18/2024, 10:30:45 AM

The student has not maintained their daily coding streak.
============================================================
```

---

## 📧 Email Notifications (Optional)

To send actual emails to faculty:

### 1. Create a `.env` file in `grindmap/backend/`:

```env
# Faculty Email
FACULTY_EMAIL=professor@university.edu
FACULTY_NAME=Dr. Smith

# Email Configuration (Gmail example)
EMAIL_ENABLED=true
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
```

### 2. Install nodemailer:

```bash
cd grindmap/backend
npm install nodemailer dotenv
```

### 3. Update the notification controller to send emails:

Edit `backend/src/controllers/notification.controller.js` and uncomment the email sending code.

---

## 📱 SMS Notifications (Optional - Twilio)

### 1. Sign up for Twilio (free trial available)

### 2. Add to `.env`:

```env
SMS_ENABLED=true
TWILIO_ACCOUNT_SID=your_account_sid
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_FROM_NUMBER=+1234567890
FACULTY_PHONE=+1987654321
```

### 3. Install Twilio:

```bash
npm install twilio
```

---

## 💬 Discord/Slack Webhooks (Easy Alternative)

### Discord Setup:
1. Create a Discord server
2. Create a webhook in Server Settings → Integrations → Webhooks
3. Add to `.env`:

```env
DISCORD_ENABLED=true
DISCORD_WEBHOOK_URL=https://discord.com/api/webhooks/...
```

### Slack Setup:
1. Create a Slack workspace
2. Create an Incoming Webhook
3. Add to `.env`:

```env
SLACK_ENABLED=true
SLACK_WEBHOOK_URL=https://hooks.slack.com/services/...
```

---

## 🎛️ Configuration Options

Edit `backend/src/config/notification.config.js`:

```javascript
settings: {
  // Only notify if streak was at least this long
  minStreakToNotify: 3,
  
  // Send daily summary at this time
  dailySummaryTime: "18:00",
  
  // Include student details
  includeStudentDetails: true,
}
```

---

## 🧪 Testing the Notification System

### Test Scenario 1: Simulate Streak Break
1. Login to GrindMap
2. Fetch platform data (this sets today's streak)
3. Manually change `grindmapStreak` in localStorage:
   ```javascript
   // In browser console:
   localStorage.setItem("grindmapStreak", JSON.stringify({
     count: 5,
     lastDate: "2024-01-10" // Old date
   }));
   ```
4. Fetch data again - notification will be sent!

### Test Scenario 2: Check Backend Logs
```bash
cd grindmap/backend
npm start
```

Watch the console for streak broken alerts.

---

## 📊 What Information is Sent?

When a streak breaks, the notification includes:

- **Student Name** (from login)
- **Username** (from login)
- **Previous Streak** (e.g., "5 days")
- **Last Activity Date** (e.g., "2024-01-15")
- **Days Missed** (e.g., "3")
- **Timestamp** (when alert was triggered)

---

## 🚀 Currently Active

✅ **Console logging** - Working immediately!  
⏳ **Email** - Requires configuration  
⏳ **SMS** - Requires Twilio setup  
⏳ **Discord/Slack** - Requires webhook setup  

---

## 💡 For Your Faculty

Simply ask them for their preferred notification method:

1. **"Check backend logs"** - No setup needed, already working
2. **Email** - Give them the email setup instructions
3. **SMS** - Requires Twilio account
4. **Discord/Slack** - Easy webhook setup

---

## 📝 Notes

- Notifications are sent **only once per broken streak** to avoid spam
- The system checks streak **when student fetches data**
- Streak must be **at least 1 day** before notifications are sent
- You can configure minimum streak length in the config file

---

## 🆘 Troubleshooting

**Q: Notification not sending?**  
A: Check backend console for errors. Ensure backend is running.

**Q: Getting duplicate notifications?**  
A: The system prevents this automatically using localStorage flags.

**Q: Want to test without breaking actual streak?**  
A: Manually modify localStorage as shown in testing section.

---

**Ready to use!** The console logging is already active. For other methods, follow the setup instructions above. 🎉

