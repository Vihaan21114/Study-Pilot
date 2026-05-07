"use client";

import { motion } from "framer-motion";

export function PageSkeleton() {
  return (
    <div className="min-h-screen px-4 pb-28 pt-6 md:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Header skeleton */}
        <div className="space-y-3">
          <div className="h-8 w-48 rounded-xl bg-white/10 animate-pulse" />
          <div className="h-4 w-96 rounded-lg bg-white/5 animate-pulse" />
        </div>

        {/* Main content skeleton */}
        <div className="grid gap-4 md:grid-cols-2">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="glass gradient-border rounded-2xl p-5 space-y-3">
              <div className="h-6 w-32 rounded-lg bg-white/10 animate-pulse" />
              <div className="space-y-2">
                <div className="h-4 w-full rounded-lg bg-white/5 animate-pulse" />
                <div className="h-4 w-3/4 rounded-lg bg-white/5 animate-pulse" />
                <div className="h-4 w-1/2 rounded-lg bg-white/5 animate-pulse" />
              </div>
            </div>
          ))}
        </div>

        {/* Card skeleton */}
        <div className="glass gradient-border rounded-2xl p-5 space-y-4">
          <div className="h-6 w-40 rounded-lg bg-white/10 animate-pulse" />
          <div className="grid gap-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-16 rounded-lg bg-white/5 animate-pulse" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function CardSkeleton() {
  return (
    <div className="glass gradient-border rounded-2xl p-5 space-y-3">
      <div className="h-6 w-32 rounded-lg bg-white/10 animate-pulse" />
      <div className="space-y-2">
        <div className="h-4 w-full rounded-lg bg-white/5 animate-pulse" />
        <div className="h-4 w-3/4 rounded-lg bg-white/5 animate-pulse" />
      </div>
      <div className="h-10 w-24 rounded-lg bg-white/10 animate-pulse" />
    </div>
  );
}

export function ButtonSkeleton() {
  return (
    <div className="h-10 w-32 rounded-xl bg-white/10 animate-pulse" />
  );
}

export function TextSkeleton({ className = "" }: { className?: string }) {
  return (
    <div className={`h-4 rounded-lg bg-white/5 animate-pulse ${className}`} />
  );
}
