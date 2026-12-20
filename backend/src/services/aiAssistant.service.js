import axios from "axios";

function buildRuleBasedResponse({ prompt, dna, platforms, streak }) {
  const q = prompt.toLowerCase();
  const weakest = dna.weaknesses?.[0] || "Consistency DNA";
  const strongest = dna.strengths?.[0] || "Problem-Solving DNA";

  if (q.includes("interview") || q.includes("plan") || q.includes("week")) {
    return {
      provider: "rule-based",
      reply: `Based on your GrindMap profile (${dna.archetype}, DNA avg ${dna.average}/100, ${streak?.current_streak || 0}d streak):\n\n1. Protect your ${strongest} with 2 timed Medium problems.\n2. Target your current gap (${weakest}) with 3 focused sessions this week.\n3. Sync GitHub & LeetCode after each session to update your Developer Universe.`,
    };
  }

  if (q.includes("dsa") || q.includes("graph") || q.includes("dp") || q.includes("topic")) {
    return {
      provider: "rule-based",
      reply: `Your Problem-Solving DNA is ${dna.dimensions.find((d) => d.key === "problemSolving")?.score || 0}/100 across ${platforms.length} connected platform(s). Focus next on Sliding Window, BFS/DFS Graph traversals, and 1D/2D Dynamic Programming state transitions.`,
    };
  }

  return {
    provider: "rule-based",
    reply: `GrindMap Intelligence (Rule-Based Mode — no external LLM API key configured):\n• Archetype: ${dna.archetype} (Avg DNA: ${dna.average}/100)\n• Strongest: ${strongest}\n• Growth Opportunity: ${weakest}\n\nAsk about a weekly improvement plan, interview prep, or weak DSA topics.`,
  };
}

export async function runDeveloperAssistant({ prompt, dna, platforms, streak }) {
  const geminiKey = process.env.GEMINI_API_KEY;
  const openaiKey = process.env.OPENAI_API_KEY;

  const systemContext = `You are GrindMap 3.0 AI Developer Assistant. User archetype: ${dna.archetype}, DNA avg: ${dna.average}/100, Streak: ${streak?.current_streak || 0}d, Platforms connected: ${platforms.map((p) => p.platform_name).join(", ") || "none"}. Be concise, practical, and evidence-based.`;

  if (openaiKey) {
    try {
      const res = await axios.post(
        "https://api.openai.com/v1/chat/completions",
        {
          model: "gpt-4o-mini",
          messages: [
            { role: "system", content: systemContext },
            { role: "user", content: prompt },
          ],
          max_tokens: 350,
        },
        {
          headers: { Authorization: `Bearer ${openaiKey}` },
          timeout: 15000,
        }
      );
      const reply = res.data?.choices?.[0]?.message?.content;
      if (reply) return { provider: "openai", reply };
    } catch (err) {
      console.error("OpenAI assistant fallback:", err.message);
    }
  }

  if (geminiKey) {
    try {
      const res = await axios.post(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`,
        {
          contents: [{ parts: [{ text: `${systemContext}\n\nUser: ${prompt}` }] }],
        },
        { timeout: 15000 }
      );
      const reply = res.data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (reply) return { provider: "gemini", reply };
    } catch (err) {
      console.error("Gemini assistant fallback:", err.message);
    }
  }

  return buildRuleBasedResponse({ prompt, dna, platforms, streak });
}
