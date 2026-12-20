import { supabaseAdmin } from "../config/supabase.js";

export async function saveNotification({
  userId = null,
  studentEmail,
  studentName = null,
  username = null,
  previousStreak,
  daysMissed,
  lastActivityDate,
}) {
  try {
    const { data, error } = await supabaseAdmin
      .from("streak_notifications")
      .insert({
        user_id: userId,
        student_email: studentEmail,
        student_name: studentName,
        username,
        previous_streak: previousStreak,
        days_missed: daysMissed,
        last_activity_date: lastActivityDate,
      })
      .select()
      .single();

    if (error) return { success: false, error: error.message };
    return { success: true, data };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

export async function getNotificationsByStudent(studentEmail, limit = 50) {
  try {
    const { data, error } = await supabaseAdmin
      .from("streak_notifications")
      .select("*")
      .eq("student_email", studentEmail)
      .order("notification_sent_at", { ascending: false })
      .limit(limit);

    if (error) return { success: false, error: error.message };
    return { success: true, data: data || [], count: (data || []).length };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

export { getNotificationsByStudent as getNotificationsByEmail };

export async function getAllNotifications(limit = 100) {
  try {
    const { data, error } = await supabaseAdmin
      .from("streak_notifications")
      .select("*")
      .order("notification_sent_at", { ascending: false })
      .limit(limit);

    if (error) return { success: false, error: error.message };
    return { success: true, data: data || [], count: (data || []).length };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

export async function getStudentStats(studentEmail) {
  try {
    const { data, error } = await supabaseAdmin
      .from("streak_notifications")
      .select("previous_streak, days_missed, notification_sent_at")
      .eq("student_email", studentEmail);

    if (error) return { success: false, error: error.message };
    const rows = data || [];
    if (rows.length === 0) {
      return {
        success: true,
        data: {
          totalNotifications: 0,
          maxStreakBroken: 0,
          avgDaysMissed: 0,
          lastNotification: null,
        },
      };
    }

    const totalNotifications = rows.length;
    const maxStreakBroken = Math.max(...rows.map((r) => r.previous_streak || 0));
    const avgDaysMissed =
      rows.reduce((sum, r) => sum + (r.days_missed || 0), 0) / totalNotifications;
    const lastNotification = rows
      .map((r) => r.notification_sent_at)
      .sort()
      .pop();

    return {
      success: true,
      data: {
        totalNotifications,
        maxStreakBroken,
        avgDaysMissed: Number(avgDaysMissed.toFixed(2)),
        lastNotification,
      },
    };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

export async function deleteOldNotifications(daysOld = 90) {
  try {
    const cutoff = new Date(
      Date.now() - daysOld * 24 * 60 * 60 * 1000
    ).toISOString();
    const { data, error } = await supabaseAdmin
      .from("streak_notifications")
      .delete()
      .lt("notification_sent_at", cutoff)
      .select("id");

    if (error) return { success: false, error: error.message };
    return { success: true, deletedCount: data?.length || 0 };
  } catch (error) {
    return { success: false, error: error.message };
  }
}
