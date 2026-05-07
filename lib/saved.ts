import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  deleteDoc, 
  query, 
  orderBy, 
  where 
} from "firebase/firestore";
import { db } from "./firebase";

// Types for saved content
export interface SavedNote {
  id: string;
  title: string;
  content: string;
  subject: string;
  savedAt: number;
}

export interface SavedPaper {
  id: string;
  subject: string;
  topic: string;
  difficulty: string;
  questions: string[];
  answers: string[];
  savedAt: number;
}

export interface SavedResource {
  id: string;
  topic: string;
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
  notes?: string;
  samplePaper?: string;
  savedAt: number;
}

// Save functions
export const saveNote = async (userId: string, title: string, content: string, subject: string): Promise<boolean> => {
  try {
    if (!userId) return false;

    const noteId = doc(collection(db, `users/${userId}/savedNotes`)).id;
    const noteRef = doc(db, `users/${userId}/savedNotes`, noteId);
    
    await setDoc(noteRef, {
      title,
      content,
      subject,
      savedAt: Date.now()
    });

    // Also save to localStorage as backup
    const savedNotes = JSON.parse(localStorage.getItem('studypilot_saved_notes') || '[]');
    savedNotes.push({
      id: noteId,
      title,
      content,
      subject,
      savedAt: Date.now()
    });
    localStorage.setItem('studypilot_saved_notes', JSON.stringify(savedNotes));

    return true;
  } catch (error) {
    console.error('Error saving note:', error);
    return false;
  }
};

export const savePaper = async (
  userId: string,
  subject: string,
  topic: string,
  difficulty: string,
  questions: string[],
  answers: string[]
): Promise<boolean> => {
  try {
    if (!userId) return false;

    const paperId = doc(collection(db, `users/${userId}/savedPapers`)).id;
    const paperRef = doc(db, `users/${userId}/savedPapers`, paperId);
    
    await setDoc(paperRef, {
      subject,
      topic,
      difficulty,
      questions,
      answers,
      savedAt: Date.now()
    });

    // Also save to localStorage as backup
    const savedPapers = JSON.parse(localStorage.getItem('studypilot_saved_papers') || '[]');
    savedPapers.push({
      id: paperId,
      subject,
      topic,
      difficulty,
      questions,
      answers,
      savedAt: Date.now()
    });
    localStorage.setItem('studypilot_saved_papers', JSON.stringify(savedPapers));

    return true;
  } catch (error) {
    console.error('Error saving paper:', error);
    return false;
  }
};

export const saveResource = async (
  userId: string,
  topic: string,
  articles: Array<{
    title: string;
    url: string;
    description: string;
    favicon?: string;
  }>,
  videos: Array<{
    title: string;
    videoId: string;
    thumbnail: string;
    channel: string;
  }>,
  notes?: string,
  samplePaper?: string
): Promise<boolean> => {
  try {
    if (!userId) return false;

    const resourceId = doc(collection(db, `users/${userId}/savedResources`)).id;
    const resourceRef = doc(db, `users/${userId}/savedResources`, resourceId);
    
    await setDoc(resourceRef, {
      topic,
      articles,
      videos,
      notes,
      samplePaper,
      savedAt: Date.now()
    });

    // Also save to localStorage as backup
    const savedResources = JSON.parse(localStorage.getItem('studypilot_saved_resources') || '[]');
    savedResources.push({
      id: resourceId,
      topic,
      articles,
      videos,
      notes,
      samplePaper,
      savedAt: Date.now()
    });
    localStorage.setItem('studypilot_saved_resources', JSON.stringify(savedResources));

    return true;
  } catch (error) {
    console.error('Error saving resource:', error);
    return false;
  }
};

// Get functions
export const getSavedNotes = async (userId: string): Promise<SavedNote[]> => {
  try {
    if (!userId) return [];

    const notesQuery = query(
      collection(db, `users/${userId}/savedNotes`),
      orderBy('savedAt', 'desc')
    );
    
    const querySnapshot = await getDocs(notesQuery);
    const notes: SavedNote[] = [];
    
    querySnapshot.forEach((doc) => {
      notes.push({ id: doc.id, ...doc.data() } as SavedNote);
    });

    return notes;
  } catch (error) {
    console.error('Error getting saved notes:', error);
    // Fallback to localStorage
    return JSON.parse(localStorage.getItem('studypilot_saved_notes') || '[]');
  }
};

export const getSavedPapers = async (userId: string): Promise<SavedPaper[]> => {
  try {
    if (!userId) return [];

    const papersQuery = query(
      collection(db, `users/${userId}/savedPapers`),
      orderBy('savedAt', 'desc')
    );
    
    const querySnapshot = await getDocs(papersQuery);
    const papers: SavedPaper[] = [];
    
    querySnapshot.forEach((doc) => {
      papers.push({ id: doc.id, ...doc.data() } as SavedPaper);
    });

    return papers;
  } catch (error) {
    console.error('Error getting saved papers:', error);
    // Fallback to localStorage
    return JSON.parse(localStorage.getItem('studypilot_saved_papers') || '[]');
  }
};

export const getSavedResources = async (userId: string): Promise<SavedResource[]> => {
  try {
    if (!userId) return [];

    const resourcesQuery = query(
      collection(db, `users/${userId}/savedResources`),
      orderBy('savedAt', 'desc')
    );
    
    const querySnapshot = await getDocs(resourcesQuery);
    const resources: SavedResource[] = [];
    
    querySnapshot.forEach((doc) => {
      resources.push({ id: doc.id, ...doc.data() } as SavedResource);
    });

    return resources;
  } catch (error) {
    console.error('Error getting saved resources:', error);
    // Fallback to localStorage
    return JSON.parse(localStorage.getItem('studypilot_saved_resources') || '[]');
  }
};

// Delete functions
export const deleteNote = async (userId: string, noteId: string): Promise<boolean> => {
  try {
    if (!userId) return false;

    await deleteDoc(doc(db, `users/${userId}/savedNotes`, noteId));

    // Also remove from localStorage
    const savedNotes = JSON.parse(localStorage.getItem('studypilot_saved_notes') || '[]');
    const filteredNotes = savedNotes.filter((note: SavedNote) => note.id !== noteId);
    localStorage.setItem('studypilot_saved_notes', JSON.stringify(filteredNotes));

    return true;
  } catch (error) {
    console.error('Error deleting note:', error);
    return false;
  }
};

export const deletePaper = async (userId: string, paperId: string): Promise<boolean> => {
  try {
    if (!userId) return false;

    await deleteDoc(doc(db, `users/${userId}/savedPapers`, paperId));

    // Also remove from localStorage
    const savedPapers = JSON.parse(localStorage.getItem('studypilot_saved_papers') || '[]');
    const filteredPapers = savedPapers.filter((paper: SavedPaper) => paper.id !== paperId);
    localStorage.setItem('studypilot_saved_papers', JSON.stringify(filteredPapers));

    return true;
  } catch (error) {
    console.error('Error deleting paper:', error);
    return false;
  }
};

export const deleteResource = async (userId: string, resourceId: string): Promise<boolean> => {
  try {
    if (!userId) return false;

    await deleteDoc(doc(db, `users/${userId}/savedResources`, resourceId));

    // Also remove from localStorage
    const savedResources = JSON.parse(localStorage.getItem('studypilot_saved_resources') || '[]');
    const filteredResources = savedResources.filter((resource: SavedResource) => resource.id !== resourceId);
    localStorage.setItem('studypilot_saved_resources', JSON.stringify(filteredResources));

    return true;
  } catch (error) {
    console.error('Error deleting resource:', error);
    return false;
  }
};
