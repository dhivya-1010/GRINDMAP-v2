export function normalizeLeetCode(rawData) {
  if (!rawData?.data || rawData.data.status === "fail") {
    const message = rawData?.data?.message || "Failed to retrieve LeetCode data";
    console.error("LeetCode normalizer error:", message);
    return {
      platform: "leetcode",
      error: message,
      statusCode: rawData?.data?.statusCode || 422,
      data: null,
    };
  }

  return {
    platform: "leetcode",
    data: {
      totalSolved: rawData.data.totalSolved ?? 0,
      easySolved: rawData.data.easySolved ?? 0,
      mediumSolved: rawData.data.mediumSolved ?? 0,
      hardSolved: rawData.data.hardSolved ?? 0,
      ranking: rawData.data.ranking ?? 0,
      reputation: rawData.data.reputation ?? 0,
    },
  };
}
