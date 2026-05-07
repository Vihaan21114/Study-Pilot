import { 
  doc, 
  setDoc, 
  getDoc, 
  collection, 
  query, 
  where, 
  getDocs,
  updateDoc,
  arrayUnion,
  arrayRemove,
  Timestamp 
} from "firebase/firestore";
import { db } from "./firebase";

// User profile structure
export interface UserProfile {
  name: string;
  grade: string;
  board: string;
  country: string;
  examDate?: string;
  hoursPerDay: string;
  startTime: string;
}

// Subject structure
export interface Subject {
  id: string;
  name: string;
  confidence: number;
  emoji: string;
  examDate?: string;
  syllabus?: string;
}

// Todo structure
export interface Todo {
  id: string;
  text: string;
  done: boolean;
  date: string;
  tag: string;
}

// Schedule structure
export interface ScheduleItem {
  id: string;
  time: string;
  subject: string;
  topic: string;
  duration: string;
  done: boolean;
}

// Note structure
export interface Note {
  id: string;
  title: string;
  content: string;
  savedAt: string;
}

// Syllabus resource structure
export interface SyllabusItem {
  id: string;
  topic: string;
  resources: {
    articles: Array<{
      title: string;
      url: string;
      description: string;
      favicon?: string;
    }>;
    videos: Array<{
      title: string;
      videoId: string;
      thumbnail: string;
      channel: string;
    }>;
  };
  notes?: string;
  samplePaper?: string;
}

// Save user data
export const saveUserData = async (userId: string, data: {
  profile: UserProfile;
  subjects: Subject[];
  todos: Todo[];
  schedule: ScheduleItem[];
  notes: Note[];
  syllabus: SyllabusItem[];
}) => {
  try {
    const userRef = doc(db, "users", userId);
    const dataWithTimestamp = {
      ...data,
      lastUpdated: Timestamp.now()
    };
    await setDoc(userRef, dataWithTimestamp);
    return { success: true };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || "Failed to save user data"
    };
  }
};

// Get all user data
export const getUserData = async (userId: string) => {
  try {
    const userRef = doc(db, "users", userId);
    const userDoc = await getDoc(userRef);
    
    if (userDoc.exists()) {
      return {
        success: true,
        data: userDoc.data()
      };
    } else {
      return {
        success: false,
        error: "User data not found"
      };
    }
  } catch (error: any) {
    return {
      success: false,
      error: error.message || "Failed to get user data"
    };
  }
};

// Save profile
export const saveProfile = async (userId: string, profile: UserProfile) => {
  try {
    const userRef = doc(db, "users", userId);
    await updateDoc(userRef, {
      profile: profile,
      lastUpdated: Timestamp.now()
    });
    return { success: true };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || "Failed to save profile"
    };
  }
};

// Save subjects
export const saveSubjects = async (userId: string, subjects: Subject[]) => {
  try {
    const userRef = doc(db, "users", userId);
    await updateDoc(userRef, {
      subjects: subjects,
      lastUpdated: Timestamp.now()
    });
    return { success: true };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || "Failed to save subjects"
    };
  }
};

// Save todos
export const saveTodos = async (userId: string, todos: Todo[]) => {
  try {
    const userRef = doc(db, "users", userId);
    await updateDoc(userRef, {
      todos: todos,
      lastUpdated: Timestamp.now()
    });
    return { success: true };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || "Failed to save todos"
    };
  }
};

// Add single todo
export const addTodo = async (userId: string, todo: Todo) => {
  try {
    const userRef = doc(db, "users", userId);
    await updateDoc(userRef, {
      todos: arrayUnion(todo),
      lastUpdated: Timestamp.now()
    });
    return { success: true };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || "Failed to add todo"
    };
  }
};

// Update todo
export const updateTodo = async (userId: string, todoId: string, updates: Partial<Todo>) => {
  try {
    const userRef = doc(db, "users", userId);
    const userDoc = await getDoc(userRef);
    
    if (userDoc.exists()) {
      const userData = userDoc.data();
      const todos = userData.todos || [];
      const updatedTodos = todos.map((todo: Todo) => 
        todo.id === todoId ? { ...todo, ...updates } : todo
      );
      
      await updateDoc(userRef, {
        todos: updatedTodos,
        lastUpdated: Timestamp.now()
      });
      
      return { success: true };
    }
    
    return { success: false, error: "User data not found" };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || "Failed to update todo"
    };
  }
};

// Delete todo
export const deleteTodo = async (userId: string, todoId: string) => {
  try {
    const userRef = doc(db, "users", userId);
    const userDoc = await getDoc(userRef);
    
    if (userDoc.exists()) {
      const userData = userDoc.data();
      const todos = userData.todos || [];
      const todoToDelete = todos.find((todo: Todo) => todo.id === todoId);
      
      if (todoToDelete) {
        await updateDoc(userRef, {
          todos: arrayRemove(todoToDelete),
          lastUpdated: Timestamp.now()
        });
        
        return { success: true };
      }
    }
    
    return { success: false, error: "Todo not found" };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || "Failed to delete todo"
    };
  }
};

// Save schedule
export const saveSchedule = async (userId: string, schedule: ScheduleItem[]) => {
  try {
    const userRef = doc(db, "users", userId);
    await updateDoc(userRef, {
      schedule: schedule,
      lastUpdated: Timestamp.now()
    });
    return { success: true };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || "Failed to save schedule"
    };
  }
};

// Save notes
export const saveNotes = async (userId: string, notes: Note[]) => {
  try {
    const userRef = doc(db, "users", userId);
    await updateDoc(userRef, {
      notes: notes,
      lastUpdated: Timestamp.now()
    });
    return { success: true };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || "Failed to save notes"
    };
  }
};

// Add single note
export const addNote = async (userId: string, note: Note) => {
  try {
    const userRef = doc(db, "users", userId);
    await updateDoc(userRef, {
      notes: arrayUnion(note),
      lastUpdated: Timestamp.now()
    });
    return { success: true };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || "Failed to add note"
    };
  }
};

// Save syllabus resources
export const saveSyllabus = async (userId: string, syllabus: SyllabusItem[]) => {
  try {
    const userRef = doc(db, "users", userId);
    await updateDoc(userRef, {
      syllabus: syllabus,
      lastUpdated: Timestamp.now()
    });
    return { success: true };
  } catch (error: any) {
    return {
      success: false,
      error: error.message || "Failed to save syllabus"
    };
  }
};
