"use client";

import { useState } from "react";
import { AnimatedPage, GlassCard, LoadingRing, NeonButton, Typewriter } from "@/components/ui";
import { askGemini } from "@/lib/gemini";
import { motion } from "framer-motion";

type Msg = { role: "user" | "ai"; text: string };

export default function DoubtPage() {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const send = async () => {
    if (!input.trim() || loading) return;
    const value = input.trim();
    setInput("");
    setError("");
    setMessages((v) => [...v, { role: "user", text: value }]);
    setLoading(true);
    try {
      const answer = await askGemini(`Solve this student doubt clearly:\n${value}`);
      setMessages((v) => [...v, { role: "ai", text: answer }]);
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : "Failed to get answer. Please try again.";
      setError(errorMsg);
      setMessages((v) => [...v, { role: "ai", text: errorMsg }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatedPage>
      <GlassCard className="mb-4">
        <h1 className="text-2xl font-bold">Doubt Solver</h1>
      </GlassCard>
      <div className="mb-4 space-y-3">
        {error && <div className="text-red-400 text-sm p-3 bg-red-500/20 rounded-lg mb-3">{error}</div>}
        {messages.map((m, i) => (
          <motion.div key={i} initial={{ x: m.role === "user" ? 40 : -40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} className={`max-w-[85%] rounded-2xl p-4 ${m.role === "user" ? "ml-auto bg-electric/25" : m.text.includes("Failed") ? "bg-red-500/20" : "bg-cyan-500/20"}`}>
            {m.role === "ai" ? <Typewriter text={m.text} /> : <p>{m.text}</p>}
          </motion.div>
        ))}
        {loading && <LoadingRing />}
      </div>
      <div className="flex gap-2">
        <input className="glass flex-1 rounded-xl p-3" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask any doubt..." />
        <NeonButton onClick={send}>Send</NeonButton>
      </div>
    </AnimatedPage>
  );
}
