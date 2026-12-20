import React from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  BarChart3,
  Layers,
  CalendarDays,
  Target,
  Bot,
  Users,
  UserPlus,
  Trophy,
  User,
  Settings,
  Sparkles,
  Map,
  Orbit,
  Dna,
  Fingerprint,
  Network,
  Flag,
  TrendingUp,
  Swords,
  ChevronLeft,
  ChevronRight,
  X,
  Code2,
} from "lucide-react";

const navSections = [
  {
    title: "Developer Universe",
    items: [
      { label: "Dashboard", to: "/dashboard", icon: LayoutDashboard },
      { label: "Developer Universe", to: "/universe", icon: Orbit },
      { label: "Developer Twin", to: "/twin", icon: Fingerprint },
      { label: "Developer DNA", to: "/dna", icon: Dna },
      { label: "Skill Intelligence", to: "/skills", icon: Network },
      { label: "Missions", to: "/missions", icon: Flag },
      { label: "Growth & Simulator", to: "/growth", icon: TrendingUp },
      { label: "AI Assistant", to: "/assistant", icon: Bot },
    ],
  },
  {
    title: "Coding & Roadmap",
    items: [
      { label: "Problems (DSA)", to: "/dsa-patterns", icon: Map },
      { label: "Growth Map", to: "/neural-network", icon: Sparkles },
      { label: "Analytics", to: "/analytics", icon: BarChart3 },
      { label: "Platforms", to: "/platforms", icon: Layers },
      { label: "Streaks & Calendar", to: "/activity", icon: CalendarDays },
      { label: "Roadmap & Goals", to: "/goals", icon: Target },
    ],
  },
  {
    title: "Arena & Account",
    items: [
      { label: "Developer Arena", to: "/arena", icon: Swords },
      { label: "Leaderboard", to: "/leaderboard", icon: Trophy },
      { label: "Community", to: "/community", icon: Users },
      { label: "Friends", to: "/friends", icon: UserPlus },
      { label: "Profile", to: "/profile", icon: User },
      { label: "Settings", to: "/settings", icon: Settings },
    ],
  },
];

export default function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}) {
  const sidebarContent = (
    <div className="flex h-full flex-col bg-white dark:bg-[#111114] border-r border-slate-200 dark:border-zinc-800">
      <div className="flex h-16 items-center justify-between px-4 border-b border-slate-200 dark:border-zinc-800">
        <div className="flex items-center gap-2.5 overflow-hidden">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-600 text-white">
            <Code2 className="h-4 w-4" />
          </div>
          {!collapsed && (
            <div className="truncate">
              <span className="text-sm font-bold tracking-tight text-slate-900 dark:text-zinc-50">
                GrindMap
              </span>
              <span className="ml-1.5 rounded bg-violet-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-violet-600 dark:text-violet-400">
                3.0
              </span>
            </div>
          )}
        </div>

        <button
          onClick={onToggleCollapse}
          className="hidden lg:flex h-7 w-7 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
          aria-label="Toggle sidebar"
        >
          {collapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </button>

        <button
          onClick={onCloseMobile}
          className="lg:hidden flex h-7 w-7 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
          aria-label="Close navigation"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {navSections.map((section) => (
          <div key={section.title}>
            {!collapsed && (
              <p className="mb-1.5 px-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500">
                {section.title}
              </p>
            )}
            <ul className="space-y-0.5">
              {section.items.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      onClick={onCloseMobile}
                      title={collapsed ? item.label : undefined}
                      className={({ isActive }) =>
                        `flex items-center gap-3 rounded-lg px-2.5 py-2 text-xs font-medium transition-colors ${
                          isActive
                            ? "bg-violet-600/10 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400"
                            : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-zinc-400 dark:hover:bg-zinc-800/70 dark:hover:text-zinc-100"
                        }`
                      }
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      {!collapsed && <span className="truncate">{item.label}</span>}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
    </div>
  );

  return (
    <>
      <aside
        className={`hidden lg:block shrink-0 transition-all duration-200 ${
          collapsed ? "w-[72px]" : "w-64"
        }`}
      >
        {sidebarContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm"
            onClick={onCloseMobile}
          />
          <aside className="fixed inset-y-0 left-0 w-64 z-10">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
