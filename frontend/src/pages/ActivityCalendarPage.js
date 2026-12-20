import React, { useState } from "react";
import CalendarHeatmap from "react-calendar-heatmap";
import "react-calendar-heatmap/dist/styles.css";
import { ChevronLeft, ChevronRight, CalendarDays } from "lucide-react";
import { useGrindMap } from "../context/GrindMapContext";
import ChartCard from "../components/ui/ChartCard";

export default function ActivityCalendarPage() {
  const { platformData, activities } = useGrindMap();
  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [selectedDay, setSelectedDay] = useState(null);

  const heatmapData = Array.isArray(platformData.heatmap) ? platformData.heatmap : [];
  const startDate = new Date(`${selectedYear}-01-01`);
  const endDate = new Date(`${selectedYear}-12-31`);

  const yearTotal = heatmapData
    .filter((d) => d.date?.startsWith(String(selectedYear)))
    .reduce((sum, d) => sum + (d.count || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-zinc-50">
            Activity Calendar
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-zinc-400">
            Inspect daily GitHub contributions and coding activity across the year.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 dark:border-zinc-800 dark:bg-[#111114]">
          <button
            onClick={() => setSelectedYear((y) => y - 1)}
            className="rounded p-1 text-slate-600 hover:bg-slate-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
            aria-label="Previous year"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="text-sm font-semibold text-slate-900 dark:text-zinc-50">
            {selectedYear}
          </span>
          <button
            onClick={() => setSelectedYear((y) => Math.min(currentYear, y + 1))}
            disabled={selectedYear >= currentYear}
            className="rounded p-1 text-slate-600 hover:bg-slate-100 disabled:opacity-40 dark:text-zinc-300 dark:hover:bg-zinc-800"
            aria-label="Next year"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <ChartCard
        title={`${selectedYear} Contribution Heatmap`}
        subtitle={`${yearTotal} recorded events in ${selectedYear} • Click any cell to inspect details`}
      >
        {heatmapData.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 py-12 text-center dark:border-zinc-800">
            <CalendarDays className="h-8 w-8 text-violet-500" />
            <p className="mt-2 text-sm font-medium text-slate-800 dark:text-zinc-100">
              No GitHub heatmap events synced yet
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">
              Sync your GitHub username on the Platforms or Overview page to populate daily activity.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto pb-2">
            <CalendarHeatmap
              startDate={startDate}
              endDate={endDate}
              values={heatmapData}
              onClick={(val) => {
                if (val) setSelectedDay(val);
              }}
              tooltipDataAttrs={(val) =>
                val?.date
                  ? { "data-tip": `${val.date}: ${val.count || 0} events` }
                  : {}
              }
              classForValue={(value) => {
                if (!value || !value.count) return "color-empty";
                return `color-scale-${Math.min(value.count, 4)}`;
              }}
            />
          </div>
        )}

        {selectedDay && (
          <div className="mt-4 flex items-center justify-between rounded-xl border border-violet-500/30 bg-violet-500/10 px-4 py-2.5 text-xs">
            <span className="font-medium text-slate-900 dark:text-zinc-100">
              Selected Date: <strong>{selectedDay.date}</strong> —{" "}
              {selectedDay.count || 0} recorded events
            </span>
            <button
              onClick={() => setSelectedDay(null)}
              className="text-violet-600 hover:underline dark:text-violet-400"
            >
              Clear
            </button>
          </div>
        )}
      </ChartCard>

      <ChartCard
        title="Activity Log"
        subtitle="Chronological record of platform syncs and completed milestones"
      >
        {activities.length === 0 ? (
          <p className="py-6 text-center text-xs text-slate-500 dark:text-zinc-400">
            No timeline activity recorded yet.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-zinc-800">
            {activities.map((item) => (
              <li key={item.id} className="flex items-center justify-between py-3 text-xs">
                <div>
                  <p className="font-semibold text-slate-900 dark:text-zinc-100">
                    {item.title}
                  </p>
                  {item.detail && (
                    <p className="text-slate-500 dark:text-zinc-400">{item.detail}</p>
                  )}
                </div>
                <span className="text-slate-400 dark:text-zinc-500">
                  {new Date(item.timestamp).toLocaleString()}
                </span>
              </li>
            ))}
          </ul>
        )}
      </ChartCard>
    </div>
  );
}
