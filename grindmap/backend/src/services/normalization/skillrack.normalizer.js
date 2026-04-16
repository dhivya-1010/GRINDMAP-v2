export function normalizeSkillRack(rawData) {
  if (rawData.data.status === "fail") {
    return {
      platform: "skillrack",
      error: rawData.data.message,
      data: null
    };
  }

  return {
    platform: "skillrack",
    data: {
      score: rawData.data.score || 0,
      solved: rawData.data.solved || 0,
      rank: rawData.data.rank || 0
    }
  };
}

