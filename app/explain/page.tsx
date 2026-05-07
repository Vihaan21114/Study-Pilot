"use client";

import { useState } from "react";
import { AnimatedPage, GlassCard, LoadingRing, NeonButton, Typewriter } from "@/components/ui";
import { askGemini } from "@/lib/gemini";

export default function ExplainPage() {
  const [topic, setTopic] = useState("");
  const [resp, setResp] = useState("");
  const [loading, setLoading] = useState(false);

  const explain = async (mode = "normal") => {
    if (!topic.trim()) return;
    setLoading(true);
    try {
      const text = await askGemini(
        `Explain this concept for a student in simple language: ${topic}. ${
          mode === "different" ? "Use a different teaching style and analogy." : ""
        }`
      );
      setResp(text);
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
        {loading ? <LoadingRing /> : resp ? <Typewriter text={resp} /> : <p className="text-white/60">Ask any concept to get a clear explanation.</p>}
        {resp && <NeonButton className="mt-4" onClick={() => explain("different")}>Explain Differently</NeonButton>}
      </GlassCard>
    </AnimatedPage>
  );
}
