"use client";

import { useState } from "react";
import { AnimatedPage, GlassCard, LoadingRing, NeonButton, Typewriter } from "@/components/ui";
import { askGemini } from "@/lib/gemini";

export default function ExplainPage() {
  const [topic, setTopic] = useState("");
  const [resp, setResp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const explain = async (mode = "normal") => {
    if (!topic.trim()) return;
    setLoading(true);
    setError("");
    try {
      const text = await askGemini(
        `Explain this concept for a student in simple language: ${topic}. ${
          mode === "different" ? "Use a different teaching style and analogy." : ""
        }`
      );
      setResp(text);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to get explanation. Please try again.");
      setResp("");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatedPage>
      <GlassCard className="space-y-3">
        <h1 className="text-2xl font-bold">Concept Explainer</h1>
        <input value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="Enter a topic..." className="glass w-full rounded-xl p-3" />
        <NeonButton onClick={() => explain()}>Explain</NeonButton>
      </GlassCard>
      <GlassCard className="mt-4">
        {error && <div className="text-red-400 text-sm mb-4 p-3 bg-red-500/20 rounded-lg">{error}</div>}
        {loading ? <LoadingRing /> : resp ? <Typewriter text={resp} /> : <p className="text-white/60">Ask any concept to get a clear explanation.</p>}
        {resp && <NeonButton className="mt-4" onClick={() => explain("different")}>Explain Differently</NeonButton>}
      </GlassCard>
    </AnimatedPage>
  );
}
