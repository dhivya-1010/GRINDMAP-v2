import { scrapeGitHub } from "../services/scraping/github.scraper.js";
import { scrapeCodeforces } from "../services/scraping/codeforces.scraper.js";
import { scrapeLeetCode } from "../services/scraping/leetcode.scraper.js";
import { normalizeGitHub } from "../services/normalization/github.normalizer.js";
import { normalizeCodeforces } from "../services/normalization/codeforces.normalizer.js";
import { normalizeLeetCode } from "../services/normalization/leetcode.normalizer.js";

export const scrapePlatform = async (req, res) => {
  const { platform, username } = req.body;

  if (!platform || !username || !String(username).trim()) {
    return res
      .status(400)
      .json({ error: "Platform and username are required" });
  }

  try {
    let rawData;
    let normalizedData;

    switch (platform.toLowerCase()) {
      case "github":
        rawData = await scrapeGitHub(username.trim());
        normalizedData = normalizeGitHub(rawData);
        break;
      case "codeforces":
        rawData = await scrapeCodeforces(username.trim());
        normalizedData = normalizeCodeforces(rawData);
        break;
      case "leetcode":
        rawData = await scrapeLeetCode(username.trim());
        normalizedData = normalizeLeetCode(rawData);
        break;
      default:
        return res.status(400).json({ error: "Unsupported platform" });
    }

    if (normalizedData.error) {
      return res.status(normalizedData.statusCode || 422).json({
        platform: normalizedData.platform,
        error: normalizedData.error,
        data: null,
      });
    }

    return res.json(normalizedData);
  } catch (error) {
    console.error("Scraping error:", error);
    return res.status(500).json({ error: "Failed to scrape data" });
  }
};
