"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AnimatedPage, GlassCard, LoadingRing, NeonButton } from "@/components/ui";
import { askGemini } from "@/lib/gemini";
import { savePaper } from "@/lib/saved";
import { Bookmark, BookmarkCheck, Check } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function SamplePaperPage() {
  const { userId } = useAuth();
  const [subject, setSubject] = useState("");
  const [level, setLevel] = useState("Medium");
  const [loading, setLoading] = useState(false);
  const [questions, setQuestions] = useState<string[]>([]);
  const [isSaved, setIsSaved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const generate = async () => {
    if (!subject.trim()) return;
    setLoading(true);
    setIsSaved(false);
    setShowSuccess(false);
    try {
      const text = await askGemini(
        `Generate 5 ${level} level sample paper questions for ${subject}. Return each question on a new line without numbering.`
      );
      setQuestions(text.split("\n").filter((x: string) => x.trim()).slice(0, 5));
    } finally {
      setLoading(false);
    }
  };

  const handleSavePaper = async () => {
    if (!subject.trim() || questions.length === 0 || !userId) return;
    
    setIsSaving(true);
    try {
      const success = await savePaper(userId, subject, "Sample Paper", level, questions, questions.map(() => "Answer placeholder"));
      if (success) {
        setIsSaved(true);
        setShowSuccess(true);
        
        // Hide success message after 3 seconds
        setTimeout(() => setShowSuccess(false), 3000);
      }
    } catch (error) {
      console.error('Error saving paper:', error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <AnimatedPage>
      <GlassCard className="space-y-3">
        <h1 className="text-2xl font-bold">Sample Paper Generator</h1>
        <div className="grid gap-2 md:grid-cols-3">
          <input className="glass rounded-xl p-3 md:col-span-2" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Subject" />
          <select className="glass rounded-xl p-3" value={level} onChange={(e) => setLevel(e.target.value)}><option>Easy</option><option>Medium</option><option>Hard</option></select>
        </div>
        <NeonButton onClick={generate}>Generate</NeonButton>
        
        {/* Success Toast */}
        <AnimatePresence>
          {showSuccess && (
            <motion.div
              initial={{ opacity: 0, y: -20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.9 }}
              className="flex items-center gap-2 p-3 rounded-lg bg-green-500/20 border border-green-400/30 text-green-300"
            >
              <Check className="w-4 h-4" />
              <span className="text-sm font-medium">Paper saved successfully ✓</span>
            </motion.div>
          )}
        </AnimatePresence>
      </GlassCard>
      
      <div className="mt-4 space-y-3 relative">
        {loading && <LoadingRing />}
        
        {/* Save Paper Button */}
        {questions.length > 0 && (
          <motion.button
            onClick={handleSavePaper}
            disabled={isSaving}
            whileHover={{ scale: isSaving ? 1 : 1.05 }}
            whileTap={{ scale: isSaving ? 1 : 0.95 }}
            className={`absolute top-2 right-2 p-2 rounded-lg transition-all duration-200 z-10 ${
              isSaved 
                ? "bg-amber-500/30 border border-amber-400/50 text-amber-300" 
                : "bg-cyan-500/20 border border-cyan-400/30 text-cyan-300 hover:bg-cyan-500/30"
            }`}
            title={isSaved ? "Already saved" : "Save paper"}
          >
            {isSaving ? (
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                className="w-5 h-5 border-2 border-current/30 border-t-current rounded-full"
              />
            ) : isSaved ? (
              <motion.div
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 0.6, repeat: Infinity }}
              >
                <BookmarkCheck className="w-5 h-5" />
              </motion.div>
            ) : (
              <Bookmark className="w-5 h-5" />
            )}
          </motion.button>
        )}
        
        {questions.map((q, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="glass rounded-xl p-4">
            <p className="font-semibold">Q{i + 1}</p>
            <p className="text-white/85">{q}</p>
          </motion.div>
        ))}
      </div>
    </AnimatedPage>
  );
}
