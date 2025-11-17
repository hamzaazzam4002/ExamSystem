export enum UserRole {
  Teacher = 'teacher',
  Student = 'student',
}

export interface User {
  id: string; // This will now be MongoDB's _id
  name: string;
  password?: string; // Will not be sent from backend after login
  role: UserRole;
  email?: string; // Teacher only
  studentIdentifier?: string; // Student only, for login
  classroomId?: string; // Student only
}


export interface AcademicYear {
  id: string;
  name: string; // e.g., "2024-2025"
}

export interface Classroom {
  id: string;
  name: string; // e.g., "الصف الأول الثانوي"
  academicYearId: string;
}

export enum QuestionType {
  MultipleChoice = 'multiple_choice',
  TrueFalse = 'true_false',
}

export interface AnswerOption {
  id: string;
  text: string;
  isCorrect: boolean;
  explanation: string; // Rationale if correct, correction if incorrect
}

export interface Question {
  id:string;
  text: string;
  imageUrl?: string;
  type: QuestionType;
  options: AnswerOption[];
  subject?: string;
}

export interface Exam {
  id: string;
  title: string;
  startTime: string; // ISO Date String
  endTime: string; // ISO Date String
  durationMinutes: number;
  questionIds: string[];
  assignedClassroomId: string;
  shuffleQuestions: boolean;
  shuffleAnswers: boolean;
  antiCheating: {
    tabSwitchDetection: boolean;
    copyPastePrevention: boolean;
    fullScreenMode: boolean;
  };
}

export interface StudentAnswer {
  questionId: string;
  selectedOptionId: string;
}

export interface ExamAttempt {
  id: string;
  examId: string;
  studentId: string;
  startTime: number; // timestamp
  endTime?: number; // timestamp
  answers: StudentAnswer[];
  score: number;
  warnings: number;
}

export interface AppState {
  users: User[]; // Will be empty now, currentUser holds the logged in user.
  academicYears: AcademicYear[];
  classrooms: Classroom[];
  questions: Question[];
  exams: Exam[];
  attempts: ExamAttempt[];
}

export enum Page {
    Login,
    TeacherDashboard,
    StudentDashboard,
    ExamTaker,
}