export const SAMPLE_WEEKLY_ACTIVITY = [
  { day: "Mon", problems: 4, commits: 6 },
  { day: "Tue", problems: 3, commits: 4 },
  { day: "Wed", problems: 6, commits: 9 },
  { day: "Thu", problems: 2, commits: 3 },
  { day: "Fri", problems: 5, commits: 7 },
  { day: "Sat", problems: 7, commits: 11 },
  { day: "Sun", problems: 4, commits: 5 },
];

export const SAMPLE_MONTHLY_ACTIVITY = [
  { week: "Week 1", solved: 18, target: 20 },
  { week: "Week 2", solved: 24, target: 20 },
  { week: "Week 3", solved: 15, target: 20 },
  { week: "Week 4", solved: 29, target: 25 },
];

export const SAMPLE_DIFFICULTY_DISTRIBUTION = [
  { name: "Easy", value: 145, color: "#14B8A6" },
  { name: "Medium", value: 98, color: "#3B82F6" },
  { name: "Hard", value: 32, color: "#7C3AED" },
];

export const DEMO_DEVELOPERS = [
  {
    id: "dev-1",
    name: "Aarav Mehta",
    handle: "aarav_codes",
    bio: "Systems & DP enthusiast. Targeting Guardian on LeetCode.",
    totalSolved: 642,
    streak: 28,
    githubEvents: 34,
    mutuals: 3,
    following: true,
    achievements: ["30-Day Flame", "500+ Club"],
  },
  {
    id: "dev-2",
    name: "Maya Lin",
    handle: "mayalin_dev",
    bio: "Full-stack React + Rust builder. Daily open-source contributor.",
    totalSolved: 488,
    streak: 19,
    githubEvents: 52,
    mutuals: 2,
    following: true,
    achievements: ["OSS Contributor", "Graph Master"],
  },
  {
    id: "dev-3",
    name: "Rohan Verma",
    handle: "rohan_cf",
    bio: "Codeforces Candidate Master | Competitive Programming Mentor",
    totalSolved: 815,
    streak: 41,
    githubEvents: 18,
    mutuals: 4,
    following: false,
    achievements: ["CF Specialist", "40-Day Streak"],
  },
  {
    id: "dev-4",
    name: "Elena Rostova",
    handle: "elena_algo",
    bio: "Backend engineer practicing distributed systems & trees.",
    totalSolved: 390,
    streak: 12,
    githubEvents: 29,
    mutuals: 1,
    following: false,
    achievements: ["Consistency Pro"],
  },
  {
    id: "dev-5",
    name: "Kabir Nair",
    handle: "kabir_builds",
    bio: "AI + TypeScript developer shipping weekend products.",
    totalSolved: 274,
    streak: 9,
    githubEvents: 44,
    mutuals: 2,
    following: false,
    achievements: ["Weekend Builder"],
  },
];

export const INITIAL_COMMUNITY_POSTS = [
  {
    id: "post-1",
    author: "Aarav Mehta",
    handle: "aarav_codes",
    isOwn: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 95).toISOString(),
    tag: "DSA Milestone",
    content:
      "Finally cracked 100 Medium DP problems without looking at editorials! Key takeaway: write the recurrence state transition on paper before touching the keyboard.",
    likes: 18,
    likedByMe: false,
    comments: [
      {
        id: "c-1",
        author: "Maya Lin",
        text: "Huge milestone! Bottom-up space optimization clicked for me the same way.",
        createdAt: new Date(Date.now() - 1000 * 60 * 40).toISOString(),
      },
    ],
  },
  {
    id: "post-2",
    author: "Maya Lin",
    handle: "mayalin_dev",
    isOwn: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
    tag: "Open Source",
    content:
      "Merged my 12th PR this month and kept my GitHub + LeetCode streak alive for 19 days straight. Small daily blocks beat weekend cramming.",
    likes: 24,
    likedByMe: true,
    comments: [],
  },
];
