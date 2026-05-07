"use client";

import { useEffect, useState } from "react";
import { AnimatedPage, GlassCard } from "@/components/ui";
import { storage } from "@/lib/storage";

const intervals = [1, 3, 7, 14];

export default function RevisionPage() {
  const [items, setItems] = useState<Record<string, string>>({});
  useEffect(() => setItems(storage.getRevision()), []);
  useEffect(() => storage.setRevision(items), [items]);
  const topics = ["Algebra", "Thermodynamics", "Organic Reactions", "World War II"];

  const mark = (topic: string) => setItems((v) => ({ ...v, [topic]: new Date().toISOString() }));

  return (
    <AnimatedPage>
      <h1 className="mb-4 text-3xl font-bold">Revision Reminders</h1>
      <div className="space-y-3">
        {topics.map((topic) => {
          const last = items[topic] ? new Date(items[topic]) : null;
          const overdue = !last || Date.now() - last.getTime() > 3 * 24 * 3600 * 1000;
          return (
            <GlassCard key={topic} className={overdue ? "ring-1 ring-rose-400/70" : ""}>
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="font-semibold">{topic}</p>
                  <p className="text-xs text-white/70">Spaced repetition: {intervals.join(", ")} days</p>
                </div>
                <button onClick={() => mark(topic)} className="rounded-lg bg-emerald-500/30 px-3 py-2 text-sm">Mark Revised</button>
              </div>
            </GlassCard>
          );
        })}
      </div>
    </AnimatedPage>
  );
}
