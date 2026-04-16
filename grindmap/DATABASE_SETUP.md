# 🗄️ PostgreSQL Database Setup for GrindMap

This guide will help you set up PostgreSQL to store streak notifications.

---

## 📋 What You'll Store

All streak broken notifications will be saved to PostgreSQL with:
- Student email
- Student name
- Previous streak count
- Days missed
- Last activity date
- Notification timestamp

---

## 🚀 Quick Setup

### Step 1: Install PostgreSQL

#### Windows:
1. Download from: https://www.postgresql.org/download/windows/
2. Run installer (use default settings)
3. Remember the password you set for `postgres` user!

#### Mac:
```bash
brew install postgresql
brew services start postgresql
```

#### Linux:
```bash
sudo apt-get update
sudo apt-get install postgresql postgresql-contrib
sudo service postgresql start
```

---

### Step 2: Create Database

Open terminal/command prompt and run:

```bash
# Login to PostgreSQL
psql -U postgres

# Create database (inside psql)
CREATE DATABASE grindmap;

# Exit psql
\q
```

**Windows Users**: Use "SQL Shell (psql)" from Start Menu

---

### Step 3: Install Database Library

In your backend folder:

```bash
cd grindmap/backend
npm install pg dotenv
```

---

### Step 4: Configure Environment

Create `.env` file in `grindmap/backend/`:

```env
# Database Configuration
DB_USER=postgres
DB_HOST=localhost
DB_NAME=grindmap
DB_PASSWORD=your_postgres_password
DB_PORT=5432
```

**Replace `your_postgres_password` with your actual password!**

---

### Step 5: Start Backend

```bash
cd grindmap/backend
npm start
```

You should see:
```
✅ Connected to PostgreSQL database
✅ Database tables initialized successfully
Server is running on port 3001
```

---

## ✅ Verify Database

### Check Tables Were Created:

```bash
psql -U postgres -d grindmap
```

Then run:
```sql
\dt
```

You should see:
```
              List of relations
 Schema |         Name          | Type  |  Owner   
--------+-----------------------+-------+----------
 public | streak_notifications  | table | postgres
```

### View Table Structure:

```sql
\d streak_notifications
```

---

## 🧪 Test the System

### 1. Trigger a Notification

Use the browser console test from before:
```javascript
localStorage.setItem("grindmapStreak", JSON.stringify({
  count: 5,
  lastDate: "2024-01-01"
}));
```

Then fetch platforms.

### 2. Check Backend Console

You'll see:
```
✅ Notification saved to database with ID: 1
```

### 3. Query the Database

```bash
psql -U postgres -d grindmap
```

```sql
SELECT * FROM streak_notifications;
```

You should see your notification!

---

## 📊 API Endpoints

### Get Your Notification History

```http
GET http://localhost:3001/api/notify/history/your-email@example.com
```

### Get Your Statistics

```http
GET http://localhost:3001/api/notify/stats/your-email@example.com
```

Returns:
```json
{
  "success": true,
  "data": {
    "total_breaks": 3,
    "avg_streak": 6.5,
    "longest_streak": 10,
    "total_days_missed": 12
  }
}
```

### Get All Notifications (Admin)

```http
GET http://localhost:3001/api/notify/all
```

---

## 💡 Example Queries

### Get last 10 notifications:

```sql
SELECT * FROM streak_notifications 
ORDER BY notification_sent_at DESC 
LIMIT 10;
```

### Get all notifications for a student:

```sql
SELECT * FROM streak_notifications 
WHERE student_email = 'student@example.com'
ORDER BY notification_sent_at DESC;
```

### Count total streak breaks:

```sql
SELECT student_email, COUNT(*) as breaks
FROM streak_notifications
GROUP BY student_email
ORDER BY breaks DESC;
```

### Get average streak length:

```sql
SELECT AVG(previous_streak) as avg_streak
FROM streak_notifications;
```

---

## 🔧 Troubleshooting

### "Connection refused" error?

**Check if PostgreSQL is running:**

Windows:
```bash
# Check service status
sc query postgresql-x64-15
```

Mac:
```bash
brew services list
```

Linux:
```bash
sudo service postgresql status
```

### "password authentication failed"?

Update `.env` with correct password:
```env
DB_PASSWORD=your_actual_password
```

### "database grindmap does not exist"?

Create it:
```bash
psql -U postgres
CREATE DATABASE grindmap;
\q
```

---

## 📱 Frontend Integration (Future)

You can create a dashboard page to show notification history:

```javascript
// Fetch your notification history
const response = await fetch(
  `http://localhost:3001/api/notify/history/${userEmail}`
);
const data = await response.json();

// Display data.data (array of notifications)
```

---

## 🎯 Summary

**What We Set Up:**

✅ PostgreSQL database (`grindmap`)  
✅ Table (`streak_notifications`)  
✅ Database service (handles all queries)  
✅ API endpoints (get history, stats)  
✅ Auto-save on streak break  

**What Happens Now:**

1. Student's streak breaks
2. Frontend sends notification to backend
3. Backend saves to PostgreSQL **automatically**
4. You can query history anytime!

---

## 🚀 Next Steps

- ✅ Database is working!
- 📧 Add email notifications (nodemailer)
- 📊 Create admin dashboard
- 📈 Add data visualization

---

**You're all set!** Every streak break is now permanently stored in PostgreSQL. 🎉

