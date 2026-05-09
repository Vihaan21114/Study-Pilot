"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Quote, LogOut, User } from "lucide-react";
import { AnimatedPage, GlassCard, NeonButton, Typewriter } from "@/components/ui";
import { storage } from "@/lib/storage";
import { askGemini } from "@/lib/gemini";
import { saveUserData } from "@/lib/db";
import { Subject } from "@/lib/types";
import { useAuth } from "@/context/AuthContext";

const dailyQuotes = [
  "The secret of getting ahead is getting started.",
  "Hard work beats talent when talent doesn't work hard.",
  "Don't watch the clock. Do what it does — keep going.",
  "Success is the sum of small efforts repeated day in and day out.",
  "The pain of studying is temporary. The pride of achievement is forever.",
  "Dream big. Start small. Act now.",
  "Believe you can and you're halfway there."
];

const getDailyQuote = () => {
  const dayIndex = new Date().getDay();
  return dailyQuotes[dayIndex];
};

export default function HomePage() {
  const router = useRouter();
  const { user, userId, signOut } = useAuth();
  const [name, setName] = useState("Student");
  const [quote, setQuote] = useState("Loading motivation...");
  const [nextExam, setNextExam] = useState<Subject | null>(null);
  const [counter, setCounter] = useState({ days: 0, hours: 0, minutes: 0 });
  const [subjects, setSubjects] = useState<Subject[]>([]);

  useEffect(() => {
    const profile = storage.getProfile();
    if (!profile) {
      router.push("/onboarding");
      return;
    }
    setName(profile.name || "Student");
    const rankedSubjects = profile.subjects
      .filter((s) => s.name)
      .sort((a, b) => {
        if (!a.examDate) return 1;
        if (!b.examDate) return -1;
        return new Date(a.examDate).getTime() - new Date(b.examDate).getTime();
      });
    setSubjects(rankedSubjects.slice(0, 3));
    setNextExam(rankedSubjects.find((s) => !!s.examDate) ?? null);
    setQuote(getDailyQuote());
  }, [router]);

  useEffect(() => {
    if (!nextExam?.examDate) return;
    const id = setInterval(() => {
      const target = new Date(nextExam.examDate).getTime();
      const now = Date.now();
      const diff = Math.max(0, target - now);
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / (1000 * 60)) % 60);
      setCounter({ days, hours, minutes });
    }, 1000);
    return () => clearInterval(id);
  }, [nextExam]);

  const todoPreview = useMemo(() => storage.getTodos().slice(0, 3), []);

  const handleLogout = async () => {
    try {
      console.log("Logout button clicked");
      
      // Save current data to Firebase before logging out
if (userId) {
  console.log("Saving user data before logout");

  const profile = storage.getProfile();

  if (!profile) {
    console.error("No profile found");
    return;
  }

  const subjects = storage.getSubjects();
  const todos = storage.getTodos();
  const schedule = storage.getSchedule();
  const notes = storage.getNotes();
  const syllabus = storage.getSyllabus();

  const saveResult = await saveUserData(userId, {
    profile: {
      ...profile!,
      board: (profile as any).board ?? '',
      startTime: (profile as any).startTime ?? '07:00',
      hoursPerDay: String((profile as any).hoursPerDay ?? '3'),
    } as any,
    subjects: subjects as any,
    todos: todos as any,
    schedule: schedule as any,
    notes: notes as any,
    syllabus: syllabus as any,
  });

  console.log("Save result:", saveResult);
}

      // Use the AuthContext signOut function
      console.log("Signing out from Firebase");
      await signOut();
      
    } catch (error) {
      console.error("Logout error:", error);
      // Still redirect even if Firebase sync fails
      storage.clearAll();
      router.push("/login");
    }
  };

  return (
    <AnimatedPage>
      <div className="grid gap-4">
        <GlassCard>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <Typewriter text={`Welcome back, ${name}. Ready to dominate today?`} className="text-3xl font-bold" />
              <p className="mt-2 text-sm text-white/70">
                Next subject exam: <span className="text-cyan-200">{nextExam?.name ?? "Add subject exam dates in onboarding"}</span>
              </p>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleLogout}
              className="p-2 rounded-lg bg-red-500/20 border border-red-500/30 text-red-300 hover:bg-red-500/30 transition-all"
              title="Logout"
              type="button"
            >
              <LogOut className="w-5 h-5" />
            </motion.button>
          </div>
          <div className="mt-3">
            <NeonButton onClick={() => router.push("/subjects")}>Manage Subjects & Exams</NeonButton>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-3 text-center orbitron">
            <div className="glass rounded-xl p-3"><p className="text-3xl text-cyan-300">{counter.days}</p><p className="text-xs">Days</p></div>
            <div className="glass rounded-xl p-3"><p className="text-3xl text-purple-300">{counter.hours}</p><p className="text-xs">Hours</p></div>
            <div className="glass rounded-xl p-3"><p className="text-3xl text-amber-300">{counter.minutes}</p><p className="text-xs">Minutes</p></div>
          </div>
        </GlassCard>

        <GlassCard>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="flex items-start gap-3"
          >
            <Quote className="w-5 h-5 text-cyan-300 flex-shrink-0 mt-1 shadow-[0_0_10px_#06b6d4]" />
            <div className="flex-1">
              <h2 className="mb-2 text-xl font-bold">Daily Motivation</h2>
              <Typewriter text={quote} className="text-cyan-200 italic text-lg" />
            </div>
          </motion.div>
        </GlassCard>

        <div className="grid gap-4 md:grid-cols-2">
          <GlassCard>
            <h3 className="mb-3 text-lg font-semibold">Top Focus Subjects</h3>
            <ul className="space-y-2">
              {subjects.map((s, i) => (
                <li key={s.id} className="glass rounded-xl p-3" style={{ animationDelay: `${i * 100}ms` }}>
                  <p className="font-semibold">{s.name}</p>
                  <p className="text-xs text-white/70">Exam: {s.examDate || "Not set"}</p>
                  <p className="line-clamp-2 text-xs text-white/70">{s.syllabus || "No syllabus added yet."}</p>
                </li>
              ))}
            </ul>
          </GlassCard>
          <GlassCard>
            <h3 className="mb-3 text-lg font-semibold">Quick Todo</h3>
            <ul className="space-y-2">
              {todoPreview.length ? todoPreview.map((t) => <li key={t.id} className="glass rounded-xl p-3">{t.text}</li>) : <li className="text-white/60">No tasks yet. Add your first mission in Todo.</li>}
            </ul>
          </GlassCard>
        </div>
      </div>
    </AnimatedPage>
  );
}
