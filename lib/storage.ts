import { AuthUser, OnboardingData, StudySlot, Subject, TodoItem } from "@/lib/types";
import { getCurrentUser } from "@/lib/auth";
import { saveUserData, saveProfile, saveSubjects, saveTodos, saveSchedule, saveNotes, saveSyllabus } from "@/lib/db";
import { cache, getDebouncedWriter } from "@/lib/cache";
import { doc, getDoc } from "firebase/firestore";
import { db } from "./firebase";

const keys = {
  users: "studypilot_users",
  session: "studypilot_session",
  profile: "studypilot_profile",
  profiles: "studypilot_profiles",
  todos: "studypilot-todos",
  schedule: "studypilot_schedule",
  notes: "studypilot_notes",
  revision: "studypilot_revision",
  subjects: "studypilot_subjects",
  syllabus: "studypilot_syllabus"
};

const browser = typeof window !== "undefined";

function getCurrentEmail() {
  if (!browser) return null;
  return localStorage.getItem(keys.session);
}

function getProfilesMap() {
  if (!browser) return {} as Record<string, OnboardingData>;
  const raw = localStorage.getItem(keys.profiles);
  return raw ? (JSON.parse(raw) as Record<string, OnboardingData>) : {};
}

function setProfilesMap(data: Record<string, OnboardingData>) {
  if (!browser) return;
  localStorage.setItem(keys.profiles, JSON.stringify(data));
}

function normalizeProfile(parsed: (OnboardingData & { examDate?: string; subjects?: Subject[] }) | null) {
  if (!parsed) return null;
  const normalizedSubjects =
    parsed.subjects?.map((s) => ({
      ...s,
      examDate: s.examDate ?? parsed.examDate ?? "",
      syllabus: s.syllabus ?? ""
    })) ?? [];

  return {
    name: parsed.name ?? "",
    grade: parsed.grade ?? "",
    country: parsed.country ?? "",
    field: parsed.field ?? "",
    hoursPerDay: parsed.hoursPerDay ?? 2,
    preferredStartTime: parsed.preferredStartTime ?? "17:00",
    subjects: normalizedSubjects
  };
}

export const storage = {
  getUsers: (): AuthUser[] => {
    if (!browser) return [];
    const raw = localStorage.getItem(keys.users);
    return raw ? JSON.parse(raw) : [];
  },
  saveUser: (user: AuthUser) => {
    if (!browser) return;
    const users = storage.getUsers();
    localStorage.setItem(keys.users, JSON.stringify([...users, user]));
  },
  findUserByEmail: (email: string) => {
    const normalizedEmail = email.trim().toLowerCase();
    return storage.getUsers().find((user) => user.email.toLowerCase() === normalizedEmail) ?? null;
  },
  login: (email: string, password: string) => {
    if (!browser) return { ok: false, error: "Browser storage unavailable." };
    const user = storage.findUserByEmail(email);

    if (!user || user.password !== password) {
      return { ok: false, error: "Invalid email or password." };
    }

    localStorage.setItem(keys.session, user.email);
    return { ok: true, user };
  },
  signup: (payload: { name: string; email: string; password: string }) => {
    if (!browser) return { ok: false, error: "Browser storage unavailable." };
    const email = payload.email.trim().toLowerCase();

    if (storage.findUserByEmail(email)) {
      return { ok: false, error: "An account with this email already exists." };
    }

    const user: AuthUser = {
      id: crypto.randomUUID(),
      name: payload.name.trim(),
      email,
      password: payload.password,
      createdAt: new Date().toISOString()
    };

    storage.saveUser(user);
    localStorage.setItem(keys.session, user.email);
    return { ok: true, user };
  },
  logout: () => {
    if (!browser) return;
    localStorage.removeItem(keys.session);
  },
  getCurrentUser: (): AuthUser | null => {
    if (!browser) return null;
    const email = getCurrentEmail();
    return email ? storage.findUserByEmail(email) : null;
  },
  getProfile: (): OnboardingData | null => {
    if (!browser) return null;
    const email = getCurrentEmail();
    const profiles = getProfilesMap();

    if (email && profiles[email]) {
      return normalizeProfile(profiles[email]);
    }

    const raw = localStorage.getItem(keys.profile);
    return normalizeProfile(raw ? (JSON.parse(raw) as OnboardingData & { examDate?: string; subjects?: Subject[] }) : null);
  },
  setProfile: (data: OnboardingData) => {
    if (!browser) return;
    const email = getCurrentEmail();
    if (email) {
      const profiles = getProfilesMap();
      profiles[email] = data;
      setProfilesMap(profiles);
    }
    localStorage.setItem(keys.profile, JSON.stringify(data));
  },
  getTodos: (): TodoItem[] => {
    if (!browser) return [];
    const raw = localStorage.getItem(keys.todos);
    if (raw) {
      return JSON.parse(raw);
    }
    const legacy = localStorage.getItem('studypilot_todos');
    if (legacy) {
      const parsed = JSON.parse(legacy);
      localStorage.setItem(keys.todos, JSON.stringify(parsed));
      return parsed;
    }
    return [];
  },
  setTodos: (data: TodoItem[]) => {
    if (!browser) return;
    localStorage.setItem(keys.todos, JSON.stringify(data));
  },
  getSchedule: (): StudySlot[] => {
    if (!browser) return [];
    const raw = localStorage.getItem(keys.schedule);
    return raw ? JSON.parse(raw) : [];
  },
  setSchedule: (data: StudySlot[]) => {
    if (!browser) return;
    localStorage.setItem(keys.schedule, JSON.stringify(data));
  },
  getNotes: (): string[] => {
    if (!browser) return [];
    const raw = localStorage.getItem(keys.notes);
    return raw ? JSON.parse(raw) : [];
  },
  setNotes: (data: string[]) => {
    if (!browser) return;
    localStorage.setItem(keys.notes, JSON.stringify(data));
  },
  getRevision: (): Record<string, string> => {
    if (!browser) return {};
    const raw = localStorage.getItem(keys.revision);
    return raw ? JSON.parse(raw) : {};
  },
  setRevision: (data: Record<string, string>) => {
    if (!browser) return;
    localStorage.setItem(keys.revision, JSON.stringify(data));
  },
  // New methods for Firebase sync
  getSubjects: (): Subject[] => {
    if (!browser) return [];
    const raw = localStorage.getItem(keys.subjects);
    return raw ? JSON.parse(raw) : [];
  },
  saveSubjects: (data: Subject[]) => {
    if (!browser) return;
    localStorage.setItem(keys.subjects, JSON.stringify(data));
    // Sync to Firebase - convert to Firebase Subject type
    const currentUser = getCurrentUser();
    if (currentUser) {
      const firebaseSubjects = data.map(subject => ({
        id: subject.id,
        name: subject.name,
        confidence: subject.confidence === "Weak" ? 1 : subject.confidence === "Okay" ? 2 : 3,
        emoji: "📚", // Default emoji
        examDate: subject.examDate,
        syllabus: subject.syllabus
      }));
      saveSubjects(currentUser.uid, firebaseSubjects).catch(console.error);
    }
  },
  getSyllabus: (): any[] => {
    if (!browser) return [];
    const raw = localStorage.getItem(keys.syllabus);
    return raw ? JSON.parse(raw) : [];
  },
  saveSyllabus: (data: any[]) => {
    if (!browser) return;
    localStorage.setItem(keys.syllabus, JSON.stringify(data));
    // Sync to Firebase
    const currentUser = getCurrentUser();
    if (currentUser) {
      saveSyllabus(currentUser.uid, data).catch(console.error);
    }
  },
  saveProfile: (data: OnboardingData) => {
    if (!browser) return;
    const email = getCurrentEmail();
    if (email) {
      const profiles = getProfilesMap();
      profiles[email] = data;
      setProfilesMap(profiles);
    }
    localStorage.setItem(keys.profile, JSON.stringify(data));
    // Sync to Firebase - convert to Firebase UserProfile type
    const currentUser = getCurrentUser();
    if (currentUser) {
      const firebaseProfile = {
        name: data.name,
        grade: data.grade,
        board: data.field, // Map field to board
        country: data.country,
        hoursPerDay: data.hoursPerDay.toString(),
        startTime: data.preferredStartTime
      };
      saveProfile(currentUser.uid, firebaseProfile).catch(console.error);
    }
  },
  saveTodos: (data: TodoItem[]) => {
    if (!browser) return;
    localStorage.setItem(keys.todos, JSON.stringify(data));
    // Sync to Firebase - convert to Firebase Todo type
    const currentUser = getCurrentUser();
    if (currentUser) {
      const firebaseTodos = data.map(todo => ({
        id: todo.id,
        text: todo.text,
        done: todo.done,
        date: new Date().toISOString(), // Use current date
        tag: todo.priority
      }));
      saveTodos(currentUser.uid, firebaseTodos).catch(console.error);
    }
  },
  saveSchedule: (data: StudySlot[]) => {
    if (!browser) return;
    localStorage.setItem(keys.schedule, JSON.stringify(data));
    // Sync to Firebase - convert to Firebase ScheduleItem type
    const currentUser = getCurrentUser();
    if (currentUser) {
      const firebaseSchedule = data.map(slot => ({
        id: slot.id,
        time: slot.time,
        subject: slot.subject,
        topic: "Study Session", // Default topic
        duration: "1 hour", // Default duration
        done: slot.done
      }));
      saveSchedule(currentUser.uid, firebaseSchedule).catch(console.error);
    }
  },
  saveNotes: (data: string[]) => {
    if (!browser) return;
    localStorage.setItem(keys.notes, JSON.stringify(data));
    // Sync to Firebase
    const currentUser = getCurrentUser();
    if (currentUser) {
      saveNotes(currentUser.uid, data.map((note, index) => ({
        id: index.toString(),
        title: `Note ${index + 1}`,
        content: note,
        savedAt: new Date().toISOString()
      }))).catch(console.error);
    }
  },
  clearAll: () => {
    if (!browser) return;
    Object.values(keys).forEach(key => localStorage.removeItem(key));
  }
};

export async function loadUserData(userId: string): Promise<void> {
  if (!browser) return;

  try {
    // Import here to avoid circular dependencies
    const { getUserData } = await import("@/lib/db");
    const { getDoc, doc } = await import("firebase/firestore");
    const { db } = await import("@/lib/firebase");
    const firebaseModule = await import("@/lib/firebase");
    const auth = firebaseModule.auth;

    // Set session with Firebase user email to sync with storage functions
    if (auth.currentUser?.email) {
      localStorage.setItem(keys.session, auth.currentUser.email);
    }

    const userDataResult = await getUserData(userId);
    let loadedFromFirestore = false;

    if (userDataResult.success && userDataResult.data) {
      const data = userDataResult.data as any;

      if (data.profile) {
        const normalizedProfile: OnboardingData = {
          name: data.profile.name || "",
          grade: data.profile.grade || "",
          country: data.profile.country || "",
          field: data.profile.field || data.profile.board || "",
          hoursPerDay: Number(data.profile.hoursPerDay ?? 2),
          preferredStartTime: data.profile.startTime || data.profile.preferredStartTime || "17:00",
          subjects: Array.isArray(data.profile.subjects) ? data.profile.subjects : []
        };

        if (data.profile.email) {
          localStorage.setItem(keys.session, data.profile.email);
        }

        storage.setProfile(normalizedProfile);
        localStorage.setItem('studypilot-profile', JSON.stringify(normalizedProfile));
        loadedFromFirestore = true;
      }

      if (data.subjects) {
        const subjectsList = Array.isArray(data.subjects) ? data.subjects : [];
        localStorage.setItem(keys.subjects, JSON.stringify(subjectsList));
        localStorage.setItem('studypilot_subjects', JSON.stringify(subjectsList));
        localStorage.setItem('studypilot-subjects', JSON.stringify(subjectsList));
        loadedFromFirestore = true;
      }

      if (data.todos) storage.saveTodos(data.todos);
      if (data.schedule) storage.saveSchedule(data.schedule);
      if (data.notes) storage.saveNotes(data.notes);
      if (data.syllabus) storage.saveSyllabus(data.syllabus);
    }

    if (!loadedFromFirestore) {
      try {
        const profileDocPaths = [
          doc(db, 'users', userId, 'data', 'profile'),
          doc(db, 'users', userId, 'profile')
        ];
        const subjectsDocPaths = [
          doc(db, 'users', userId, 'data', 'subjects'),
          doc(db, 'users', userId, 'subjects')
        ];

        let profileSnap = null;
        let subjectsSnap = null;

        for (const profilePath of profileDocPaths) {
          const snap = await getDoc(profilePath);
          if (snap.exists()) {
            profileSnap = snap;
            break;
          }
        }

        for (const subjectsPath of subjectsDocPaths) {
          const snap = await getDoc(subjectsPath);
          if (snap.exists()) {
            subjectsSnap = snap;
            break;
          }
        }

        if (profileSnap?.exists()) {
          const profile = profileSnap.data() as any;
          const normalizedProfile: OnboardingData = {
            name: profile.name || "",
            grade: profile.grade || "",
            country: profile.country || "",
            field: profile.field || profile.board || "",
            hoursPerDay: Number(profile.hoursPerDay ?? 2),
            preferredStartTime: profile.startTime || profile.preferredStartTime || "17:00",
            subjects: []
          };

          storage.setProfile(normalizedProfile);
          localStorage.setItem('studypilot-profile', JSON.stringify(normalizedProfile));
          loadedFromFirestore = true;
        }

        if (subjectsSnap?.exists()) {
          const subjectsData = subjectsSnap.data() as any;
          const subjectsList = Array.isArray(subjectsData.list) ? subjectsData.list : [];
          localStorage.setItem(keys.subjects, JSON.stringify(subjectsList));
          localStorage.setItem('studypilot_subjects', JSON.stringify(subjectsList));
          localStorage.setItem('studypilot-subjects', JSON.stringify(subjectsList));
          loadedFromFirestore = true;
        }

        // Initialize empty arrays for other data if not exists
        storage.saveTodos([]);
        storage.saveSchedule([]);
        storage.saveNotes([]);
        storage.saveSyllabus([]);
      } catch (error) {
        console.error('Error loading onboarding data:', error);
      }
    }
  } catch (error) {
    console.error('Error loading user data:', error);
    throw error;
  }
}
