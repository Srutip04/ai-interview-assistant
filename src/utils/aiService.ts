import { InterviewQuestion, Answer } from '../types';

const questionBank = {
  easy: [
    {
      question: "What is the difference between let, const, and var in JavaScript?",
      category: "JavaScript Basics",
    },
    {
      question: "Explain what JSX is and how it differs from HTML.",
      category: "React Basics",
    },
    {
      question: "What is the purpose of the useState hook in React?",
      category: "React Hooks",
    },
    {
      question: "How do you handle asynchronous operations in JavaScript?",
      category: "JavaScript",
    },
  ],
  medium: [
    {
      question: "Explain the concept of closures in JavaScript with an example.",
      category: "JavaScript Advanced",
    },
    {
      question: "What is the useEffect hook and when would you use it?",
      category: "React Hooks",
    },
    {
      question: "How would you optimize the performance of a React application?",
      category: "React Performance",
    },
    {
      question: "Explain the difference between SQL and NoSQL databases.",
      category: "Database",
    },
  ],
  hard: [
    {
      question: "Design a scalable real-time chat application architecture. What technologies would you use?",
      category: "System Design",
    },
    {
      question: "Implement a custom React hook for debouncing user input. Explain your approach.",
      category: "React Advanced",
    },
    {
      question: "How would you handle authentication and authorization in a full-stack application?",
      category: "Security",
    },
    {
      question: "Explain event-driven architecture and its benefits in Node.js applications.",
      category: "Node.js Architecture",
    },
  ],
};

export function generateQuestions(): InterviewQuestion[] {
  const questions: InterviewQuestion[] = [];
  const difficulties: Array<'easy' | 'medium' | 'hard'> = ['easy', 'easy', 'medium', 'medium', 'hard', 'hard'];
  const timeLimits = { easy: 20, medium: 60, hard: 120 };

  difficulties.forEach((difficulty, index) => {
    const questionPool = questionBank[difficulty];
    const randomQuestion = questionPool[Math.floor(Math.random() * questionPool.length)];
    
    questions.push({
      id: `q${index + 1}`,
      question: randomQuestion.question,
      difficulty,
      timeLimit: timeLimits[difficulty],
      category: randomQuestion.category,
    });
  });

  return questions;
}

export function scoreAnswer(question: InterviewQuestion, answer: string, timeSpent: number): { score: number; feedback: string } {
  // Mock AI scoring logic
  const answerLength = answer.trim().length;
  const timeBonus = Math.max(0, (question.timeLimit - timeSpent) / question.timeLimit);
  
  let baseScore = 0;
  let feedback = '';

  if (answerLength < 50) {
    baseScore = 3;
    feedback = 'Answer is too brief. Consider providing more detailed explanations with examples.';
  } else if (answerLength < 150) {
    baseScore = 6;
    feedback = 'Good answer with adequate detail. Could benefit from more specific examples or edge cases.';
  } else if (answerLength < 300) {
    baseScore = 8;
    feedback = 'Well-structured answer with good detail and examples. Shows solid understanding.';
  } else {
    baseScore = 9;
    feedback = 'Comprehensive answer with excellent detail and examples. Demonstrates deep understanding.';
  }

  // Adjust score based on difficulty
  const difficultyMultipliers = { easy: 1, medium: 1.2, hard: 1.5 };
  const finalScore = Math.min(10, Math.round((baseScore + timeBonus) * difficultyMultipliers[question.difficulty]));

  return { score: finalScore, feedback };
}

export function generateSummary(answers: Answer[]): string {
  const avgScore = answers.reduce((sum, a) => sum + a.score, 0) / answers.length;
  const totalTime = answers.reduce((sum, a) => sum + a.timeSpent, 0);

  let performance = '';
  if (avgScore >= 8) {
    performance = 'Excellent';
  } else if (avgScore >= 6) {
    performance = 'Good';
  } else if (avgScore >= 4) {
    performance = 'Average';
  } else {
    performance = 'Needs Improvement';
  }

  return `${performance} performance with an average score of ${avgScore.toFixed(1)}/10. Completed interview in ${Math.round(totalTime / 60)} minutes. Demonstrated solid technical knowledge with room for improvement in providing more detailed explanations and examples.`;
}