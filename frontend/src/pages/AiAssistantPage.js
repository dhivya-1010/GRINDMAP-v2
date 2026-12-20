import React, { useState } from "react";
import { motion } from "framer-motion";
import { Bot, Send, Sparkles, Loader2 } from "lucide-react";
import { useUniverse } from "../context/UniverseContext";

const QUICK_PROMPTS = [
  "Generate a 7-day improvement plan for my profile",
  "Which DSA topics should I focus on next?",
  "How should I prepare for backend & system design interviews?",
  "Suggest a portfolio project based on my skills",
];

export default function AiAssistantPage() {
  const { askAssistant, overview } = useUniverse();
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      provider: "system",
      text: "Hello! I'm your GrindMap 3.0 AI Developer Assistant. Ask me about your DNA profile, weak DSA patterns, interview prep, or a weekly improvement plan.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const sendPrompt = async (promptText) => {
    const q = promptText.trim();
    if (!q || loading) return;

    setMessages((prev) => [...prev, { role: "user", text: q }]);
    setInput("");
    setLoading(true);

    try {
      const res = await askAssistant(q);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", provider: res.provider, text: res.reply },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          provider: "error",
          text: err.message || "Unable to reach AI Assistant backend.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="flex h-[calc(100vh-8.5rem)] flex-col space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-zinc-50">
              AI Developer Assistant
            </h1>
            <span className="inline-flex items-center gap-1 rounded-full bg-violet-500/10 px-2.5 py-0.5 text-xs font-semibold text-violet-600 dark:text-violet-400">
              <Bot className="h-3.5 w-3.5" /> Context-Aware
            </span>
          </div>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-zinc-400">
            Archetype: <strong>{overview?.dna?.archetype || "Loading..."}</strong> • DNA Index:{" "}
            <strong>{overview?.dna?.average ?? 0}/100</strong>
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {QUICK_PROMPTS.map((qp) => (
          <button
            key={qp}
            type="button"
            onClick={() => sendPrompt(qp)}
            className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-violet-500 hover:text-violet-600 dark:border-zinc-800 dark:bg-[#111114] dark:text-zinc-300 dark:hover:text-violet-400"
          >
            <Sparkles className="h-3 w-3 text-violet-500" />
            {qp}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-4 space-y-3 dark:border-zinc-800 dark:bg-[#111114]">
        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-xl whitespace-pre-line rounded-2xl px-4 py-3 text-xs leading-relaxed ${
                m.role === "user"
                  ? "bg-violet-600 text-white"
                  : "border border-slate-200 bg-slate-50 text-slate-800 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
              }`}
            >
              {m.provider && m.role === "assistant" && m.provider !== "system" && (
                <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wider text-violet-600 dark:text-violet-400">
                  Source: {m.provider}
                </span>
              )}
              {m.text}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Loader2 className="h-4 w-4 animate-spin text-violet-600" />
            Analyzing your GrindMap profile...
          </div>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendPrompt(input);
        }}
        className="flex gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask for a learning plan, DSA advice, or project recommendation..."
          className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-500 focus:outline-none dark:border-zinc-800 dark:bg-[#111114] dark:text-zinc-100 dark:placeholder:text-zinc-500"
        />
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-violet-500 disabled:opacity-60"
        >
          <Send className="h-4 w-4" />
          Send
        </button>
      </form>
    </motion.div>
  );
}
