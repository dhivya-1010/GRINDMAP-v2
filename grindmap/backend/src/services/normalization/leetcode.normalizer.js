export function normalizeLeetCode(rawData) {
  if (rawData.data.status === "fail") {
    console.error("LeetCode normalizer error:", rawData.data.message);
    return {
      platform: "leetcode",
      error: rawData.data.message,
      data: null,
    };
  }

  console.log("LeetCode raw data:", rawData.data);

  return {
    platform: "leetcode",
    data: {
      totalSolved: rawData.data.totalSolved || 0,
      easySolved: rawData.data.easySolved || 0,
      mediumSolved: rawData.data.mediumSolved || 0,
      hardSolved: rawData.data.hardSolved || 0,
      ranking: rawData.data.ranking || 0,
      reputation: rawData.data.reputation || 0,
    },
  };
}
