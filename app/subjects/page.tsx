"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatedPage, GlassCard, NeonButton } from "@/components/ui";
import { storage } from "@/lib/storage";
import { Confidence, OnboardingData, Subject } from "@/lib/types";

function buildEmptySubject(): Subject {
  return {
    id: crypto.randomUUID(),
    name: "",
    examDate: "",
    syllabus: "",
    confidence: "Okay"
  };
}

export default function SubjectsPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<OnboardingData | null>(null);

  useEffect(() => {
    const savedProfile = storage.getProfile();
    if (!savedProfile) {
      router.replace("/onboarding");
      return;
    }
    setProfile(savedProfile);
  }, [router]);

  const updateSubject = (id: string, patch: Partial<Subject>) => {
    setProfile((current) => {
      if (!current) return current;
      return {
        ...current,
        subjects: current.subjects.map((subject) => (subject.id === id ? { ...subject, ...patch } : subject))
      };
    });
  };

  const addSubject = () => {
    setProfile((current) => {
      if (!current) return current;
      return {
        ...current,
        subjects: [...current.subjects, buildEmptySubject()]
      };
    });
  };

  const removeSubject = (id: string) => {
    setProfile((current) => {
      if (!current) return current;
      return {
        ...current,
        subjects: current.subjects.filter((subject) => subject.id !== id)
      };
    });
  };

  const saveChanges = () => {
    if (!profile) return;
    storage.setProfile(profile);
    router.push("/home");
  };

  if (!profile) {
    return null;
  }

  return (
    <AnimatedPage>
      <GlassCard className="mx-auto max-w-4xl space-y-5">
        <h1 className="text-3xl font-bold">Manage Subjects & Exams</h1>
        <p className="text-sm text-white/70">
          Add new subjects/exam dates anytime after logging in, especially when an old exam is finished.
        </p>

        <div className="space-y-4">
          {profile.subjects.map((subject) => (
            <div key={subject.id} className="grid gap-2 rounded-xl border border-white/20 p-4">
              <input
                className="glass rounded-xl p-3"
                placeholder="Subject name (for example: Mathematics)"
                value={subject.name}
                onChange={(e) => updateSubject(subject.id, { name: e.target.value })}
              />
              <label className="grid gap-1">
                <span className="text-sm text-white/80">Exam date (type/select date in this box)</span>
                <input
                  type="date"
                  className="glass rounded-xl p-3"
                  value={subject.examDate}
                  onChange={(e) => updateSubject(subject.id, { examDate: e.target.value })}
                />
              </label>
              <label className="grid gap-1">
                <span className="text-sm text-white/80">Topics and resources</span>
                <textarea
                  className="glass rounded-xl p-3"
                  rows={5}
                  placeholder={`Topic 1: Trigonometry\nResources: NCERT chapter 8, class notes, YouTube link\nTopic 2: Probability\nResources: Worksheet 3, textbook exercises`}
                  value={subject.syllabus}
                  onChange={(e) => updateSubject(subject.id, { syllabus: e.target.value })}
                />
              </label>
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
              <div>
                <NeonButton className="bg-rose-600/80" onClick={() => removeSubject(subject.id)}>
                  Remove Subject
                </NeonButton>
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-3">
          <NeonButton onClick={addSubject}>+ Add Another Subject</NeonButton>
          <NeonButton onClick={saveChanges}>Save Changes</NeonButton>
        </div>
      </GlassCard>
    </AnimatedPage>
  );
}
