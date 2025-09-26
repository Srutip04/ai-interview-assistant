import React, { useState, useEffect, useRef } from 'react';
import { Send, Clock, User, Bot, Pause, Play } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { scoreAnswer, generateSummary } from '../utils/aiService';

interface Message {
  id: string;
  sender: 'user' | 'ai';
  content: string;
  timestamp: Date;
  isTyping?: boolean;
}

interface ChatInterfaceProps {
  candidateId: string;
}

export function ChatInterface({ candidateId }: ChatInterfaceProps) {
  const { state, updateCandidate } = useApp();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<NodeJS.Timeout>();

  const candidate = state.candidates.find(c => c.id === candidateId);

  useEffect(() => {
    if (candidate && candidate.questions.length > 0) {
      initializeChat();
    }
  }, [candidate]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (timeRemaining > 0 && !isPaused) {
      timerRef.current = setTimeout(() => {
        setTimeRemaining(prev => prev - 1);
      }, 1000);
    } else if (timeRemaining === 0 && candidate?.status === 'in-progress') {
      handleTimeUp();
    }

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [timeRemaining, isPaused, candidate?.status]);

  const initializeChat = () => {
    if (!candidate) return;

    const currentQuestion = candidate.questions[candidate.currentQuestion];
    if (!currentQuestion) return;

    const welcomeMessage: Message = {
      id: 'welcome',
      sender: 'ai',
      content: `Welcome to your technical interview! I'll be asking you ${candidate.questions.length} questions covering different difficulty levels. Let's begin with question ${candidate.currentQuestion + 1}:`,
      timestamp: new Date(),
    };

    const questionMessage: Message = {
      id: `q${candidate.currentQuestion}`,
      sender: 'ai',
      content: `**${currentQuestion.category} (${currentQuestion.difficulty.toUpperCase()})**\n\n${currentQuestion.question}\n\n*Time limit: ${currentQuestion.timeLimit} seconds*`,
      timestamp: new Date(),
    };

    setMessages([welcomeMessage, questionMessage]);
    setTimeRemaining(currentQuestion.timeLimit);
  };

  const handleTimeUp = () => {
    if (!candidate) return;
    
    const currentAnswer = input.trim() || 'No answer provided (time expired)';
    submitAnswer(currentAnswer, true);
  };

  const submitAnswer = async (answerText: string, isTimeUp = false) => {
    if (!candidate) return;

    const currentQuestion = candidate.questions[candidate.currentQuestion];
    if (!currentQuestion) return;

    const timeSpent = currentQuestion.timeLimit - timeRemaining;
    const { score, feedback } = scoreAnswer(currentQuestion, answerText, timeSpent);

    const answer = {
      questionId: currentQuestion.id,
      answer: answerText,
      timeSpent,
      score,
      feedback,
      submittedAt: new Date(),
    };

    // Add user's answer to chat
    const userMessage: Message = {
      id: `answer${candidate.currentQuestion}`,
      sender: 'user',
      content: answerText,
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, userMessage]);

    // Add AI feedback
    setIsTyping(true);
    setTimeout(() => {
      const feedbackMessage: Message = {
        id: `feedback${candidate.currentQuestion}`,
        sender: 'ai',
        content: `**Score: ${score}/10**\n\n${feedback}`,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, feedbackMessage]);
      setIsTyping(false);
      
      // Move to next question or complete interview
      setTimeout(() => {
        moveToNextQuestion(answer);
      }, 2000);
    }, 1500);

    setInput('');
    setTimeRemaining(0);
  };

  const moveToNextQuestion = (answer: any) => {
    if (!candidate) return;

    const updatedAnswers = [...candidate.answers, answer];
    const nextQuestionIndex = candidate.currentQuestion + 1;

    if (nextQuestionIndex < candidate.questions.length) {
      // Move to next question
      updateCandidate(candidateId, {
        answers: updatedAnswers,
        currentQuestion: nextQuestionIndex,
      });

      const nextQuestion = candidate.questions[nextQuestionIndex];
      const questionMessage: Message = {
        id: `q${nextQuestionIndex}`,
        sender: 'ai',
        content: `**Question ${nextQuestionIndex + 1}: ${nextQuestion.category} (${nextQuestion.difficulty.toUpperCase()})**\n\n${nextQuestion.question}\n\n*Time limit: ${nextQuestion.timeLimit} seconds*`,
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, questionMessage]);
      setTimeRemaining(nextQuestion.timeLimit);
    } else {
      // Complete interview
      const totalScore = Math.round(updatedAnswers.reduce((sum, a) => sum + a.score, 0) / updatedAnswers.length);
      const summary = generateSummary(updatedAnswers);

      updateCandidate(candidateId, {
        answers: updatedAnswers,
        status: 'completed',
        score: totalScore,
        summary,
        completedAt: new Date(),
      });

      const completionMessage: Message = {
        id: 'completion',
        sender: 'ai',
        content: `🎉 **Interview Complete!**\n\nThank you for completing the technical interview. Your final score is **${totalScore}/10**.\n\n**Summary:**\n${summary}\n\nYou can now close this tab. Your results are available in the interviewer dashboard.`,
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, completionMessage]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && candidate?.status === 'in-progress') {
      submitAnswer(input.trim());
    }
  };

  const togglePause = () => {
    setIsPaused(!isPaused);
    if (candidate) {
      updateCandidate(candidateId, { isPaused: !isPaused });
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!candidate) {
    return <div className="p-4 text-center">Candidate not found</div>;
  }

  const currentQuestion = candidate.questions[candidate.currentQuestion];
  const isComplete = candidate.status === 'completed';

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="bg-white border-b p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <User className="w-5 h-5 text-blue-600" />
          <span className="font-medium">{candidate.name}</span>
          <span className="text-sm text-gray-500">
            Question {candidate.currentQuestion + 1} of {candidate.questions.length}
          </span>
        </div>
        
        {candidate.status === 'in-progress' && currentQuestion && (
          <div className="flex items-center gap-3">
            <button
              onClick={togglePause}
              className="flex items-center gap-1 px-3 py-1 rounded-lg bg-gray-100 hover:bg-gray-200 transition-colors"
            >
              {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
              {isPaused ? 'Resume' : 'Pause'}
            </button>
            <div className={`flex items-center gap-2 px-3 py-1 rounded-lg ${
              timeRemaining <= 10 ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'
            }`}>
              <Clock className="w-4 h-4" />
              <span className="font-mono font-bold">{formatTime(timeRemaining)}</span>
            </div>
          </div>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`max-w-[80%] ${message.sender === 'user' ? 'order-2' : 'order-1'}`}>
              <div className={`flex items-center gap-2 mb-1 ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                {message.sender === 'ai' ? (
                  <Bot className="w-4 h-4 text-blue-600" />
                ) : (
                  <User className="w-4 h-4 text-gray-600" />
                )}
                <span className="text-xs text-gray-500">
                  {message.sender === 'ai' ? 'AI Interviewer' : 'You'}
                </span>
              </div>
              <div
                className={`p-3 rounded-lg ${
                  message.sender === 'user'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-800'
                }`}
              >
                <div className="whitespace-pre-wrap">{message.content}</div>
              </div>
            </div>
          </div>
        ))}
        
        {isTyping && (
          <div className="flex justify-start">
            <div className="max-w-[80%]">
              <div className="flex items-center gap-2 mb-1">
                <Bot className="w-4 h-4 text-blue-600" />
                <span className="text-xs text-gray-500">AI Interviewer</span>
              </div>
              <div className="bg-gray-100 p-3 rounded-lg">
                <div className="flex gap-1">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                </div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      {candidate.status === 'in-progress' && !isComplete && (
        <form onSubmit={handleSubmit} className="p-4 border-t bg-white">
          <div className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your answer here..."
              className="flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={isPaused}
            />
            <button
              type="submit"
              disabled={!input.trim() || isPaused}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </form>
      )}
    </div>
  );
}