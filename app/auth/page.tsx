"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatedPage, GlassCard, NeonButton } from "@/components/ui";
import { storage } from "@/lib/storage";

export default function AuthPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"signup" | "login">("signup");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const user = storage.getCurrentUser();
    if (user) {
      router.replace(storage.getProfile() ? "/home" : "/onboarding");
    }
  }, [router]);

  const submit = () => {
    setError("");

    if (!email.trim() || !password.trim() || (mode === "signup" && !name.trim())) {
      setError("Fill in all required fields.");
      return;
    }

    const result =
      mode === "signup"
        ? storage.signup({ name, email, password })
        : storage.login(email, password);

    if (!result.ok) {
      setError(result.error ?? "An unexpected error occurred");
      return;
    }

    router.push(mode === "signup" ? "/onboarding" : storage.getProfile() ? "/home" : "/onboarding");
  };

  return (
    <AnimatedPage>
      <GlassCard className="mx-auto max-w-md space-y-5">
        <div className="space-y-2 text-center">
          <h1 className="text-3xl font-bold">{mode === "signup" ? "Create your account" : "Welcome back"}</h1>
          <p className="text-sm text-white/70">
            {mode === "signup"
              ? "Sign up with your name, email, and password to save your study plan."
              : "Log in with the same email and password you used while signing up."}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <NeonButton className={mode === "signup" ? "" : "opacity-70"} onClick={() => setMode("signup")}>
            Sign Up
          </NeonButton>
          <NeonButton className={mode === "login" ? "" : "opacity-70"} onClick={() => setMode("login")}>
            Log In
          </NeonButton>
        </div>

        <div className="space-y-3">
          {mode === "signup" ? (
            <input className="glass w-full rounded-xl p-3" placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)} />
          ) : null}
          <input className="glass w-full rounded-xl p-3" type="email" placeholder="Email address" value={email} onChange={(e) => setEmail(e.target.value)} />
          <input className="glass w-full rounded-xl p-3" type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>

        {error ? <p className="text-sm text-rose-300">{error}</p> : null}

        <NeonButton className="w-full" onClick={submit}>
          {mode === "signup" ? "Create Account" : "Log In"}
        </NeonButton>
      </GlassCard>
    </AnimatedPage>
  );
}
