import axios from "axios";

const LEETCODE_GRAPHQL_URL = "https://leetcode.com/graphql";

const USER_PROFILE_QUERY = `
  query getUserProfile($username: String!) {
    matchedUser(username: $username) {
      username
      profile {
        ranking
        reputation
      }
      submitStatsGlobal {
        acSubmissionNum {
          difficulty
          count
        }
      }
    }
  }
`;

export async function scrapeLeetCode(username) {
  const cleanUsername = String(username || "").trim();
  if (!cleanUsername) {
    return {
      platform: "LEETCODE",
      username: cleanUsername,
      data: {
        status: "fail",
        statusCode: 400,
        message: "LeetCode username is required",
      },
    };
  }

  try {
    const response = await axios.post(
      LEETCODE_GRAPHQL_URL,
      {
        query: USER_PROFILE_QUERY,
        variables: { username: cleanUsername },
      },
      {
        headers: {
          "Content-Type": "application/json",
          Referer: "https://leetcode.com",
          Origin: "https://leetcode.com",
          "User-Agent": "Mozilla/5.0 (compatible; GrindMap/2.0)",
        },
        timeout: 15000,
      }
    );

    const payload = response.data;
    const matchedUser = payload?.data?.matchedUser;

    if (!matchedUser) {
      const apiMsg = payload?.errors?.[0]?.message;
      return {
        platform: "LEETCODE",
        username: cleanUsername,
        data: {
          status: "fail",
          statusCode: 404,
          message: apiMsg || `LeetCode user "${cleanUsername}" not found`,
        },
      };
    }

    const acList = matchedUser.submitStatsGlobal?.acSubmissionNum;
    if (!Array.isArray(acList)) {
      return {
        platform: "LEETCODE",
        username: cleanUsername,
        data: {
          status: "fail",
          statusCode: 403,
          message: `LeetCode profile "${cleanUsername}" stats are private or unavailable`,
        },
      };
    }

    const countByDiff = {};
    acList.forEach((entry) => {
      if (entry?.difficulty) {
        countByDiff[entry.difficulty] = Number(entry.count) || 0;
      }
    });

    const easySolved = countByDiff.Easy ?? 0;
    const mediumSolved = countByDiff.Medium ?? 0;
    const hardSolved = countByDiff.Hard ?? 0;
    const totalSolved =
      countByDiff.All ?? easySolved + mediumSolved + hardSolved;

    return {
      platform: "LEETCODE",
      username: matchedUser.username || cleanUsername,
      data: {
        totalSolved,
        easySolved,
        mediumSolved,
        hardSolved,
        ranking: matchedUser.profile?.ranking ?? 0,
        reputation: matchedUser.profile?.reputation ?? 0,
        status: "success",
        message: "retrieved",
      },
    };
  } catch (err) {
    const httpStatus = err.response?.status;
    let statusCode = httpStatus || 502;
    let message = "Failed to fetch LeetCode data";

    if (httpStatus === 429) {
      message = "LeetCode rate limit exceeded. Please wait a moment and retry.";
    } else if (httpStatus === 403) {
      message = "LeetCode blocked the request or profile is private.";
    } else if (err.code === "ECONNABORTED") {
      statusCode = 504;
      message = "LeetCode request timed out. Please retry.";
    } else if (err.message) {
      message = err.message;
    }

    console.error("LeetCode scraper error:", message);
    return {
      platform: "LEETCODE",
      username: cleanUsername,
      data: {
        status: "fail",
        statusCode,
        message,
      },
    };
  }
}
