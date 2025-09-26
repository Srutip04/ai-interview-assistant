import React from 'react';
import { ArrowLeft, User, Mail, Phone, Trophy, Clock, Calendar, CheckCircle, XCircle } from 'lucide-react';
import { Candidate } from '../types';

interface CandidateDetailProps {
  candidate: Candidate;
  onBack: () => void;
}

export function CandidateDetail({ candidate, onBack }: CandidateDetailProps) {
  const getScoreColor = (score: number) => {
    if (score >= 8) return 'text-green-600 bg-green-100';
    if (score >= 6) return 'text-blue-600 bg-blue-100';
    if (score >= 4) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy':
        return 'bg-green-100 text-green-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'hard':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-lg">
      {/* Header */}
      <div className="p-6 border-b">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-4 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </button>
        
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
              <User className="w-8 h-8 text-blue-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{candidate.name}</h1>
              <div className="flex items-center gap-4 mt-2 text-gray-600">
                <div className="flex items-center gap-1">
                  <Mail className="w-4 h-4" />
                  <span>{candidate.email}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Phone className="w-4 h-4" />
                  <span>{candidate.phone}</span>
                </div>
              </div>
            </div>
          </div>
          
          {candidate.status === 'completed' && (
            <div className={`px-4 py-2 rounded-lg font-bold text-lg ${getScoreColor(candidate.score)}`}>
              <Trophy className="w-5 h-5 inline mr-1" />
              {candidate.score}/10
            </div>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="p-6 border-b bg-gray-50">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {candidate.startedAt && (
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-gray-500" />
              <div>
                <p className="text-sm text-gray-600">Started</p>
                <p className="font-medium">{new Date(candidate.startedAt).toLocaleString()}</p>
              </div>
            </div>
          )}
          
          {candidate.completedAt && (
            <div className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-500" />
              <div>
                <p className="text-sm text-gray-600">Completed</p>
                <p className="font-medium">{new Date(candidate.completedAt).toLocaleString()}</p>
              </div>
            </div>
          )}
          
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-blue-500" />
            <div>
              <p className="text-sm text-gray-600">Progress</p>
              <p className="font-medium">{candidate.answers.length}/{candidate.questions.length} Questions</p>
            </div>
          </div>
        </div>
      </div>

      {/* Summary */}
      {candidate.summary && (
        <div className="p-6 border-b">
          <h2 className="text-lg font-semibold text-gray-900 mb-3">AI Summary</h2>
          <p className="text-gray-700 leading-relaxed">{candidate.summary}</p>
        </div>
      )}

      {/* Questions and Answers */}
      <div className="p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Interview Questions & Answers</h2>
        <div className="space-y-6">
          {candidate.questions.map((question, index) => {
            const answer = candidate.answers.find(a => a.questionId === question.id);
            const isAnswered = !!answer;
            
            return (
              <div key={question.id} className="border rounded-lg p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="bg-blue-600 text-white px-2 py-1 rounded text-sm font-medium">
                      Q{index + 1}
                    </span>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getDifficultyColor(question.difficulty)}`}>
                      {question.difficulty.toUpperCase()}
                    </span>
                    <span className="text-sm text-gray-600">{question.category}</span>
                  </div>
                  
                  {isAnswered ? (
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span className={`font-bold ${getScoreColor(answer.score).split(' ')[0]}`}>
                        {answer.score}/10
                      </span>
                    </div>
                  ) : (
                    <XCircle className="w-4 h-4 text-gray-400" />
                  )}
                </div>
                
                <div className="mb-3">
                  <h3 className="font-medium text-gray-900 mb-2">Question:</h3>
                  <p className="text-gray-700">{question.question}</p>
                  <p className="text-sm text-gray-500 mt-1">Time limit: {question.timeLimit} seconds</p>
                </div>
                
                {isAnswered && answer ? (
                  <div className="space-y-3">
                    <div>
                      <h4 className="font-medium text-gray-900 mb-1">Answer:</h4>
                      <p className="text-gray-700 bg-gray-50 p-3 rounded">{answer.answer}</p>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-600">Time spent: </span>
                        <span className="font-medium">{answer.timeSpent}s</span>
                      </div>
                      <div>
                        <span className="text-gray-600">Submitted: </span>
                        <span className="font-medium">
                          {new Date(answer.submittedAt).toLocaleTimeString()}
                        </span>
                      </div>
                    </div>
                    
                    <div>
                      <h4 className="font-medium text-gray-900 mb-1">AI Feedback:</h4>
                      <p className="text-gray-700 bg-blue-50 p-3 rounded">{answer.feedback}</p>
                    </div>
                  </div>
                ) : (
                  <p className="text-gray-500 italic">Not answered yet</p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}