"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ReactNode, useEffect, useMemo, useState, memo, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bot, Calendar, ChartNoAxesCombined, House, ListChecks, Search, Sparkles, Bookmark } from "lucide-react";

export const AnimatedPage = memo(({ children }: { children: ReactNode }) => {
  return (
    <motion.main
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.25, ease: "easeInOut" }}
      className="mx-auto min-h-screen w-full max-w-6xl px-4 pb-28 pt-6 md:px-8"
    >
      {children}
    </motion.main>
  );
});

export const ParticleField = memo(() => {
  const [mounted, setMounted] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  
  // Move useMemo to the top before any conditional logic
  const particles = useMemo(
    () =>
      Array.from({ length: 15 }, (_, i) => ({
        id: i,
        left: `${Math.random() * 100}%`,
        top: `${Math.random() * 100}%`,
        delay: Math.random() * 2
      })),
    []
  );
  
  useEffect(() => {
    setMounted(true);
    setIsMobile(window.innerWidth < 768);
  }, []);

  // Disable particles on mobile for performance
  if (!mounted || isMobile) {
    return (
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" />
    );
  }

  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {particles.map((p) => (
        <span
          key={p.id}
          className="absolute h-1.5 w-1.5 rounded-full bg-cyan-300 shadow-[0_0_15px_#06b6d4] animate-pulse opacity-30"
          style={{
            left: p.left,
            top: p.top,
            animationDelay: `${p.delay}s`,
            animationDuration: '3s'
          }}
        />
      ))}
    </div>
  );
});

export const GlassCard = memo(({ className = "", children }: { className?: string; children: ReactNode }) => {
  return (
    <motion.section
      whileHover={{ y: -2, scale: 1.005 }}
      transition={{ duration: 0.2, ease: "easeInOut" }}
      className={`glass gradient-border relative rounded-2xl p-5 ${className}`}
    >
      {children}
    </motion.section>
  );
});

export const NeonButton = memo(({
  children,
  onClick,
  type = "button",
  className = "",
  disabled = false
}: {
  children: ReactNode;
  onClick?: () => void;
  type?: "button" | "submit";
  className?: string;
  disabled?: boolean;
}) => {
  return (
    <motion.button
      type={type}
      whileHover={disabled ? {} : { scale: 1.02, boxShadow: "0 0 20px rgba(124,58,237,0.75)" }}
      whileTap={disabled ? {} : { scale: 0.98 }}
      transition={{ duration: 0.15 }}
      onClick={onClick}
      disabled={disabled}
      className={`relative overflow-hidden rounded-xl bg-gradient-to-r from-electric via-cyan-500 to-amber-400 px-4 py-2 font-semibold text-white ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}
    >
      <span className="absolute inset-0 shimmer opacity-25" />
      <span className="relative">{children}</span>
    </motion.button>
  );
});

export const Typewriter = memo(({ text, className = "" }: { text: string; className?: string }) => {
  const [shown, setShown] = useState("");
  
  useEffect(() => {
    const words = text.split(" ");
    let i = 0;
    setShown("");
    const id = setInterval(() => {
      setShown(words.slice(0, i + 1).join(" "));
      i += 1;
      if (i >= words.length) clearInterval(id);
    }, 50); // Reduced from 80ms to 50ms for faster typing
    return () => clearInterval(id);
  }, [text]);
  
  return <p className={className}>{shown}</p>;
});

export const ProgressBar = memo(({ value }: { value: number }) => {
  return (
    <div className="h-3 w-full rounded-full bg-white/10">
      <motion.div
        initial={{ width: 0 }}
        animate={{ width: `${Math.max(0, Math.min(100, value))}%` }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
        className="h-full rounded-full bg-gradient-to-r from-electric via-cyan-400 to-amber-400 shadow-[0_0_20px_#7c3aed]"
      />
    </div>
  );
});

export const LoadingRing = memo(() => {
  return (
    <div className="mx-auto h-10 w-10 rounded-full border-4 border-electric/30 border-t-cyan-300 animate-spin shadow-[0_0_20px_#06b6d4]" />
  );
});

const nav = [
  { href: "/home", label: "Home", icon: House },
  { href: "/schedule", label: "Schedule", icon: Calendar },
  { href: "/todo", label: "Todo", icon: ListChecks },
  { href: "/doubt", label: "AI", icon: Bot },
  { href: "/resources", label: "Resources", icon: Search },
  { href: "/saved", label: "Saved", icon: Bookmark },
  { href: "/progress", label: "Progress", icon: ChartNoAxesCombined },
  { href: "/explain", label: "Tools", icon: Sparkles }
];

export function BottomNav() {
  const path = usePathname();
  const normalizedPath = path.replace(/\/$/, "") || "/";
  if (normalizedPath === "/" || normalizedPath === "/login" || normalizedPath === "/onboarding" || normalizedPath === "/signup") return null;
  return (
    <nav className="fixed bottom-4 left-1/2 z-40 w-[95%] max-w-4xl -translate-x-1/2 rounded-2xl border border-white/20 bg-black/50 p-2 backdrop-blur-xl mb-[env(safe-area-inset-bottom)]">
      <ul className="grid grid-cols-7 gap-1">
        {nav.map((item) => {
          const active = normalizedPath.startsWith(item.href);
          const Icon = item.icon;
          return (
            <li key={item.href}>
              <Link href={item.href}>
                <motion.div
                  whileTap={{ scale: 0.98 }}
                  transition={{ duration: 0.1 }}
                  className={`relative flex flex-col items-center rounded-xl px-2 py-1 text-xs ${
                    active ? "text-cyan-200" : "text-white/70"
                  }`}
                >
                  <AnimatePresence>
                    {active && (
                      <motion.span
                        layoutId="active-tab"
                        className="absolute inset-0 rounded-xl bg-electric/30 shadow-[0_0_20px_#7c3aed]"
                        transition={{ duration: 0.2 }}
                      />
                    )}
                  </AnimatePresence>
                  <Icon className="relative mb-1 h-4 w-4" />
                  <span className="relative">{item.label}</span>
                </motion.div>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
