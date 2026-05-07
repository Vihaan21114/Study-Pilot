"use client";

import { useState } from "react";
import { AnimatedPage, GlassCard, LoadingRing, NeonButton } from "@/components/ui";
import { askGemini } from "@/lib/gemini";

export default function DiagramsPage() {
  const [prompt, setPrompt] = useState("");
  const [lines, setLines] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const build = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    try {
      const text = await askGemini(`Create a text flowchart for: ${prompt}. Use arrows and short nodes line by line.`);
      setLines(text.split("\n").filter(Boolean));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatedPage>
      <GlassCard className="space-y-3">
        <h1 className="text-2xl font-bold">Flowchart & Diagram Builder</h1>
        <input value={prompt} onChange={(e) => setPrompt(e.target.value)} className="glass w-full rounded-xl p-3" placeholder="Topic..." />
        <NeonButton onClick={build}>Build Diagram</NeonButton>
      </GlassCard>
      <GlassCard className="mt-4">
        {loading ? (
          <LoadingRing />
        ) : (
          <pre className="space-y-1 whitespace-pre-wrap font-mono text-cyan-100">
            {lines.map((l, i) => (
              <p key={i} style={{ animationDelay: `${i * 100}ms` }}>{l}</p>
            ))}
          </pre>
        )}
      </GlassCard>
    </AnimatedPage>
  );
}
