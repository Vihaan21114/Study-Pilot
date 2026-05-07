"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { AnimatedPage, GlassCard, NeonButton, ProgressBar } from "@/components/ui";
import { storage } from "@/lib/storage";
import { Confidence, OnboardingData } from "@/lib/types";
import { useAuth } from "@/context/AuthContext";
import { doc, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";

const fields = ["Science", "Commerce", "Arts", "Engineering", "Medical", "Other"];

export default function OnboardingPage() {
  const router = useRouter();
  const { userId } = useAuth();
  const [step, setStep] = useState(1);
  const [data, setData] = useState<OnboardingData>({
    name: "",
    grade: "",
    country: "",
    field: "",
    hoursPerDay: 2,
    preferredStartTime: "17:00",
    subjects: [{ id: crypto.randomUUID(), name: "", confidence: "Okay", examDate: "", syllabus: "" }]
  });

  useEffect(() => {
    const currentUser = storage.getCurrentUser();
    if (currentUser?.name) {
      setData((existing) => ({
        ...existing,
        name: existing.name || currentUser.name
      }));
    }
  }, []);

  const progress = useMemo(() => (step / 3) * 100, [step]);
  const addSubject = () =>
    setData((d) => ({
      ...d,
      subjects: [...d.subjects, { id: crypto.randomUUID(), name: "", confidence: "Okay", examDate: "", syllabus: "" }]
    }));

  const updateSubject = (id: string, patch: Partial<(typeof data.subjects)[number]>) => {
    setData((d) => ({
      ...d,
      subjects: d.subjects.map((s) => (s.id === id ? { ...s, ...patch } : s))
    }));
  };

  const finish = async () => {
    if (!userId) return;
    
    try {
      // Save to localStorage first
      storage.setProfile(data);
      
      // Save profile to Firestore
      await setDoc(doc(db, 'users', userId, 'profile'), {
        name: data.name,
        grade: data.grade,
        country: data.country,
        field: data.field,
        hoursPerDay: data.hoursPerDay,
        preferredStartTime: data.preferredStartTime,
        createdAt: new Date().toISOString()
      });
      
      // Save subjects to Firestore
      await setDoc(doc(db, 'users', userId, 'subjects'), {
        list: data.subjects,
        createdAt: new Date().toISOString()
      });
      
      // Initialize empty data for todos, schedule, notes, syllabus
      await setDoc(doc(db, 'users', userId, 'todos'), {
        list: [],
        createdAt: new Date().toISOString()
      });
      
      await setDoc(doc(db, 'users', userId, 'schedule'), {
        slots: [],
        createdAt: new Date().toISOString()
      });
      
      await setDoc(doc(db, 'users', userId, 'notes'), {
        list: [],
        createdAt: new Date().toISOString()
      });
      
      await setDoc(doc(db, 'users', userId, 'syllabus'), {
        content: "",
        createdAt: new Date().toISOString()
      });
      
      router.push("/home");
    } catch (error) {
      console.error('Error saving onboarding data:', error);
      // Still save to localStorage as fallback
      storage.setProfile(data);
      router.push("/home");
    }
  };

  return (
    <AnimatedPage>
      <GlassCard className="mx-auto max-w-3xl space-y-6">
        <h1 className="text-3xl font-bold">Build your StudyPilot profile</h1>
        <ProgressBar value={progress} />
        <motion.div key={step} initial={{ x: 40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ duration: 0.4 }}>
          {step === 1 && (
            <div className="grid gap-4">
              <input className="glass rounded-xl p-3" placeholder="Name" value={data.name} onChange={(e) => setData({ ...data, name: e.target.value })} />
              <input className="glass rounded-xl p-3" placeholder="Grade / Year" value={data.grade} onChange={(e) => setData({ ...data, grade: e.target.value })} />
              <input className="glass rounded-xl p-3" placeholder="Country" value={data.country} onChange={(e) => setData({ ...data, country: e.target.value })} />
              <select className="glass rounded-xl p-3" value={data.field} onChange={(e) => setData({ ...data, field: e.target.value })}>
                <option value="">Select field of study</option>
                {fields.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>
          )}
          {step === 2 && (
            <div className="grid gap-4">
              <label className="grid gap-1">
                <span>Study hours/day</span>
                <input type="number" min={1} max={16} className="glass rounded-xl p-3" value={data.hoursPerDay} onChange={(e) => setData({ ...data, hoursPerDay: Number(e.target.value) })} />
              </label>
              <label className="grid gap-1">
                <span>Preferred start time</span>
                <input type="time" className="glass rounded-xl p-3" value={data.preferredStartTime} onChange={(e) => setData({ ...data, preferredStartTime: e.target.value })} />
              </label>
            </div>
          )}
          {step === 3 && (
            <div className="space-y-3">
              {data.subjects.map((subject) => (
                <div key={subject.id} className="grid gap-2 rounded-xl border border-white/20 p-3">
                  <input
                    className="glass rounded-xl p-3"
                    placeholder="Subject"
                    value={subject.name}
                    onChange={(e) => updateSubject(subject.id, { name: e.target.value })}
                  />
                  <input
                    type="date"
                    className="glass rounded-xl p-3"
                    value={subject.examDate}
                    onChange={(e) => updateSubject(subject.id, { examDate: e.target.value })}
                  />
                  <p className="text-xs text-white/60">Exam date: type or select the date for this subject.</p>
                  <textarea
                    className="glass rounded-xl p-3"
                    rows={5}
                    placeholder={`Topic 1: Trigonometry\nResources: NCERT chapter 8, class notes, YouTube link\nTopic 2: Probability\nResources: Worksheet 3, textbook exercises`}
                    value={subject.syllabus}
                    onChange={(e) => updateSubject(subject.id, { syllabus: e.target.value })}
                  />
                  <p className="text-xs text-white/60">Add one topic name, then its resources, then repeat for the next topic if needed.</p>
                  <label className="grid gap-1">
                    <span className="text-sm text-white/80">How good are you at this subject?</span>
                    <select
                      className="glass rounded-xl p-3"
                      value={subject.confidence}
                      onChange={(e) => updateSubject(subject.id, { confidence: e.target.value as Confidence })}
                    >
                      <option>Weak</option>
                      <option>Okay</option>
                      <option>Strong</option>
                    </select>
                  </label>
                </div>
              ))}
              <NeonButton onClick={addSubject}>+ Add Subject</NeonButton>
            </div>
          )}
        </motion.div>
        <div className="flex justify-between">
          <NeonButton onClick={() => setStep((s) => Math.max(1, s - 1))}>Back</NeonButton>
          {step < 3 ? (
            <NeonButton onClick={() => setStep((s) => Math.min(3, s + 1))}>Next</NeonButton>
          ) : (
            <NeonButton onClick={finish}>Complete</NeonButton>
          )}
        </div>
      </GlassCard>
    </AnimatedPage>
  );
}
