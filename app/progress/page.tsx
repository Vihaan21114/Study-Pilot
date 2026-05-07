"use client";

import { useMemo } from "react";
import { AnimatedPage, GlassCard } from "@/components/ui";
import { storage } from "@/lib/storage";

export default function ProgressPage() {
  const todos = storage.getTodos();
  const schedule = storage.getSchedule();
  const doneTodos = useMemo(() => todos.filter((t) => t.done).length, [todos]);
  const doneSlots = useMemo(() => schedule.filter((s) => s.done).length, [schedule]);
  const streak = Math.max(1, doneTodos + doneSlots);
  const todoPct = todos.length ? Math.round((doneTodos / todos.length) * 100) : 0;
  const schedulePct = schedule.length ? Math.round((doneSlots / schedule.length) * 100) : 0;

  return (
    <AnimatedPage>
      <h1 className="mb-4 text-3xl font-bold">Progress Dashboard</h1>
      <div className="grid gap-4 md:grid-cols-3">
        <GlassCard><p className="text-sm text-white/70">Todo Completion</p><p className="orbitron text-4xl text-cyan-300">{todoPct}%</p></GlassCard>
        <GlassCard><p className="text-sm text-white/70">Schedule Completion</p><p className="orbitron text-4xl text-purple-300">{schedulePct}%</p></GlassCard>
        <GlassCard><p className="text-sm text-white/70">Streak</p><p className="text-4xl">🔥 {streak}</p></GlassCard>
      </div>
      <div className="mt-4 space-y-3">
        <GlassCard><p>Todo done: {doneTodos} / {todos.length}</p></GlassCard>
        <GlassCard><p>Slots done: {doneSlots} / {schedule.length}</p></GlassCard>
      </div>
    </AnimatedPage>
  );
}
