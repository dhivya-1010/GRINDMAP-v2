import axios from "axios";

export async function scrapeGitHub(username) {
  try {
    // Fetch user profile data
    const userRes = await axios.get(`https://api.github.com/users/${username}`);
    const userData = userRes.data;

    // Fetch public events
    const eventsRes = await axios.get(
      `https://api.github.com/users/${username}/events/public`,
    );
    const events = eventsRes.data;

    const today = new Date();

    // Count events in the last 7 days (simple activity metric)
    const recentActivity = events.filter((event) => {
      const eventDate = new Date(event.created_at);
      const diffDays = (today - eventDate) / (1000 * 60 * 60 * 24);
      return diffDays <= 7;
    });

    return {
      platform: "GITHUB",
      username,
      data: {
        publicRepos: userData.public_repos || 0,
        followers: userData.followers || 0,
        following: userData.following || 0,
        totalEvents: events.length,
        recentActivityCount: recentActivity.length,
        message: "retrieved",
        status: "success",
      },
    };
  } catch (err) {
    return {
      platform: "GITHUB",
      username,
      data: {
        status: "fail",
        message: err.message,
      },
    };
  }
}
