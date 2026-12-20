import React from "react";
import { Bell, X } from "lucide-react";

export default function NotificationPanel({ onClose }) {
  return (
    <div className="absolute right-0 mt-2 w-80 rounded-xl border border-slate-200 bg-white p-4 shadow-lg dark:border-zinc-800 dark:bg-[#18181b]">
      <div className="flex items-center justify-between border-b border-slate-200 pb-2.5 dark:border-zinc-800">
        <div className="flex items-center gap-2">
          <Bell className="h-4 w-4 text-violet-600 dark:text-violet-400" />
          <span className="text-xs font-semibold text-slate-900 dark:text-zinc-100">
            Notifications
          </span>
        </div>
        <button
          onClick={onClose}
          className="rounded p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-zinc-800"
          aria-label="Close notifications"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
      <div className="py-6 text-center">
        <p className="text-xs text-slate-500 dark:text-zinc-400">
          No new streak alerts right now.
        </p>
      </div>
    </div>
  );
}
