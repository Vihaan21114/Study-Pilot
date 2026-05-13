"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AnimatedPage, GlassCard, LoadingRing, NeonButton, Typewriter } from "@/components/ui";
import { askGemini } from "@/lib/gemini";
import { storage } from "@/lib/storage";
import { saveNote } from "@/lib/saved";
import { Bookmark, BookmarkCheck, Check } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function NotesPage() {
  const { userId } = useAuth();
  const [topic, setTopic] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState("");
  const [saved, setSaved] = useState<string[]>([]);
  const [isSaved, setIsSaved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  
  useEffect(() => setSaved(storage.getNotes()), []);

  const generate = async () => {
    if (!topic.trim()) return;
    setLoading(true);
    setIsSaved(false);
    setShowSuccess(false);
    try {
      setResult(await askGemini(`Create concise revision notes with bullets and memory tips for: ${topic}`));
    } finally {
      setLoading(false);
    }
  };

  const save = async () => {
    if (!result || !topic.trim() || !userId) return;
    
    setIsSaving(true);
    try {
      const success = await saveNote(userId, topic, result, "General");
      if (success) {
        setIsSaved(true);
        setShowSuccess(true);
        // Also save to localStorage for backward compatibility
        const next = [result, ...saved].slice(0, 12);
        setSaved(next);
        storage.setNotes(next);
        
        // Hide success message after 3 seconds
        setTimeout(() => setShowSuccess(false), 3000);
      }
    } catch (error) {
      console.error('Error saving note:', error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <AnimatedPage>
      <GlassCard className="space-y-3">
        <h1 className="text-2xl font-bold">Notes Generator</h1>
        <input 
          value={topic} 
          onChange={(e) => setTopic(e.target.value)} 
          className="glass w-full rounded-xl p-3" 
          placeholder="Topic for notes..." 
        />
        <NeonButton onClick={generate}>Generate Notes</NeonButton>
        
        {loading ? (
          <LoadingRing />
        ) : result && (
          <div className="relative">
            <Typewriter text={result} />
            
            {/* Save Button with Bookmark Icon */}
            <motion.button
              onClick={save}
              disabled={isSaving}
              whileHover={{ scale: isSaving ? 1 : 1.05 }}
              whileTap={{ scale: isSaving ? 1 : 0.95 }}
              className={`absolute top-2 right-2 p-2 rounded-lg transition-all duration-200 ${
                isSaved 
                  ? "bg-amber-500/30 border border-amber-400/50 text-amber-300" 
                  : "bg-purple-500/20 border border-purple-400/30 text-purple-300 hover:bg-purple-500/30"
              }`}
              title={isSaved ? "Already saved" : "Save notes"}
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
          </div>
        )}
        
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
              <span className="text-sm font-medium">Notes saved successfully ✓</span>
            </motion.div>
          )}
        </AnimatePresence>
      </GlassCard>
      
      {/* Previously Saved Notes */}
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        {saved.map((n, i) => (
          <GlassCard key={i} className="text-sm text-white/80">{n.slice(0, 240)}...</GlassCard>
        ))}
      </div>
    </AnimatedPage>
  );
}
