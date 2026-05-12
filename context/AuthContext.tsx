"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { 
  onAuthStateChanged, 
  signOut as firebaseSignOut,
  browserLocalPersistence,
  setPersistence,
  User as FirebaseUser
} from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useRouter } from "next/navigation";
import { storage } from "@/lib/storage";
import { loadUserData } from "@/lib/storage";

export interface AuthUser {
  uid: string;
  email: string | null;
  displayName: string | null;
}

interface AuthContextType {
  user: AuthUser | null;
  userId: string | null;
  loading: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // Set Firebase auth persistence to browser-local
    setPersistence(auth, browserLocalPersistence)
      .then(() => {
        // Listen for auth state changes
        const unsubscribe = onAuthStateChanged(auth, async (firebaseUser: FirebaseUser | null) => {
          setLoading(true);
          
          if (firebaseUser) {
            // User is authenticated
            const authUser: AuthUser = {
              uid: firebaseUser.uid,
              email: firebaseUser.email,
              displayName: firebaseUser.displayName
            };
            
            setUser(authUser);
            setUserId(firebaseUser.uid);
            
            // Load user's data from Firestore into localStorage and wait for completion
            try {
              await loadUserData(firebaseUser.uid);
            } catch (error: unknown) {
              console.error('Error loading user data:', error);
            }
          } else {
            // User is not authenticated
            setUser(null);
            setUserId(null);
            
            // Clear all localStorage data
            storage.clearAll();
          }
          
          setLoading(false);
        });

        return unsubscribe;
      })
      .catch((error) => {
        console.error('Error setting auth persistence:', error);
        setLoading(false);
      });
  }, [router]);

  const signOut = async () => {
    try {
      // Clear localStorage first
      storage.clearAll();
      
      // Sign out from Firebase
      await firebaseSignOut(auth);
      
      // Auth state change will handle the rest
    } catch (error) {
      console.error('Error signing out:', error);
      // Force clear and redirect even if Firebase sign out fails
      storage.clearAll();
      setUser(null);
      setUserId(null);
      router.push('/login');
    }
  };

  const value: AuthContextType = {
    user,
    userId,
    loading,
    signOut
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

// Auth protection hook for pages
export function useRequireAuth() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  return { user, loading };
}
