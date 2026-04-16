export function normalizeAtCoder(rawData) {
  if (rawData.data.status === "fail") {
    return {
      platform: "atcoder",
      error: rawData.data.message,
      data: null
    };
  }

  return {
    platform: "atcoder",
    data: {
      rating: rawData.data.rating || 0,
      rank: rawData.data.rank || "unranked",
      solved: rawData.data.solved || 0
    }
  };
}

