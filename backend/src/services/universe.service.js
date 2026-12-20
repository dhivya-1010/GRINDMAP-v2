function clampScore(value) {
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function computeDeveloperDna({ platforms = [], activities = [], streak = null }) {
  const byName = {};
  platforms.forEach((p) => {
    byName[p.platform_name] = p.stats || {};
  });

  const gh = byName.github || null;
  const lc = byName.leetcode || null;
  const cf = byName.codeforces || null;

  const hasData = Boolean(gh || lc || cf || (streak && streak.current_streak > 0));

  const lcEasy = lc?.easySolved || 0;
  const lcMed = lc?.mediumSolved || 0;
  const lcHard = lc?.hardSolved || 0;
  const lcTotal = lc?.totalSolved || 0;
  const cfSolved = cf?.solved || 0;
  const cfRating = cf?.rating || 0;
  const ghRepos = gh?.publicRepos || 0;
  const ghEvents = gh?.recentActivityCount || 0;
  const currentStreak = streak?.current_streak || 0;
  const longestStreak = streak?.longest_streak || currentStreak;

  const weightedSolved = lcEasy * 1 + lcMed * 2.5 + lcHard * 5 + cfSolved * 2;
  const problemSolving = hasData
    ? clampScore((weightedSolved / 650) * 80 + (cfRating > 0 ? Math.min(20, cfRating / 100) : 0))
    : 0;

  const technical = hasData
    ? clampScore((platforms.length / 3) * 35 + Math.min(45, ghRepos * 2.2) + Math.min(20, ghEvents * 1.5))
    : 0;

  const consistency = hasData
    ? clampScore(currentStreak * 4 + longestStreak * 2 + Math.min(30, activities.length * 2))
    : 0;

  const medHardRatio = lcTotal > 0 ? (lcMed + lcHard) / lcTotal : 0;
  const learning = hasData
    ? clampScore(medHardRatio * 65 + Math.min(35, ghEvents * 2 + (cfRating > 0 ? 15 : 0)))
    : 0;

  const project = hasData
    ? clampScore(Math.min(60, ghRepos * 3) + Math.min(40, ghEvents * 3))
    : 0;

  const dimensions = [
    {
      key: "technical",
      label: "Technical DNA",
      score: technical,
      formula: "Platform breadth (35%) + GitHub repositories (45%) + recent dev events (20%)",
      evidence: `${platforms.length} connected platforms, ${ghRepos} public repos`,
    },
    {
      key: "problemSolving",
      label: "Problem-Solving DNA",
      score: problemSolving,
      formula: "Weighted solves (Easy×1 + Med×2.5 + Hard×5 + CF×2) + Codeforces rating bonus",
      evidence: `${lcTotal} LeetCode + ${cfSolved} Codeforces solved${cfRating ? ` (CF ${cfRating})` : ""}`,
    },
    {
      key: "consistency",
      label: "Consistency DNA",
      score: consistency,
      formula: "Current streak×4 + longest streak×2 + logged activity days",
      evidence: `${currentStreak}d current streak, ${longestStreak}d best streak`,
    },
    {
      key: "learning",
      label: "Learning DNA",
      score: learning,
      formula: "Medium/Hard problem ratio (65%) + active velocity & contest participation (35%)",
      evidence: lcTotal > 0 ? `${Math.round(medHardRatio * 100)}% Medium/Hard ratio` : "Sync LeetCode to measure",
    },
    {
      key: "project",
      label: "Project DNA",
      score: project,
      formula: "GitHub public repositories (60%) + 7-day repository event velocity (40%)",
      evidence: gh ? `${ghRepos} public repos, ${ghEvents} recent events` : "Sync GitHub to measure",
    },
  ];

  const average = clampScore(
    dimensions.reduce((sum, d) => sum + d.score, 0) / dimensions.length
  );

  const sorted = [...dimensions].sort((a, b) => b.score - a.score);

  return {
    insufficientData: !hasData,
    average,
    archetype: !hasData
      ? "Uncharted Explorer"
      : average >= 75
        ? "Systems Architect"
        : problemSolving >= project
          ? "Algorithmic Strategist"
          : "Product Builder",
    dimensions,
    strengths: hasData ? sorted.slice(0, 2).map((d) => d.label) : [],
    weaknesses: hasData ? sorted.slice(-2).map((d) => d.label) : [],
  };
}

export function buildDeveloperUniverse({ platforms = [], streak = null, dna }) {
  const byName = {};
  platforms.forEach((p) => {
    byName[p.platform_name] = p.stats || {};
  });

  const lc = byName.leetcode || {};
  const cf = byName.codeforces || {};
  const gh = byName.github || {};
  const totalSolved = (lc.totalSolved || 0) + (cf.solved || 0);
  const currentStreak = streak?.current_streak || 0;

  const planets = [
    {
      id: "dsa",
      name: "DSA",
      color: "#8B5CF6",
      orbitRadius: 115,
      size: 24,
      proficiency: dna.dimensions.find((d) => d.key === "problemSolving")?.score || 0,
      evidence: `${lc.totalSolved || 0} LeetCode problems (${lc.mediumSolved || 0} Med, ${lc.hardSolved || 0} Hard)`,
      strengths: (lc.mediumSolved || 0) > 20 ? ["Solid Medium problem base"] : ["Getting started with core patterns"],
      weaknesses: (lc.hardSolved || 0) < 10 ? ["Low Hard problem volume"] : [],
      nextStep: "Practice Dynamic Programming & Graph shortest-path problems.",
    },
    {
      id: "problem-solving",
      name: "Problem Solving",
      color: "#3B82F6",
      orbitRadius: 155,
      size: 22,
      proficiency: clampScore(((cf.solved || 0) * 1.5 + (cf.rating || 0) / 25)),
      evidence: `${cf.solved || 0} Codeforces solved • Rating ${cf.rating || 0}`,
      strengths: (cf.rating || 0) >= 1200 ? ["Competitive contest experience"] : ["Building algorithmic speed"],
      weaknesses: (cf.rating || 0) === 0 ? ["No Codeforces rating synced"] : [],
      nextStep: "Participate in weekly Codeforces Div. 2/3 rounds.",
    },
    {
      id: "development",
      name: "Development",
      color: "#14B8A6",
      orbitRadius: 195,
      size: 23,
      proficiency: dna.dimensions.find((d) => d.key === "technical")?.score || 0,
      evidence: `${gh.publicRepos || 0} GitHub repositories • ${gh.recentActivityCount || 0} recent events`,
      strengths: (gh.publicRepos || 0) >= 5 ? ["Active repository portfolio"] : ["Room to ship more public repos"],
      weaknesses: (gh.recentActivityCount || 0) === 0 ? ["No recent 7-day GitHub commits"] : [],
      nextStep: "Ship small weekly commits to keep Development orbit bright.",
    },
    {
      id: "system-design",
      name: "System Design",
      color: "#6366F1",
      orbitRadius: 235,
      size: 19,
      proficiency: clampScore((gh.publicRepos || 0) * 3 + (lc.hardSolved || 0) * 1.2),
      evidence: `Inferred from ${gh.publicRepos || 0} repos & architecture milestones`,
      strengths: ["API & database integration experience"],
      weaknesses: ["Needs explicit System Design case-study practice"],
      nextStep: "Design a rate limiter, URL shortener, and distributed cache.",
    },
    {
      id: "languages",
      name: "Languages",
      color: "#06B6D4",
      orbitRadius: 270,
      size: 18,
      proficiency: clampScore(platforms.length * 28),
      evidence: `${platforms.length}/3 coding ecosystems connected`,
      strengths: platforms.length >= 2 ? ["Multi-platform fluency"] : ["Connect more platforms to expand"],
      weaknesses: [],
      nextStep: "Strengthen Python/C++ for CP and TypeScript for full-stack.",
    },
    {
      id: "projects",
      name: "Projects",
      color: "#EC4899",
      orbitRadius: 305,
      size: 21,
      proficiency: dna.dimensions.find((d) => d.key === "project")?.score || 0,
      evidence: `${gh.publicRepos || 0} public repositories`,
      strengths: (gh.publicRepos || 0) > 0 ? ["Public portfolio established"] : ["No GitHub projects synced yet"],
      weaknesses: [],
      nextStep: "Document architecture & tests in your flagship repositories.",
    },
    {
      id: "consistency",
      name: "Consistency",
      color: "#A855F7",
      orbitRadius: 340,
      size: 20,
      proficiency: dna.dimensions.find((d) => d.key === "consistency")?.score || 0,
      evidence: `${currentStreak}d current streak`,
      strengths: currentStreak >= 7 ? ["Strong daily habit"] : ["Build a 7-day baseline streak"],
      weaknesses: currentStreak === 0 ? ["Streak currently inactive"] : [],
      nextStep: "Solve at least 1 problem or push 1 commit daily.",
    },
  ];

  return {
    starCount: Math.min(200, Math.max(12, totalSolved)),
    constellationsUnlocked: planets.filter((p) => p.proficiency >= 40).length,
    planets,
  };
}

export function buildSkillIntelligence({ platforms = [] }) {
  const byName = {};
  platforms.forEach((p) => {
    byName[p.platform_name] = p.stats || {};
  });
  const totalSolved = (byName.leetcode?.totalSolved || 0) + (byName.codeforces?.solved || 0);
  const medHard = (byName.leetcode?.mediumSolved || 0) + (byName.leetcode?.hardSolved || 0);

  const statusFor = (threshold) => {
    if (totalSolved >= threshold + 40) return "mastered";
    if (totalSolved >= threshold) return "in_progress";
    if (totalSolved >= Math.max(0, threshold - 25)) return "available";
    return "locked";
  };

  return {
    nodes: [
      { id: "arrays", name: "Arrays & Hashing", group: "Arrays", prereq: null, status: totalSolved > 0 ? "mastered" : "available", proficiency: clampScore(totalSolved * 2), problems: ["Two Sum", "Group Anagrams", "Product of Array Except Self"] },
      { id: "two-pointers", name: "Two Pointers", group: "Arrays", prereq: "arrays", status: statusFor(15), proficiency: clampScore(totalSolved * 1.6), problems: ["Valid Palindrome", "3Sum", "Container With Most Water"] },
      { id: "sliding-window", name: "Sliding Window", group: "Arrays", prereq: "two-pointers", status: statusFor(35), proficiency: clampScore(medHard * 1.8), problems: ["Longest Substring Without Repeating Characters", "Minimum Window Substring"] },
      { id: "prefix-sum", name: "Prefix Sum", group: "Arrays", prereq: "arrays", status: statusFor(25), proficiency: clampScore(totalSolved * 1.4), problems: ["Subarray Sum Equals K", "Range Sum Query 2D"] },
      { id: "trees", name: "Trees", group: "Trees", prereq: "arrays", status: statusFor(30), proficiency: clampScore(medHard * 1.5), problems: ["Invert Binary Tree", "Maximum Depth of Binary Tree"] },
      { id: "bst", name: "Binary Search Trees", group: "Trees", prereq: "trees", status: statusFor(60), proficiency: clampScore(medHard * 1.2), problems: ["Validate BST", "Kth Smallest Element in a BST"] },
      { id: "segment-trees", name: "Segment Trees", group: "Trees", prereq: "bst", status: statusFor(140), proficiency: clampScore((byName.codeforces?.solved || 0) * 1.2), problems: ["Range Sum Query - Mutable", "Count of Smaller Numbers After Self"] },
      { id: "graphs", name: "Graphs", group: "Graphs", prereq: "trees", status: statusFor(50), proficiency: clampScore(medHard * 1.3), problems: ["Clone Graph", "Number of Islands"] },
      { id: "bfs-dfs", name: "BFS & DFS", group: "Graphs", prereq: "graphs", status: statusFor(65), proficiency: clampScore(medHard * 1.2), problems: ["Rotting Oranges", "Course Schedule"] },
      { id: "shortest-path", name: "Shortest Path (Dijkstra)", group: "Graphs", prereq: "bfs-dfs", status: statusFor(100), proficiency: clampScore((byName.leetcode?.hardSolved || 0) * 3), problems: ["Network Delay Time", "Cheapest Flights Within K Stops"] },
      { id: "mst", name: "Minimum Spanning Tree", group: "Graphs", prereq: "shortest-path", status: statusFor(150), proficiency: clampScore((byName.leetcode?.hardSolved || 0) * 2.5), problems: ["Min Cost to Connect All Points"] },
    ],
  };
}

export function generateMissions({ platforms = [], streak = null, savedMissions = [] }) {
  const byName = {};
  platforms.forEach((p) => {
    byName[p.platform_name] = p.stats || {};
  });
  const savedMap = new Map(savedMissions.map((m) => [m.mission_key, m]));
  const lcMed = byName.leetcode?.mediumSolved || 0;
  const ghEvents = byName.github?.recentActivityCount || 0;
  const streakDays = streak?.current_streak || 0;

  const templates = [
    {
      mission_key: "m-graph-2",
      title: "Solve Two Graph Traversal Problems",
      description: "Strengthen BFS/DFS intuition with two medium graph problems.",
      skill_category: "DSA",
      difficulty: "Medium",
      duration: "45 mins",
      criteria: "Solve 2 Graph problems on LeetCode or Codeforces",
      reward_xp: 60,
      defaultStatus: "available",
    },
    {
      mission_key: "m-dp-revise",
      title: "Revise Dynamic Programming Patterns",
      description: "Practice 1D & 2D state transitions (Coin Change, LIS).",
      skill_category: "Problem Solving",
      difficulty: "Hard",
      duration: "60 mins",
      criteria: "Complete 2 DP problems without looking at solutions",
      reward_xp: 90,
      defaultStatus: lcMed >= 10 ? "available" : "locked",
    },
    {
      mission_key: "m-rest-api",
      title: "Build & Document a REST API Endpoint",
      description: "Ship a validated Express endpoint with PostgreSQL persistence.",
      skill_category: "Development",
      difficulty: "Medium",
      duration: "90 mins",
      criteria: "Push commit to GitHub repository",
      reward_xp: 75,
      defaultStatus: ghEvents > 0 ? "in_progress" : "available",
    },
    {
      mission_key: "m-streak-7",
      title: "Lock a 7-Day Consistency Streak",
      description: "Maintain daily coding activity for 7 consecutive days.",
      skill_category: "Consistency",
      difficulty: "Easy",
      duration: "7 days",
      criteria: "Reach current_streak >= 7",
      reward_xp: 100,
      defaultStatus: streakDays >= 7 ? "completed" : "in_progress",
    },
    {
      mission_key: "m-sys-design",
      title: "System Design: Rate Limiter Blueprint",
      description: "Design token-bucket rate limiting for API gateways.",
      skill_category: "System Design",
      difficulty: "Medium",
      duration: "40 mins",
      criteria: "Document architecture & trade-offs",
      reward_xp: 70,
      defaultStatus: "available",
    },
  ];

  return templates.map((t) => {
    const saved = savedMap.get(t.mission_key);
    return {
      ...t,
      status: saved?.status || t.defaultStatus,
      completed_at: saved?.completed_at || null,
    };
  });
}

export function simulateFutureGrowth({ dna, scenario = "consistent_dsa", weeks = 8, hoursPerWeek = 8 }) {
  const safeWeeks = Math.max(4, Math.min(24, Number(weeks) || 8));
  const safeHours = Math.max(2, Math.min(40, Number(hoursPerWeek) || 8));

  const multipliers = {
    consistent_dsa: { technical: 0.4, problemSolving: 1.6, consistency: 1.4 },
    backend_dev: { technical: 1.6, problemSolving: 0.6, consistency: 1.0 },
    projects: { technical: 1.5, problemSolving: 0.5, consistency: 1.1 },
    system_design: { technical: 1.4, problemSolving: 0.9, consistency: 0.9 },
    interview_prep: { technical: 1.1, problemSolving: 1.5, consistency: 1.3 },
  };

  const m = multipliers[scenario] || multipliers.consistent_dsa;
  const baseTech = dna.dimensions.find((d) => d.key === "technical")?.score || 0;
  const basePs = dna.dimensions.find((d) => d.key === "problemSolving")?.score || 0;
  const baseCons = dna.dimensions.find((d) => d.key === "consistency")?.score || 0;

  const trajectory = [];
  for (let w = 0; w <= safeWeeks; w++) {
    const factor = (w * safeHours) / 16;
    trajectory.push({
      week: `W${w}`,
      technical: clampScore(baseTech + factor * m.technical * 2.5),
      problemSolving: clampScore(basePs + factor * m.problemSolving * 2.5),
      consistency: clampScore(baseCons + factor * m.consistency * 2.2),
    });
  }

  return {
    isEstimate: true,
    disclaimer: "Projections are estimated trajectories based on your current baseline and weekly commitment, not guaranteed outcomes.",
    scenario,
    weeks: safeWeeks,
    hoursPerWeek: safeHours,
    trajectory,
  };
}
