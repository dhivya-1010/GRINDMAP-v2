import axios from "axios";

export async function scrapeSkillRack(username) {
  try {
    // SkillRack doesn't have a public API
    const res = await axios.get(
      `https://www.skillrack.com/faces/resume.xhtml?id=${username}`,
    );

    // For now, return basic structure
    // In a real implementation, you'd need to parse the HTML or use other methods
    return {
      platform: "SKILLRACK",
      username,
      data: {
        score: 0,
        solved: 0,
        rank: 0,
        status: "success",
        message: "SkillRack scraping requires HTML parsing - placeholder data",
      },
    };
  } catch (err) {
    return {
      platform: "SKILLRACK",
      username,
      data: {
        status: "fail",
        message: err.message,
      },
    };
  }
}
