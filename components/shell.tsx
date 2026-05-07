"use client";

import { ReactNode, useEffect } from "react";
import { BottomNav, ParticleField } from "@/components/ui";
import { usePathname, useRouter } from "next/navigation";
import { storage } from "@/lib/storage";
import { AuthProvider, useAuth } from "@/context/AuthContext";

function AuthShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    // Skip auth check for auth pages
    if (pathname === "/" || pathname === "/login" || pathname === "/signup") {
      return;
    }

    // Redirect to login if not authenticated
    if (!loading && !user) {
      router.replace("/login");
      return;
    }

    // Check if onboarding is needed
    if (!loading && user && pathname !== "/onboarding") {
      const profile = storage.getProfile();
      if (!profile) {
        router.replace("/onboarding");
      }
    }
  }, [pathname, router, user, loading]);

  // Show loading spinner while checking auth
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-electric/30 border-t-cyan-300 animate-spin rounded-full" />
      </div>
    );
  }

  // Don't render shell content on auth pages
  if (pathname === "/" || pathname === "/login" || pathname === "/signup") {
    return <>{children}</>;
  }

  return (
    <>
      <ParticleField />
      {children}
      <BottomNav />
    </>
  );
}

export default function Shell({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <AuthShell>{children}</AuthShell>
    </AuthProvider>
  );
}
