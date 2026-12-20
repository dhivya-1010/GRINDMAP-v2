import axios from "axios";

export async function scrapeCodeforces(username) {
  try {
    const [infoRes, statusRes] = await Promise.all([
      axios.get(`https://codeforces.com/api/user.info?handles=${username}`),
      axios.get(`https://codeforces.com/api/user.status?handle=${username}`),
    ]);

    const userInfo = infoRes.data.result?.[0];
    const submissions = statusRes.data.result || [];

    // Count unique solved problems
    const solvedSet = new Set();
    let todaySubmissions = 0;
    const todayString = new Date().toDateString();

    submissions.forEach((sub) => {
      const submissionDate = new Date(
        sub.creationTimeSeconds * 1000,
      ).toDateString();

      if (submissionDate === todayString) {
        todaySubmissions++;
      }

      if (sub.verdict === "OK") {
        solvedSet.add(`${sub.problem.contestId}-${sub.problem.index}`);
      }
    });

    return {
      platform: "CODEFORCES",
      username,
      data: {
        rating: userInfo?.rating || 0,
        maxRating: userInfo?.maxRating || 0,
        rank: userInfo?.rank || "unrated",
        solved: solvedSet.size,
        todaySubmissions,
        status: "success",
        message: "retrieved",
      },
    };
  } catch (err) {
    return {
      platform: "CODEFORCES",
      username,
      data: {
        status: "fail",
        message: err.message,
      },
    };
  }
}
