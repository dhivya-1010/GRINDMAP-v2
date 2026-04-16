import axios from "axios";

export async function scrapeAtCoder(username) {
  try {
    // AtCoder doesn't have a public API, we'll scrape the HTML page
    const res = await axios.get(`https://atcoder.jp/users/${username}`);

    // For now, return basic structure
    // In a real implementation, you'd need to parse the HTML
    return {
      platform: "ATCODER",
      username,
      data: {
        rating: 0,
        rank: "unranked",
        solved: 0,
        status: "success",
        message: "AtCoder scraping requires HTML parsing - placeholder data",
      },
    };
  } catch (err) {
    return {
      platform: "ATCODER",
      username,
      data: {
        status: "fail",
        message: err.message,
      },
    };
  }
}
