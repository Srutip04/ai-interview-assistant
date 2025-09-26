export interface Candidate {
  id: string;
  name: string;
  email: string;
  phone: string;
  resumeFile?: File;
  resumeText?: string;
  status: 'pending' | 'in-progress' | 'completed';
  currentQuestion: number;
  questions: InterviewQuestion[];
  answers: Answer[];
  score: number;
  summary: string;
  startedAt?: Date;
  completedAt?: Date;
  timeRemaining?: number;
  isPaused?: boolean;
}

export interface InterviewQuestion {
  id: string;
  question: string;
  difficulty: 'easy' | 'medium' | 'hard';
  timeLimit: number;
  category: string;
}

export interface Answer {
  questionId: string;
  answer: string;
  timeSpent: number;
  score: number;
  feedback: string;
  submittedAt: Date;
}

export interface AppState {
  candidates: Candidate[];
  currentCandidateId: string | null;
  activeTab: 'interviewee' | 'interviewer';
  showWelcomeBack: boolean;
}