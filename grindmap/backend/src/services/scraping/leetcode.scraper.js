import axios from "axios";

export async function scrapeLeetCode(username) {
  try {
    // Using leetcode-stats-api.herokuapp.com - most stable option
    const url = `https://leetcode-stats-api.herokuapp.com/${username}`;
    const response = await axios.get(url, { timeout: 20000 });

    const data = response.data;

    return {
      platform: "LEETCODE",
      username,
      data: {
        totalSolved: data.totalSolved || 0,
        easySolved: data.easySolved || 0,
        mediumSolved: data.mediumSolved || 0,
        hardSolved: data.hardSolved || 0,
        ranking: data.ranking || 0,
        contributionPoints: data.contributionPoints || 0,
        reputation: data.reputation || 0,
        status: "success",
        message: "retrieved",
      },
    };
  } catch (err) {
    console.error("LeetCode scraper error:", err.message);
    return {
      platform: "LEETCODE",
      username,
      data: {
        status: "fail",
        message: err.message || "Failed to fetch LeetCode data",
      },
    };
  }
}
