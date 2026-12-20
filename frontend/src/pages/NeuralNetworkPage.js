import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import NeuralNetworkGraph from "../components/neural/NeuralNetworkGraph";

export default function NeuralNetworkPage() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-zinc-50">
            Developer Growth Map
          </h1>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-zinc-400">
            Full-screen interactive neural visualization of your coding ecosystem.
          </p>
        </div>
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-zinc-800 dark:bg-[#111114] dark:text-zinc-200 dark:hover:bg-zinc-800"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Overview
        </Link>
      </div>

      <NeuralNetworkGraph height={620} expanded />
    </div>
  );
}
