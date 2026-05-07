"use client";

import { useEffect, useState } from "react";
import { AnimatedPage, GlassCard, NeonButton } from "@/components/ui";
import { storage } from "@/lib/storage";
import { TodoItem } from "@/lib/types";
import { motion } from "framer-motion";

export default function TodoPage() {
  const [tasks, setTasks] = useState<TodoItem[]>([]);
  const [text, setText] = useState("");
  const [priority, setPriority] = useState<TodoItem["priority"]>("Medium");

  useEffect(() => setTasks(storage.getTodos()), []);
  useEffect(() => storage.setTodos(tasks), [tasks]);

  const add = () => {
    if (!text.trim()) return;
    setTasks((v) => [{ id: crypto.randomUUID(), text: text.trim(), priority, done: false }, ...v]);
    setText("");
  };

  return (
    <AnimatedPage>
      <GlassCard className="mb-4">
        <h1 className="mb-3 text-2xl font-bold">Mission Todo</h1>
        <div className="grid gap-2 md:grid-cols-[1fr_auto_auto]">
          <input className="glass rounded-xl p-3" placeholder="Add a task..." value={text} onChange={(e) => setText(e.target.value)} />
          <select className="glass rounded-xl p-3" value={priority} onChange={(e) => setPriority(e.target.value as TodoItem["priority"])}>
            <option>Low</option><option>Medium</option><option>High</option>
          </select>
          <NeonButton onClick={add}>Add</NeonButton>
        </div>
      </GlassCard>
      <div className="space-y-3">
        {tasks.map((t, i) => (
          <motion.div key={t.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }} className="glass rounded-xl p-4">
            <label className="flex items-center gap-3">
              <input type="checkbox" checked={t.done} onChange={() => setTasks((v) => v.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)))} />
              <span className={t.done ? "line-through opacity-60" : ""}>{t.text}</span>
              <span className={`ml-auto rounded-full px-3 py-1 text-xs ${t.priority === "High" ? "bg-rose-500/30 text-rose-200" : t.priority === "Medium" ? "bg-amber-500/30 text-amber-100" : "bg-cyan-500/30 text-cyan-100"}`}>{t.priority}</span>
            </label>
          </motion.div>
        ))}
      </div>
    </AnimatedPage>
  );
}
