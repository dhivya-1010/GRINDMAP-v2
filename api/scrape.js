module.exports = async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { platform, username } = req.body || {};
  const cleanUser = String(username || "").trim();

  if (!platform || !cleanUser) {
    return res.status(400).json({ error: "Platform and username are required" });
  }

  try {
    const key = platform.toLowerCase();

    if (key === "github") {
      const headers = {
        "User-Agent": "GrindMap-3.0-App",
        Accept: "application/vnd.github.v3+json",
      };
      const userRes = await fetch(
        `https://api.github.com/users/${encodeURIComponent(cleanUser)}`,
        { headers }
      );
      if (userRes.status === 404) {
        return res.status(404).json({ error: `GitHub user "${cleanUser}" not found`, data: null });
      }
      if (!userRes.ok) {
        return res.status(userRes.status).json({ error: "GitHub API rate limit or error", data: null });
      }
      const userData = await userRes.json();

      let events = [];
      try {
        const evRes = await fetch(
          `https://api.github.com/users/${encodeURIComponent(cleanUser)}/events/public?per_page=100`,
          { headers }
        );
        if (evRes.ok) events = await evRes.json();
      } catch {
        events = [];
      }

      const today = new Date();
      const recentActivity = (Array.isArray(events) ? events : []).filter((e) => {
        const diff = (today - new Date(e.created_at)) / 86400000;
        return diff <= 7;
      });

      const dailyMap = {};
      (Array.isArray(events) ? events : []).forEach((e) => {
        if (!e.created_at) return;
        const d = e.created_at.slice(0, 10);
        dailyMap[d] = (dailyMap[d] || 0) + 1;
      });

      return res.status(200).json({
        platform: "github",
        data: {
          publicRepos: userData.public_repos || 0,
          followers: userData.followers || 0,
          following: userData.following || 0,
          totalEvents: Array.isArray(events) ? events.length : 0,
          recentActivityCount: recentActivity.length,
          heatmap: Object.entries(dailyMap).map(([date, count]) => ({ date, count })),
          avatarUrl: userData.avatar_url || null,
          profileUrl: userData.html_url || null,
        },
      });
    }

    if (key === "leetcode") {
      const query = `
        query getUserProfile($username: String!) {
          matchedUser(username: $username) {
            username
            profile { ranking reputation }
            submitStatsGlobal { acSubmissionNum { difficulty count } }
          }
        }
      `;
      const lcRes = await fetch("https://leetcode.com/graphql", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Referer: "https://leetcode.com",
          Origin: "https://leetcode.com",
          "User-Agent": "Mozilla/5.0 (compatible; GrindMap/3.0)",
        },
        body: JSON.stringify({ query, variables: { username: cleanUser } }),
      });

      const payload = await lcRes.json();
      const matchedUser = payload?.data?.matchedUser;
      if (!matchedUser) {
        return res.status(404).json({
          platform: "leetcode",
          error: payload?.errors?.[0]?.message || `LeetCode user "${cleanUser}" not found`,
          data: null,
        });
      }

      const acList = matchedUser.submitStatsGlobal?.acSubmissionNum;
      if (!Array.isArray(acList)) {
        return res.status(403).json({
          platform: "leetcode",
          error: `LeetCode profile "${cleanUser}" stats are private`,
          data: null,
        });
      }

      const map = {};
      acList.forEach((e) => {
        if (e?.difficulty) map[e.difficulty] = Number(e.count) || 0;
      });
      const easySolved = map.Easy ?? 0;
      const mediumSolved = map.Medium ?? 0;
      const hardSolved = map.Hard ?? 0;
      const totalSolved = map.All ?? easySolved + mediumSolved + hardSolved;

      return res.status(200).json({
        platform: "leetcode",
        data: {
          totalSolved,
          easySolved,
          mediumSolved,
          hardSolved,
          ranking: matchedUser.profile?.ranking ?? 0,
          reputation: matchedUser.profile?.reputation ?? 0,
        },
      });
    }

    if (key === "codeforces") {
      const [infoRes, statusRes] = await Promise.all([
        fetch(`https://codeforces.com/api/user.info?handles=${encodeURIComponent(cleanUser)}`),
        fetch(`https://codeforces.com/api/user.status?handle=${encodeURIComponent(cleanUser)}`),
      ]);
      const infoJson = await infoRes.json();
      const statusJson = await statusRes.json();

      if (infoJson.status !== "OK") {
        return res.status(404).json({
          platform: "codeforces",
          error: infoJson.comment || `Codeforces user "${cleanUser}" not found`,
          data: null,
        });
      }

      const userInfo = infoJson.result?.[0];
      const submissions = statusJson.result || [];
      const solvedSet = new Set();
      let todaySubmissions = 0;
      const todayString = new Date().toDateString();

      submissions.forEach((sub) => {
        if (new Date(sub.creationTimeSeconds * 1000).toDateString() === todayString) {
          todaySubmissions++;
        }
        if (sub.verdict === "OK") {
          solvedSet.add(`${sub.problem.contestId}-${sub.problem.index}`);
        }
      });

      return res.status(200).json({
        platform: "codeforces",
        data: {
          rating: userInfo?.rating || 0,
          maxRating: userInfo?.maxRating || 0,
          rank: userInfo?.rank || "unrated",
          solved: solvedSet.size,
          todaySubmissions,
        },
      });
    }

    return res.status(400).json({ error: "Unsupported platform" });
  } catch (err) {
    return res.status(500).json({ error: err.message || "Failed to scrape platform" });
  }
}
