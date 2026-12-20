import React, { useState } from "react";
import {
  Plus,
  Trash2,
  CheckCircle2,
  Circle,
  Edit3,
  Target,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { useGrindMap } from "../context/GrindMapContext";
import { useTheme } from "../context/ThemeContext";
import { getChartTheme } from "../utils/chartTheme";
import ChartCard from "../components/ui/ChartCard";

export default function GoalsPage() {
  const { goals, addGoal, updateGoal, deleteGoal, toggleGoalComplete } =
    useGrindMap();
  const { theme } = useTheme();
  const chartTheme = getChartTheme(theme);

  const [form, setForm] = useState({
    title: "",
    category: "DSA",
    current: 0,
    target: 20,
    deadline: "",
  });
  const [editingId, setEditingId] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;

    if (editingId) {
      updateGoal(editingId, {
        title: form.title.trim(),
        category: form.category,
        current: Number(form.current) || 0,
        target: Math.max(1, Number(form.target) || 1),
        deadline: form.deadline,
      });
      setEditingId(null);
    } else {
      addGoal(form);
    }

    setForm({ title: "", category: "DSA", current: 0, target: 20, deadline: "" });
  };

  const startEdit = (g) => {
    setEditingId(g.id);
    setForm({
      title: g.title,
      category: g.category,
      current: g.current,
      target: g.target,
      deadline: g.deadline || "",
    });
  };

  const chartData = goals.map((g) => ({
    name: g.title.length > 14 ? `${g.title.slice(0, 12)}…` : g.title,
    progress: Math.min(100, Math.round((g.current / g.target) * 100)),
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-zinc-50">
          Goals & Milestones
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">
          Create, track, and complete personal coding targets.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-[#111114]"
      >
        <h2 className="mb-3 text-sm font-semibold text-slate-900 dark:text-zinc-50">
          {editingId ? "Edit Goal" : "Add New Goal"}
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <input
            type="text"
            value={form.title}
            onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
            placeholder="Goal title (e.g., Solve 30 Graph problems)"
            className="lg:col-span-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500"
            required
          />
          <select
            value={form.category}
            onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-violet-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
          >
            <option value="DSA">DSA</option>
            <option value="Consistency">Consistency</option>
            <option value="Competitive">Competitive</option>
            <option value="Projects">Projects</option>
          </select>
          <input
            type="number"
            min="0"
            value={form.current}
            onChange={(e) => setForm((p) => ({ ...p, current: e.target.value }))}
            placeholder="Current"
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-violet-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
          />
          <input
            type="number"
            min="1"
            value={form.target}
            onChange={(e) => setForm((p) => ({ ...p, target: e.target.value }))}
            placeholder="Target"
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-violet-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
          />
          <input
            type="date"
            value={form.deadline}
            onChange={(e) => setForm((p) => ({ ...p, deadline: e.target.value }))}
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-violet-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100"
          />
        </div>
        <div className="mt-3 flex gap-2">
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-500"
          >
            <Plus className="h-3.5 w-3.5" />
            {editingId ? "Save Changes" : "Create Goal"}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm({ title: "", category: "DSA", current: 0, target: 20, deadline: "" });
              }}
              className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-medium text-slate-600 dark:border-zinc-800 dark:text-zinc-300"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-3">
          {goals.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 p-10 text-center dark:border-zinc-800">
              <Target className="mx-auto h-7 w-7 text-violet-500" />
              <p className="mt-2 text-sm text-slate-500 dark:text-zinc-400">
                No goals yet. Create your first milestone above.
              </p>
            </div>
          ) : (
            goals.map((g) => {
              const pct = Math.min(100, Math.round((g.current / g.target) * 100));
              return (
                <div
                  key={g.id}
                  className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-[#111114]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <button
                        onClick={() => toggleGoalComplete(g.id)}
                        className="mt-0.5 text-violet-600 dark:text-violet-400"
                        title="Toggle complete"
                      >
                        {g.completed ? (
                          <CheckCircle2 className="h-5 w-5 text-teal-500" />
                        ) : (
                          <Circle className="h-5 w-5" />
                        )}
                      </button>
                      <div>
                        <p
                          className={`text-sm font-semibold ${
                            g.completed
                              ? "line-through text-slate-400 dark:text-zinc-500"
                              : "text-slate-900 dark:text-zinc-50"
                          }`}
                        >
                          {g.title}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-slate-500 dark:text-zinc-400">
                          <span className="rounded bg-violet-500/10 px-1.5 py-0.5 font-medium text-violet-600 dark:text-violet-400">
                            {g.category}
                          </span>
                          {g.isSample && (
                            <span className="rounded bg-slate-100 px-1.5 py-0.5 dark:bg-zinc-800">
                              Sample
                            </span>
                          )}
                          {g.deadline && <span>Due: {g.deadline}</span>}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() =>
                          updateGoal(g.id, { current: Math.min(g.target, g.current + 1) })
                        }
                        className="rounded-md border border-slate-200 px-2 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-800"
                      >
                        +1
                      </button>
                      <button
                        onClick={() => startEdit(g)}
                        className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
                        title="Edit"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => deleteGoal(g.id)}
                        className="rounded-md p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10"
                        title="Delete"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-3">
                    <div className="mb-1 flex justify-between text-xs text-slate-500 dark:text-zinc-400">
                      <span>
                        {g.current} / {g.target}
                      </span>
                      <span>{pct}%</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-zinc-800">
                      <div
                        className={`h-full rounded-full transition-all ${
                          g.completed ? "bg-teal-500" : "bg-violet-600"
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <ChartCard
          title="Completion Progress"
          subtitle="Percentage completed per goal"
        >
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke={chartTheme.gridStroke} />
                <XAxis dataKey="name" stroke={chartTheme.axisStroke} fontSize={11} />
                <YAxis domain={[0, 100]} stroke={chartTheme.axisStroke} fontSize={11} />
                <Tooltip
                  contentStyle={chartTheme.tooltipStyle}
                  itemStyle={chartTheme.tooltipItemStyle}
                />
                <Bar dataKey="progress" fill="#14B8A6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>
    </div>
  );
}
