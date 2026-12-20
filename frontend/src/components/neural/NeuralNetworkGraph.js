import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Maximize2,
  ArrowUpRight,
  Sparkles,
  X,
} from "lucide-react";
import { useGrindMap } from "../../context/GrindMapContext";
import { useTheme } from "../../context/ThemeContext";

const CATEGORY_META = {
  platform: { label: "Platforms", color: "#8B5CF6", glow: "rgba(139,92,246,0.55)", route: "/platforms" },
  language: { label: "Languages", color: "#3B82F6", glow: "rgba(59,130,246,0.55)", route: "/analytics" },
  dsa: { label: "DSA", color: "#14B8A6", glow: "rgba(20,184,166,0.55)", route: "/analytics" },
  project: { label: "Projects", color: "#A855F7", glow: "rgba(168,85,247,0.55)", route: "/platforms" },
  skill: { label: "Skills", color: "#06B6D4", glow: "rgba(6,182,212,0.55)", route: "/mentor" },
  achievement: { label: "Achievements", color: "#EC4899", glow: "rgba(236,72,153,0.55)", route: "/leaderboard" },
  goal: { label: "Goals", color: "#6366F1", glow: "rgba(99,102,241,0.55)", route: "/goals" },
};

export default function NeuralNetworkGraph({ height = 460, expanded = false }) {
  const { platformData, streak, goals, totalSolved, hasRealPlatformData } = useGrindMap();
  const { theme } = useTheme();
  const navigate = useNavigate();

  const canvasRef = useRef(null);
  const svgRef = useRef(null);

  const [filter, setFilter] = useState("all");
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [selectedNode, setSelectedNode] = useState(null);
  const [hoveredNode, setHoveredNode] = useState(null);
  const [dragState, setDragState] = useState(null);

  const baseNodes = useMemo(() => {
    const ghRepos = platformData.github?.publicRepos;
    const lcSolved = platformData.leetcode?.totalSolved;
    const cfRating = platformData.codeforces?.rating;

    const nodes = [
      {
        id: "core",
        label: "Developer Core",
        category: "skill",
        x: 420,
        y: 230,
        radius: 26,
        source: hasRealPlatformData ? "Real + Sample" : "Baseline",
        metric: `${totalSolved} Total Solved`,
        detail: "Central hub connecting your platforms, skills, DSA mastery, and goals.",
      },
      {
        id: "plat-gh",
        label: "GitHub",
        category: "platform",
        x: 240,
        y: 120,
        radius: 20,
        source: platformData.github ? "Live Sync" : "Sample",
        metric: platformData.github ? `${ghRepos} Repos` : "Not Synced",
        detail: platformData.github
          ? `${ghRepos} public repositories, ${platformData.github.recentActivityCount} recent events.`
          : "Connect your GitHub username on Platforms to stream live repository data.",
      },
      {
        id: "plat-lc",
        label: "LeetCode",
        category: "platform",
        x: 220,
        y: 280,
        radius: 21,
        source: platformData.leetcode ? "Live Sync" : "Sample",
        metric: platformData.leetcode ? `${lcSolved} Solved` : "Not Synced",
        detail: platformData.leetcode
          ? `Easy ${platformData.leetcode.easySolved} • Medium ${platformData.leetcode.mediumSolved} • Hard ${platformData.leetcode.hardSolved}`
          : "Connect your LeetCode username to plot difficulty mastery.",
      },
      {
        id: "plat-cf",
        label: "Codeforces",
        category: "platform",
        x: 280,
        y: 380,
        radius: 19,
        source: platformData.codeforces ? "Live Sync" : "Sample",
        metric: platformData.codeforces ? `Rating ${cfRating}` : "Not Synced",
        detail: platformData.codeforces
          ? `Rank: ${platformData.codeforces.rank} • ${platformData.codeforces.solved} problems solved`
          : "Connect your Codeforces handle to track contest rating.",
      },
      {
        id: "lang-js",
        label: "JavaScript / React",
        category: "language",
        x: 560,
        y: 95,
        radius: 17,
        source: "Sample",
        metric: "Primary Stack",
        detail: "Frontend & Node.js runtime powering web engineering projects.",
      },
      {
        id: "lang-py",
        label: "Python / C++",
        category: "language",
        x: 640,
        y: 175,
        radius: 17,
        source: "Sample",
        metric: "DSA & Algorithms",
        detail: "Core algorithmic problem-solving languages.",
      },
      {
        id: "dsa-dp",
        label: "Dynamic Programming",
        category: "dsa",
        x: 410,
        y: 75,
        radius: 18,
        source: "Sample",
        metric: "Focus Area",
        detail: "State transitions, memoization, and knapsack patterns.",
      },
      {
        id: "dsa-graphs",
        label: "Graphs & Trees",
        category: "dsa",
        x: 580,
        y: 330,
        radius: 18,
        source: "Sample",
        metric: "Core Pattern",
        detail: "BFS, DFS, shortest paths, and topological sorting.",
      },
      {
        id: "proj-grindmap",
        label: "GrindMap 2.0",
        category: "project",
        x: 110,
        y: 185,
        radius: 17,
        source: "Active Project",
        metric: "Full-Stack",
        detail: "Developer growth intelligence platform with React, Express, and Supabase.",
      },
      {
        id: "ach-streak",
        label: `Streak (${streak.count || 0}d)`,
        category: "achievement",
        x: 440,
        y: 390,
        radius: 18,
        source: streak.count > 0 ? "Real Streak" : "Milestone",
        metric: `Best: ${streak.longest || streak.count || 0}d`,
        detail: "Daily coding consistency milestone.",
      },
    ];

    goals.slice(0, 2).forEach((g, idx) => {
      nodes.push({
        id: `goal-${g.id}`,
        label: g.title.length > 20 ? `${g.title.slice(0, 18)}…` : g.title,
        category: "goal",
        x: 680,
        y: 265 + idx * 95,
        radius: 17,
        source: g.isSample ? "Sample Goal" : "User Goal",
        metric: `${g.current}/${g.target}`,
        detail: `Target: ${g.target} • Progress: ${Math.round((g.current / g.target) * 100)}%`,
      });
    });

    return nodes;
  }, [platformData, streak, goals, totalSolved, hasRealPlatformData]);

  const [positions, setPositions] = useState({});

  useEffect(() => {
    setPositions((prev) => {
      const next = { ...prev };
      baseNodes.forEach((n) => {
        if (!next[n.id]) next[n.id] = { x: n.x, y: n.y };
      });
      return next;
    });
  }, [baseNodes]);

  const edges = useMemo(() => {
    const list = [
      ["core", "plat-gh"],
      ["core", "plat-lc"],
      ["core", "plat-cf"],
      ["core", "lang-js"],
      ["core", "lang-py"],
      ["core", "dsa-dp"],
      ["core", "dsa-graphs"],
      ["core", "ach-streak"],
      ["plat-gh", "proj-grindmap"],
      ["plat-lc", "dsa-dp"],
      ["plat-lc", "dsa-graphs"],
      ["plat-cf", "dsa-graphs"],
      ["lang-js", "proj-grindmap"],
      ["lang-py", "dsa-dp"],
    ];
    goals.slice(0, 2).forEach((g) => {
      list.push(["core", `goal-${g.id}`]);
    });
    return list;
  }, [goals]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let animId;

    const particles = Array.from({ length: 24 }, () => ({
      x: Math.random() * 900,
      y: Math.random() * 500,
      vx: (Math.random() - 0.5) * 0.25,
      vy: (Math.random() - 0.5) * 0.25,
      r: Math.random() * 1.6 + 0.6,
    }));

    const render = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle =
        theme === "dark" ? "rgba(139, 92, 246, 0.28)" : "rgba(124, 58, 237, 0.16)";

      particles.forEach((p) => {
        p.x = (p.x + p.vx + w) % w;
        p.y = (p.y + p.vy + h) % h;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      });

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [theme]);

  const visibleNodes = baseNodes.filter(
    (n) => filter === "all" || n.category === filter || n.id === "core"
  );
  const visibleSet = new Set(visibleNodes.map((n) => n.id));

  const resetLayout = () => {
    const fresh = {};
    baseNodes.forEach((n) => {
      fresh[n.id] = { x: n.x, y: n.y };
    });
    setPositions(fresh);
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handleMouseMove = (e) => {
    if (!dragState) return;
    if (dragState.type === "pan") {
      setPan({
        x: dragState.originPan.x + (e.clientX - dragState.startX),
        y: dragState.originPan.y + (e.clientY - dragState.startY),
      });
    } else if (dragState.type === "node") {
      const dx = (e.clientX - dragState.startX) / zoom;
      const dy = (e.clientY - dragState.startY) / zoom;
      setPositions((prev) => ({
        ...prev,
        [dragState.nodeId]: {
          x: dragState.originPos.x + dx,
          y: dragState.originPos.y + dy,
        },
      }));
    }
  };

  const handleMouseUp = () => setDragState(null);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-[#09090d] overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-3.5 dark:border-zinc-800/80">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-600/15 text-violet-600 dark:text-violet-400">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-zinc-50">
              GrindMap Neural Network
            </h2>
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              Interactive Developer Growth Map • Drag nodes, pan, zoom, or click to inspect
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setZoom((z) => Math.min(1.8, Number((z + 0.15).toFixed(2))))}
            className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
            title="Zoom in"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
          <button
            onClick={() => setZoom((z) => Math.max(0.6, Number((z - 0.15).toFixed(2))))}
            className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
            title="Zoom out"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <button
            onClick={resetLayout}
            className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
            title="Reset layout"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
          {!expanded && (
            <button
              onClick={() => navigate("/neural-network")}
              className="ml-1 inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-violet-500"
            >
              <Maximize2 className="h-3.5 w-3.5" />
              Expand
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-200 bg-slate-50/70 px-5 py-2.5 dark:border-zinc-800/80 dark:bg-[#0d0d14]">
        <button
          onClick={() => setFilter("all")}
          className={`rounded-full px-2.5 py-1 text-xs font-medium transition ${
            filter === "all"
              ? "bg-violet-600 text-white"
              : "bg-white text-slate-600 hover:bg-slate-100 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800"
          }`}
        >
          All Nodes
        </button>
        {Object.entries(CATEGORY_META).map(([key, meta]) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition ${
              filter === key
                ? "bg-violet-600 text-white"
                : "bg-white text-slate-600 hover:bg-slate-100 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800"
            }`}
          >
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: meta.color }}
            />
            {meta.label}
          </button>
        ))}
      </div>

      <div
        className="relative overflow-hidden select-none bg-slate-50 dark:bg-[#07070c]"
        style={{ height }}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onWheel={(e) => {
          e.preventDefault();
          const delta = e.deltaY < 0 ? 0.08 : -0.08;
          setZoom((z) => Math.min(1.8, Math.max(0.6, Number((z + delta).toFixed(2)))));
        }}
      >
        <canvas
          ref={canvasRef}
          width={900}
          height={500}
          className="pointer-events-none absolute inset-0 h-full w-full"
        />

        <svg
          ref={svgRef}
          className="h-full w-full cursor-grab active:cursor-grabbing"
          onMouseDown={(e) => {
            if (e.target === svgRef.current) {
              setDragState({
                type: "pan",
                startX: e.clientX,
                startY: e.clientY,
                originPan: pan,
              });
            }
          }}
        >
          <defs>
            <filter id="nodeGlow" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <g transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}>
            {edges.map(([fromId, toId]) => {
              if (!visibleSet.has(fromId) || !visibleSet.has(toId)) return null;
              const p1 = positions[fromId];
              const p2 = positions[toId];
              if (!p1 || !p2) return null;
              const isHighlighted =
                hoveredNode?.id === fromId ||
                hoveredNode?.id === toId ||
                selectedNode?.id === fromId ||
                selectedNode?.id === toId;

              return (
                <line
                  key={`${fromId}-${toId}`}
                  x1={p1.x}
                  y1={p1.y}
                  x2={p2.x}
                  y2={p2.y}
                  stroke={
                    isHighlighted
                      ? "#8B5CF6"
                      : theme === "dark"
                        ? "rgba(148, 163, 184, 0.22)"
                        : "rgba(100, 116, 139, 0.28)"
                  }
                  strokeWidth={isHighlighted ? 2 : 1.15}
                  strokeDasharray={isHighlighted ? "5 3" : undefined}
                />
              );
            })}

            {visibleNodes.map((node) => {
              const pos = positions[node.id] || { x: node.x, y: node.y };
              const meta = CATEGORY_META[node.category] || CATEGORY_META.skill;
              const isSelected = selectedNode?.id === node.id;

              return (
                <g
                  key={node.id}
                  transform={`translate(${pos.x}, ${pos.y})`}
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredNode(node)}
                  onMouseLeave={() => setHoveredNode(null)}
                  onMouseDown={(e) => {
                    e.stopPropagation();
                    setDragState({
                      type: "node",
                      nodeId: node.id,
                      startX: e.clientX,
                      startY: e.clientY,
                      originPos: pos,
                    });
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedNode(node);
                  }}
                >
                  <circle
                    r={node.radius + (isSelected ? 7 : 4)}
                    fill={meta.glow}
                    opacity={isSelected ? 0.55 : 0.22}
                  />
                  <circle
                    r={node.radius}
                    fill={theme === "dark" ? "#12121c" : "#ffffff"}
                    stroke={meta.color}
                    strokeWidth={isSelected ? 3 : 2}
                    filter="url(#nodeGlow)"
                  />
                  <text
                    y={node.radius + 15}
                    textAnchor="middle"
                    fill={theme === "dark" ? "#e4e4e7" : "#1e293b"}
                    className="text-[11px] font-medium pointer-events-none"
                  >
                    {node.label}
                  </text>
                </g>
              );
            })}
          </g>
        </svg>

        {hoveredNode && !selectedNode && (
          <div className="pointer-events-none absolute left-4 top-4 max-w-xs rounded-xl border border-slate-200 bg-white/95 p-3 shadow-lg backdrop-blur dark:border-zinc-800 dark:bg-zinc-900/95">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-900 dark:text-zinc-50">
                {hoveredNode.label}
              </span>
              <span className="rounded bg-violet-500/15 px-1.5 py-0.5 text-[10px] font-medium text-violet-600 dark:text-violet-300">
                {hoveredNode.source}
              </span>
            </div>
            <p className="mt-1 text-xs font-medium text-teal-600 dark:text-teal-400">
              {hoveredNode.metric}
            </p>
            <p className="mt-1 text-[11px] text-slate-500 dark:text-zinc-400">
              {hoveredNode.detail}
            </p>
          </div>
        )}

        {selectedNode && (
          <div className="absolute right-4 top-4 w-72 rounded-xl border border-slate-200 bg-white/95 p-4 shadow-xl backdrop-blur dark:border-zinc-800 dark:bg-zinc-900/95">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-violet-600 dark:text-violet-400">
                  {CATEGORY_META[selectedNode.category]?.label || "Node"} •{" "}
                  {selectedNode.source}
                </span>
                <h4 className="mt-0.5 text-sm font-bold text-slate-900 dark:text-zinc-50">
                  {selectedNode.label}
                </h4>
              </div>
              <button
                onClick={() => setSelectedNode(null)}
                className="rounded p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-zinc-800"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <p className="mt-2 text-xs font-semibold text-teal-600 dark:text-teal-400">
              {selectedNode.metric}
            </p>
            <p className="mt-1.5 text-xs text-slate-600 dark:text-zinc-300">
              {selectedNode.detail}
            </p>
            <button
              onClick={() =>
                navigate(CATEGORY_META[selectedNode.category]?.route || "/analytics")
              }
              className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-violet-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-violet-500"
            >
              Open Related View
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        <div className="pointer-events-none absolute bottom-3 left-4 flex flex-wrap items-center gap-3 rounded-lg border border-slate-200/80 bg-white/85 px-3 py-1.5 text-[11px] backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/80">
          {Object.entries(CATEGORY_META).map(([key, meta]) => (
            <span key={key} className="inline-flex items-center gap-1.5 text-slate-600 dark:text-zinc-300">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: meta.color }} />
              {meta.label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
