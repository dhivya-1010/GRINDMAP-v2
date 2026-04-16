# 🔥 Streak Notification System - Complete Guide

## 📋 Overview

Your faculty will receive **automatic notifications** when a student's coding streak is broken. This system is **already working** with console logging!

---

## ✅ What's Already Implemented

### 1. **Automatic Streak Tracking**
- Tracks daily coding activity from GitHub, LeetCode, and Codeforces
- Calculates consecutive days of activity
- Stores streak data in localStorage

### 2. **Streak Break Detection**
- Automatically detects when a student misses more than 1 day
- Prevents duplicate notifications
- Resets streak counter when broken

### 3. **Faculty Notification System**
- Backend API endpoint: `POST /api/notify/streak-broken`
- Sends detailed notification with:
  - Student name
  - Previous streak count
  - Days missed
  - Last activity date

### 4. **Visual Alerts for Students**
- Real-time streak status on dashboard
- Warning when streak is about to break
- Success message when streak is active

---

## 🎯 How It Works

```
Day 1: Student codes ✅ → Streak = 1
Day 2: Student codes ✅ → Streak = 2
Day 3: Student codes ✅ → Streak = 3
Day 4: Student codes ✅ → Streak = 4
Day 5: NO CODING ❌ → Still has Day 6 to code
Day 6: NO CODING ❌ → STREAK BROKEN! Faculty notified 🚨
```

---

## 🚀 Quick Start (Already Active!)

### Step 1: Start Backend
```bash
cd grindmap/backend
npm start
```

You'll see this when the server starts:
```
Server is running on port 3001
```

### Step 2: Student Uses the App
1. Login to GrindMap
2. Enter usernames (GitHub, LeetCode, Codeforces)
3. Click "Fetch All Platforms"
4. System automatically checks and updates streak

### Step 3: Faculty Checks Backend Console
When a streak breaks, you'll see:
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

## 🧪 Testing the System

### Method 1: Simulate Old Streak (Recommended)

1. **Open browser console** (F12)
2. **Run this code** to create an old streak:
```javascript
localStorage.setItem("grindmapStreak", JSON.stringify({
  count: 7,
  lastDate: "2024-01-01"  // Old date
}));
```
3. **Refresh page** and click "Fetch All Platforms"
4. **Check backend console** - you'll see the notification!

### Method 2: Natural Testing

1. Student fetches data today (creates streak)
2. Wait 2 days without fetching
3. Fetch data again - notification sent!

---

## 📧 Upgrade to Email Notifications

### Quick Setup (5 minutes):

1. **Create `.env` file** in `grindmap/backend/`:
```env
FACULTY_EMAIL=your-faculty@university.edu
EMAIL_ENABLED=true
EMAIL_USER=your-gmail@gmail.com
EMAIL_PASSWORD=your-app-password
```

2. **Install nodemailer**:
```bash
cd grindmap/backend
npm install nodemailer dotenv
```

3. **Create email service** (copy this code):

Create `backend/src/services/emailService.js`:
```javascript
import nodemailer from 'nodemailer';

export async function sendEmail(to, subject, text) {
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD,
    },
  });

  await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: to,
    subject: subject,
    text: text,
  });
}
```

4. **Done!** Emails will be sent automatically.

---

## 📱 Visual Student Alerts

Students see real-time alerts on their dashboard:

**✅ Success (Green):**
```
🔥 Great! Your 7 day streak is active!
```

**⚠️ Warning (Yellow):**
```
⚠️ Warning: Code today to maintain your 5 day streak!
```

**🚨 Danger (Red):**
```
❌ Streak broken! You missed 3 days. Faculty has been notified.
```

---

## 🎛️ Configuration

Edit `backend/src/config/notification.config.js`:

```javascript
settings: {
  minStreakToNotify: 3,      // Only notify if streak was ≥ 3 days
  dailySummaryTime: "18:00",  // Daily summary time
  includeStudentDetails: true // Include full details
}
```

---

## 📊 Notification Data Format

```json
{
  "studentName": "John Doe",
  "username": "johndoe",
  "lastActivityDate": "2024-01-15",
  "daysMissed": 3,
  "previousStreak": 7,
  "timestamp": "2024-01-18T10:30:45.000Z"
}
```

---

## 🔐 Privacy & Security

- ✅ Only tracks public coding activity
- ✅ No passwords or sensitive data sent
- ✅ Notifications sent only to configured faculty email
- ✅ Students can see their own streak status
- ✅ One notification per broken streak (no spam)

---

## 💡 Faculty Dashboard (Future Feature)

Coming soon:
- Web dashboard to view all students' streaks
- Email digest with weekly summary
- Export reports to CSV

---

## 🆘 Troubleshooting

### Notification not showing in console?
- ✅ Check backend is running (`npm start`)
- ✅ Check streak is actually broken (>1 day gap)
- ✅ Check browser console for errors

### Want to reset a student's streak?
```javascript
// In browser console:
localStorage.removeItem("grindmapStreak");
```

### Want to test without real data?
Use the simulation method above to create fake streaks.

---

## 📞 Support

For questions or issues:
1. Check backend console logs
2. Check browser console (F12)
3. Review `NOTIFICATION_SETUP.md` for advanced configuration

---

## ✨ Summary

**Current Status:** ✅ **Fully Working!**

- ✅ Streak tracking active
- ✅ Break detection working
- ✅ Console notifications enabled
- ✅ Student visual alerts active
- ⏳ Email notifications (optional upgrade)

**Faculty Action Required:**
1. Keep backend running
2. Check backend console for alerts
3. (Optional) Configure email notifications

**Student Experience:**
1. Login daily
2. Fetch platform data
3. See streak status on dashboard
4. Get warned before streak breaks

---

🎉 **You're all set!** The notification system is ready to use.

