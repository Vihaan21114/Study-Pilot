export type Confidence = "Weak" | "Okay" | "Strong";

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  password: string;
  createdAt: string;
};

export type Subject = {
  id: string;
  name: string;
  confidence: Confidence;
  examDate: string;
  syllabus: string;
};

export type OnboardingData = {
  name: string;
  grade: string;
  country: string;
  field: string;
  hoursPerDay: number;
  preferredStartTime: string;
  subjects: Subject[];
};

export type TodoItem = {
  id: string;
  text: string;
  priority: "Low" | "Medium" | "High";
  done: boolean;
  auto?: boolean;
};

export type StudySlot = {
  id: string;
  time: string;
  subject: string;
  weak: boolean;
  done: boolean;
};
