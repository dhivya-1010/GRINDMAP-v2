import axios from "axios";

const GITHUB_HEADERS = {
  "User-Agent": "GrindMap-2.0-App",
  Accept: "application/vnd.github.v3+json",
};

export async function scrapeGitHub(username) {
  try {
    const cleanUsername = encodeURIComponent(username.trim());
    const userRes = await axios.get(
      `https://api.github.com/users/${cleanUsername}`,
      { headers: GITHUB_HEADERS, timeout: 15000 }
    );
    const userData = userRes.data;

    let events = [];
    try {
      const eventsRes = await axios.get(
        `https://api.github.com/users/${cleanUsername}/events/public?per_page=100`,
        { headers: GITHUB_HEADERS, timeout: 15000 }
      );
      events = Array.isArray(eventsRes.data) ? eventsRes.data : [];
    } catch {
      events = [];
    }

    const today = new Date();
    const recentActivity = events.filter((event) => {
      const eventDate = new Date(event.created_at);
      const diffDays = (today - eventDate) / (1000 * 60 * 60 * 24);
      return diffDays <= 7;
    });

    const dailyMap = {};
    events.forEach((event) => {
      if (!event.created_at) return;
      const dateStr = event.created_at.slice(0, 10);
      dailyMap[dateStr] = (dailyMap[dateStr] || 0) + 1;
    });

    const heatmap = Object.entries(dailyMap).map(([date, count]) => ({
      date,
      count,
    }));

    return {
      platform: "GITHUB",
      username,
      data: {
        publicRepos: userData.public_repos || 0,
        followers: userData.followers || 0,
        following: userData.following || 0,
        totalEvents: events.length,
        recentActivityCount: recentActivity.length,
        heatmap,
        avatarUrl: userData.avatar_url || null,
        profileUrl: userData.html_url || `https://github.com/${cleanUsername}`,
        message: "retrieved",
        status: "success",
      },
    };
  } catch (err) {
    const status = err.response?.status;
    let message = err.message;
    if (status === 404) {
      message = `GitHub user "${username}" not found`;
    } else if (status === 403 || status === 429) {
      message = "GitHub API rate limit exceeded. Please try again later.";
    }
    return {
      platform: "GITHUB",
      username,
      data: {
        status: "fail",
        statusCode: status || 500,
        message,
      },
    };
  }
}
