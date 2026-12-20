const API_BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:3001";

export const notificationService = {
  async sendStreakBrokenNotification(data) {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/notify/streak-broken`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            studentEmail: data.studentEmail,
            studentName: data.studentName,
            username: data.username,
            lastActivityDate: data.lastActivityDate,
            daysMissed: data.daysMissed,
            previousStreak: data.previousStreak,
            timestamp: new Date().toISOString(),
          }),
        }
      );

      if (response.ok) {
        return { success: true };
      }
      return { success: false, error: "API error" };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },

  async checkAndNotifyStreakBreak(streakData, hasActivityToday, authProfile = null) {
    const today = new Date().toISOString().split("T")[0];
    if (!streakData.lastDate || !streakData.count) return;

    const lastDate = new Date(streakData.lastDate);
    const todayDate = new Date(today);
    const daysDifference = Math.floor(
      (todayDate - lastDate) / (1000 * 60 * 60 * 24)
    );

    if (!hasActivityToday && daysDifference > 1) {
      const email = authProfile?.email || "unknown@example.com";
      const name = authProfile?.fullName || email.split("@")[0] || "Student";

      await this.sendStreakBrokenNotification({
        studentEmail: email,
        studentName: name,
        username: authProfile?.username || email,
        lastActivityDate: streakData.lastDate,
        daysMissed: daysDifference,
        previousStreak: streakData.count,
      });

      localStorage.setItem("streakBrokenNotificationSent", today);
    }
  },

  async showBrowserNotification(message) {
    if ("Notification" in window) {
      const permission = await Notification.requestPermission();
      if (permission === "granted") {
        new Notification("GrindMap Streak Alert", {
          body: message,
          icon: "/logo192.png",
        });
      }
    }
  },
};
