export function normalizeCodeforces(rawData) {
  if (rawData.data.status === "fail") {
    return {
      platform: "codeforces",
      error: rawData.data.message,
      data: null,
    };
  }

  return {
    platform: "codeforces",
    data: {
      rating: rawData.data.rating || 0,
      maxRating: rawData.data.maxRating || 0,
      rank: rawData.data.rank || "unrated",
      solved: rawData.data.solved || 0,
      todaySubmissions: rawData.data.todaySubmissions || 0,
    },
  };
}
