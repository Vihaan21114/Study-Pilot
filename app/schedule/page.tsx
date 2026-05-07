"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatedPage, GlassCard, ProgressBar } from "@/components/ui";
import { storage } from "@/lib/storage";
import { OnboardingData, StudySlot } from "@/lib/types";
import { motion } from "framer-motion";

function toMinutes(time: string) {
  const [hours = "17", minutes = "00"] = time.split(":");
  return Number(hours) * 60 + Number(minutes);
}

function formatMinutes(totalMinutes: number) {
  const normalized = ((totalMinutes % (24 * 60)) + 24 * 60) % (24 * 60);
  const hours = Math.floor(normalized / 60)
    .toString()
    .padStart(2, "0");
  const minutes = (normalized % 60).toString().padStart(2, "0");
  return `${hours}:${minutes}`;
}

function generateScheduleFromProfile(profile: OnboardingData, previous: StudySlot[]) {
  const subjects = profile.subjects.filter((subject) => subject.name.trim());
  if (!subjects.length) return [];

  const sortedSubjects = [...subjects].sort((a, b) => {
    const confidenceScore = { Weak: 0, Okay: 1, Strong: 2 };
    if (a.confidence !== b.confidence) {
      return confidenceScore[a.confidence] - confidenceScore[b.confidence];
    }

    if (!a.examDate && !b.examDate) return 0;
    if (!a.examDate) return 1;
    if (!b.examDate) return -1;
    return new Date(a.examDate).getTime() - new Date(b.examDate).getTime();
  });

  const doneMap = new Map(previous.map((slot) => [`${slot.time}-${slot.subject}`, slot.done]));
  const slotCount = Math.max(1, Math.floor(profile.hoursPerDay || 1));
  const startMinutes = toMinutes(profile.preferredStartTime || "17:00");

  return Array.from({ length: slotCount }, (_, index) => {
    const start = startMinutes + index * 60;
    const end = start + 60;
    const subject = sortedSubjects[index % sortedSubjects.length];
    const time = `${formatMinutes(start)} - ${formatMinutes(end)}`;
    const doneKey = `${time}-${subject.name}`;

    return {
      id: `slot-${index + 1}`,
      time,
      subject: subject.name,
      weak: subject.confidence === "Weak",
      done: doneMap.get(doneKey) ?? false
    };
  });
}

export default function SchedulePage() {
  const [slots, setSlots] = useState<StudySlot[]>([]);
  useEffect(() => {
    const profile = storage.getProfile();
    if (!profile) return;

    const existingSchedule = storage.getSchedule();
    const generated = generateScheduleFromProfile(profile, existingSchedule);
    setSlots(generated);
    storage.setSchedule(generated);
  }, []);

  useEffect(() => {
    if (slots.length) storage.setSchedule(slots);
  }, [slots]);

  const progress = useMemo(() => (slots.length ? (slots.filter((s) => s.done).length / slots.length) * 100 : 0), [slots]);

  return (
    <AnimatedPage>
      <GlassCard className="mb-4">
        <h1 className="mb-3 text-2xl font-bold">Study Schedule</h1>
        <ProgressBar value={progress} />
      </GlassCard>
      <div className="space-y-3">
        {slots.length ? (
          slots.map((slot, i) => (
            <motion.button
              key={slot.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: i * 0.1 }}
              onClick={() => setSlots((v) => v.map((x) => (x.id === slot.id ? { ...x, done: !x.done } : x)))}
              className={`w-full rounded-xl border p-4 text-left ${slot.done ? "border-emerald-400/80 line-through opacity-70" : "border-white/20"} ${slot.weak ? "shadow-[0_0_20px_rgba(248,113,113,0.35)]" : ""}`}
            >
              <p className="text-sm text-cyan-200">{slot.time}</p>
              <p className="text-lg font-semibold">{slot.subject}</p>
            </motion.button>
          ))
        ) : (
          <GlassCard>
            <p className="text-white/75">No subjects found. Add your current subjects and exam dates from Manage Subjects & Exams.</p>
          </GlassCard>
        )}
      </div>
    </AnimatedPage>
  );
}
