export function normalizeGitHub(rawData) {
  if (rawData.data.status === "fail") {
    return {
      platform: "github",
      error: rawData.data.message,
      statusCode: rawData.data.statusCode || 400,
      data: null,
    };
  }

  return {
    platform: "github",
    data: {
      publicRepos: rawData.data.publicRepos || 0,
      followers: rawData.data.followers || 0,
      following: rawData.data.following || 0,
      totalEvents: rawData.data.totalEvents || 0,
      recentActivityCount: rawData.data.recentActivityCount || 0,
      heatmap: rawData.data.heatmap || [],
      avatarUrl: rawData.data.avatarUrl || null,
      profileUrl: rawData.data.profileUrl || null,
    },
  };
}
