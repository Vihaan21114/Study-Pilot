"use client";

import { AnimatedPage, GlassCard, NeonButton } from "@/components/ui";
import { motion } from "framer-motion";
import { BookOpen, Brain, CalendarClock, ChartNoAxesCombined, FilePenLine, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";

const features = [
  { title: "Smart Schedules", icon: CalendarClock },
  { title: "Doubt Solver", icon: Brain },
  { title: "Notes Generator", icon: FilePenLine },
  { title: "Progress Analytics", icon: ChartNoAxesCombined },
  { title: "Sample Papers", icon: BookOpen },
  { title: "Concept Explainer", icon: Sparkles }
];

export default function LandingPage() {
  const router = useRouter();
  return (
    <AnimatedPage>
      <section className="flex min-h-[72vh] flex-col items-center justify-center text-center">
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-4 bg-gradient-to-r from-electric via-cyan-300 to-amber-300 bg-clip-text text-5xl font-extrabold text-transparent md:text-7xl"
        >
          Your AI Study Companion
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="mb-8 text-lg text-white/80"
        >
          Tell us your exam. We handle the rest.
        </motion.p>
        <div className="flex flex-wrap justify-center gap-3">
          <NeonButton onClick={() => router.push("/signup")} className="text-lg px-8 py-3">
            Get Started Free
          </NeonButton>
          <NeonButton onClick={() => router.push("/login")} className="text-lg px-8 py-3">
            Log In
          </NeonButton>
        </div>
      </section>

      <section id="features" className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {features.map((item, i) => {
          const Icon = item.icon;
          return (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ delay: i * 0.1, duration: 0.45 }}
            >
              <GlassCard className="h-full">
                <Icon className="mb-3 h-8 w-8 text-cyan-300" />
                <h3 className="mb-2 text-xl font-bold">{item.title}</h3>
                <p className="text-sm text-white/75">
                  Futuristic study tooling that keeps you focused, consistent, and exam ready.
                </p>
              </GlassCard>
            </motion.div>
          );
        })}
      </section>
    </AnimatedPage>
  );
}
