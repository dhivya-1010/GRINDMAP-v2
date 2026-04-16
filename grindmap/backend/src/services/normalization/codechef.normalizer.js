export function normalizeCodeChef(rawData) {
  if (rawData.data.status === "fail") {
    return {
      platform: "codechef",
      error: rawData.data.message,
      data: null
    };
  }

  return {
    platform: "codechef",
    data: {
      rating: rawData.data.rating || 0,
      stars: rawData.data.stars || 0,
      solved: rawData.data.solved || 0,
      todaySubmissions: rawData.data.todaySubmissions || 0
    }
  };
}

