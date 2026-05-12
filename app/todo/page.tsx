"use client";

import { useEffect, useState } from "react";
import { AnimatedPage, GlassCard, NeonButton } from "@/components/ui";
import { storage } from "@/lib/storage";
import { TodoItem } from "@/lib/types";
import { motion } from "framer-motion";
import { auth, db } from "@/lib/firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";

const TODO_DATE_KEY = "studypilot-todos-date";
const TODO_STORAGE_KEY = "studypilot-todos";

const getTodayDate = () => new Date().toISOString().slice(0, 10);

const generateDailyTasks = (): TodoItem[] => [
  {
    id: crypto.randomUUID(),
    text: "Review your study goals for today",
    priority: "Medium",
    done: false,
    auto: true
  },
  {
    id: crypto.randomUUID(),
    text: "Complete one active learning task",
    priority: "High",
    done: false,
    auto: true
  },
  {
    id: crypto.randomUUID(),
    text: "Summarize one topic in your own words",
    priority: "Low",
    done: false,
    auto: true
  }
];

const mergeDailyTasks = (existing: TodoItem[]): TodoItem[] => {
  const today = getTodayDate();
  const savedDate = typeof window !== "undefined" ? window.localStorage.getItem(TODO_DATE_KEY) : null;
  const manualTasks = existing.filter((task) => !task.auto);
  const currentAuto = existing.filter((task) => task.auto);

  if (savedDate === today && currentAuto.length > 0) {
    return [...currentAuto, ...manualTasks];
  }

  if (typeof window !== "undefined") {
    window.localStorage.setItem(TODO_DATE_KEY, today);
  }

  return [...generateDailyTasks(), ...manualTasks];
};

export default function TodoPage() {
  const [tasks, setTasks] = useState<TodoItem[]>([]);
  const [text, setText] = useState("");
  const [priority, setPriority] = useState<TodoItem["priority"]>("Medium");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState("");
  const [initialized, setInitialized] = useState(false);

  const saveTodos = async (nextTasks: TodoItem[]) => {
    storage.setTodos(nextTasks);

    const userId = auth.currentUser?.uid;
    if (!userId) return;

    try {
      await setDoc(doc(db, "users", userId, "data", "todos"), {
        list: nextTasks,
        updatedAt: new Date().toISOString()
      });
    } catch (error) {
      console.error("Failed to save todos to Firestore:", error);
    }
  };

  const loadTodos = async () => {
    let loaded: TodoItem[] = [];
    const userId = auth.currentUser?.uid;

    if (userId) {
      try {
        const snap = await getDoc(doc(db, "users", userId, "data", "todos"));
        if (snap.exists()) {
          const data = snap.data();
          loaded = Array.isArray(data?.list) ? data.list : [];
          storage.setTodos(loaded);
        } else {
          const local = localStorage.getItem(TODO_STORAGE_KEY);
          if (local) {
            loaded = JSON.parse(local);
            await setDoc(doc(db, "users", userId, "data", "todos"), {
              list: loaded,
              updatedAt: new Date().toISOString()
            });
          }
        }
      } catch (error) {
        console.error("Failed to load todos from Firestore:", error);
        const local = localStorage.getItem(TODO_STORAGE_KEY);
        if (local) {
          loaded = JSON.parse(local);
        }
      }
    } else {
      const local = localStorage.getItem(TODO_STORAGE_KEY);
      if (local) {
        loaded = JSON.parse(local);
      }
    }

    const merged = mergeDailyTasks(loaded);
    setTasks(merged);
    setInitialized(true);
  };

  useEffect(() => {
    loadTodos();
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        loadTodos();
      }
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!initialized) return;
    saveTodos(tasks);
  }, [tasks, initialized]);

  const handleAdd = () => {
    if (!text.trim()) return;
    const nextTasks = [
      { id: crypto.randomUUID(), text: text.trim(), priority, done: false },
      ...tasks
    ];
    setTasks(nextTasks);
    setText("");
  };

  const toggleDone = (taskId: string) => {
    setTasks((prev) => prev.map((task) => task.id === taskId ? { ...task, done: !task.done } : task));
  };

  const startEdit = (task: TodoItem) => {
    setEditingId(task.id);
    setEditingText(task.text);
  };

  const saveEdit = (taskId: string) => {
    setTasks((prev) => prev.map((task) => task.id === taskId ? { ...task, text: editingText } : task));
    setEditingId(null);
    setEditingText("");
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditingText("");
  };

  const deleteTask = (taskId: string) => {
    setTasks((prev) => prev.filter((task) => task.id !== taskId));
  };

  return (
    <AnimatedPage>
      <GlassCard className="mb-4">
        <h1 className="mb-3 text-2xl font-bold">Mission Todo</h1>
        <div className="grid gap-2 md:grid-cols-[1fr_auto_auto]">
          <input
            className="glass rounded-xl p-3"
            placeholder="Add a task..."
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") handleAdd(); }}
          />
          <select className="glass rounded-xl p-3" value={priority} onChange={(e) => setPriority(e.target.value as TodoItem["priority"])}>
            <option>Low</option>
            <option>Medium</option>
            <option>High</option>
          </select>
          <NeonButton onClick={handleAdd}>Add</NeonButton>
        </div>
      </GlassCard>

      <div className="space-y-3">
        {tasks.map((task, i) => (
          <motion.div
            key={task.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06 }}
            className="glass rounded-xl p-4"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <label className="flex items-center gap-3 flex-1">
                <input
                  type="checkbox"
                  checked={task.done}
                  onChange={() => toggleDone(task.id)}
                />
                {editingId === task.id ? (
                  <input
                    className="glass flex-1 rounded-xl px-3 py-2 text-white bg-slate-900/80"
                    value={editingText}
                    onChange={(e) => setEditingText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") saveEdit(task.id);
                      if (e.key === "Escape") cancelEdit();
                    }}
                  />
                ) : (
                  <span className={task.done ? "line-through opacity-60" : ""}>{task.text}</span>
                )}
              </label>

              <div className="flex flex-wrap items-center gap-2">
                <span className={`rounded-full px-3 py-1 text-xs ${task.priority === "High" ? "bg-rose-500/30 text-rose-200" : task.priority === "Medium" ? "bg-amber-500/30 text-amber-100" : "bg-cyan-500/30 text-cyan-100"}`}>
                  {task.priority}
                </span>
                {editingId === task.id ? (
                  <>
                    <NeonButton className="px-4 py-2" onClick={() => saveEdit(task.id)}>Save</NeonButton>
                    <NeonButton className="px-4 py-2" onClick={cancelEdit}>Cancel</NeonButton>
                  </>
                ) : (
                  <>
                    <NeonButton className="px-4 py-2" onClick={() => startEdit(task)}>Edit</NeonButton>
                    <NeonButton className="px-4 py-2" onClick={() => deleteTask(task.id)}>Delete</NeonButton>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </AnimatedPage>
  );
}
