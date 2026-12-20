import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Sparkles, Orbit, RefreshCw, Zap, AlertCircle } from "lucide-react";
import { useUniverse } from "../context/UniverseContext";
import { useTheme } from "../context/ThemeContext";

export default function DeveloperUniversePage() {
  const { overview, loading, error, refreshUniverse } = useUniverse();
  const { theme } = useTheme();
  const canvasRef = useRef(null);

  const [selectedPlanet, setSelectedPlanet] = useState(null);
  const [lowPowerMode, setLowPowerMode] = useState(false);

  const universe = overview?.universe;
  const planets = useMemo(() => universe?.planets || [], [universe]);

  useEffect(() => {
    if (planets.length > 0 && !selectedPlanet) {
      setSelectedPlanet(planets[0]);
    }
  }, [planets, selectedPlanet]);

  // Starfield scaled to real solved problems
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const count = lowPowerMode ? 24 : universe?.starCount || 24;

    const stars = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1.6 + 0.5,
      vx: (Math.random() - 0.5) * 0.18,
      vy: (Math.random() - 0.5) * 0.18,
    }));

    let animId;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle =
        theme === "dark" ? "rgba(196, 181, 253, 0.55)" : "rgba(124, 58, 237, 0.28)";
      stars.forEach((s) => {
        if (!lowPowerMode) {
          s.x = (s.x + s.vx + canvas.width) % canvas.width;
          s.y = (s.y + s.vy + canvas.height) % canvas.height;
        }
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      });
      if (!lowPowerMode) animId = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(animId);
  }, [universe?.starCount, lowPowerMode, theme]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-zinc-50">
              Developer Universe
            </h1>
            <span className="inline-flex items-center gap-1 rounded-full bg-violet-500/10 px-2.5 py-0.5 text-xs font-semibold text-violet-600 dark:text-violet-400">
              <Orbit className="h-3.5 w-3.5" /> GrindMap 3.0
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">
            Your Code. Your Universe. Every solved problem lights a star; every skill orbits your core.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setLowPowerMode((p) => !p)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-zinc-800 dark:bg-[#111114] dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            <Zap className="h-3.5 w-3.5 text-teal-500" />
            {lowPowerMode ? "Standard Motion" : "Low-Power Mode"}
          </button>
          <button
            type="button"
            onClick={refreshUniverse}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-violet-500 disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh Universe
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-600 dark:text-rose-400">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Orbital Universe Viewport */}
        <div className="lg:col-span-2 relative h-[500px] overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 dark:border-zinc-800 dark:bg-[#05050a]">
          <canvas
            ref={canvasRef}
            width={820}
            height={500}
            className="pointer-events-none absolute inset-0 h-full w-full"
          />

          <div className="absolute left-4 top-4 z-10 flex gap-2 text-[11px]">
            <span className="rounded-full border border-slate-200/80 bg-white/85 px-2.5 py-1 font-medium text-slate-700 backdrop-blur dark:border-zinc-800 dark:bg-zinc-900/80 dark:text-zinc-200">
              Stars: <strong>{universe?.starCount || 0}</strong>
            </span>
            <span className="rounded-full border border-slate-200/80 bg-white/85 px-2.5 py-1 font-medium text-slate-700 backdrop-blur dark:border-zinc-800 dark:bg-zinc-900/80 dark:text-zinc-200">
              Active Constellations: <strong>{universe?.constellationsUnlocked || 0}/7</strong>
            </span>
          </div>

          <svg viewBox="0 0 800 500" className="relative z-0 h-full w-full">
            {/* Core Sun */}
            <circle cx="400" cy="250" r="34" fill="rgba(139,92,246,0.22)" />
            <circle cx="400" cy="250" r="22" fill="#7C3AED" />
            <text
              x="400"
              y="254"
              textAnchor="middle"
              fill="#ffffff"
              className="text-[10px] font-bold pointer-events-none"
            >
              YOU
            </text>

            {planets.map((planet, idx) => {
              const angle = (idx / Math.max(1, planets.length)) * Math.PI * 2 - 0.5;
              const rx = planet.orbitRadius * 0.95;
              const ry = planet.orbitRadius * 0.58;
              const px = 400 + Math.cos(angle) * rx;
              const py = 250 + Math.sin(angle) * ry;
              const isSelected = selectedPlanet?.id === planet.id;

              return (
                <g key={planet.id}>
                  <ellipse
                    cx="400"
                    cy="250"
                    rx={rx}
                    ry={ry}
                    fill="none"
                    stroke={
                      theme === "dark"
                        ? "rgba(148,163,184,0.16)"
                        : "rgba(100,116,139,0.22)"
                    }
                    strokeDasharray="4 4"
                  />
                  <g
                    onClick={() => setSelectedPlanet(planet)}
                    className="cursor-pointer"
                  >
                    <circle
                      cx={px}
                      cy={py}
                      r={planet.size + (isSelected ? 7 : 3)}
                      fill={planet.color}
                      opacity={isSelected ? 0.35 : 0.14}
                    />
                    <circle
                      cx={px}
                      cy={py}
                      r={planet.size}
                      fill={theme === "dark" ? "#111118" : "#ffffff"}
                      stroke={planet.color}
                      strokeWidth={isSelected ? 3.5 : 2}
                    />
                    <text
                      x={px}
                      y={py + 4}
                      textAnchor="middle"
                      fill={theme === "dark" ? "#f8fafc" : "#0f172a"}
                      className="text-[10px] font-bold pointer-events-none"
                    >
                      {planet.proficiency}%
                    </text>
                    <text
                      x={px}
                      y={py + planet.size + 14}
                      textAnchor="middle"
                      fill={theme === "dark" ? "#cbd5e1" : "#334155"}
                      className="text-[11px] font-semibold pointer-events-none"
                    >
                      {planet.name}
                    </text>
                  </g>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Planet Inspector */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-[#111114]">
          {selectedPlanet ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span
                    className="h-3.5 w-3.5 rounded-full"
                    style={{ backgroundColor: selectedPlanet.color }}
                  />
                  <h2 className="text-lg font-bold text-slate-900 dark:text-zinc-50">
                    {selectedPlanet.name} Planet
                  </h2>
                </div>
                <span className="rounded-full bg-violet-500/10 px-2.5 py-0.5 text-xs font-bold text-violet-600 dark:text-violet-400">
                  {selectedPlanet.proficiency}%
                </span>
              </div>

              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500">
                  Evidence
                </p>
                <p className="mt-1 text-xs text-slate-700 dark:text-zinc-200">
                  {selectedPlanet.evidence}
                </p>
              </div>

              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500">
                  Strengths
                </p>
                <ul className="mt-1 list-disc pl-4 text-xs text-teal-600 dark:text-teal-400">
                  {selectedPlanet.strengths.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </div>

              {selectedPlanet.weaknesses.length > 0 && (
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500">
                    Growth Opportunities
                  </p>
                  <ul className="mt-1 list-disc pl-4 text-xs text-amber-600 dark:text-amber-400">
                    {selectedPlanet.weaknesses.map((w) => (
                      <li key={w}>{w}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="rounded-xl border border-violet-500/20 bg-violet-500/5 p-3">
                <p className="inline-flex items-center gap-1 text-[11px] font-semibold text-violet-600 dark:text-violet-400">
                  <Sparkles className="h-3.5 w-3.5" /> Recommended Next Step
                </p>
                <p className="mt-1 text-xs text-slate-700 dark:text-zinc-200">
                  {selectedPlanet.nextStep}
                </p>
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              Click any planet in your Developer Universe to inspect real skill evidence.
            </p>
          )}
        </div>
      </div>
    </motion.div>
  );
}
