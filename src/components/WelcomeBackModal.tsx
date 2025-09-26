import React from 'react';
import { X, Clock, User } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function WelcomeBackModal() {
  const { state, dispatch, setCurrentCandidate, setActiveTab } = useApp();
  
  const incompleteCandidate = state.candidates.find(c => c.status === 'in-progress');
  
  if (!state.showWelcomeBack || !incompleteCandidate) {
    return null;
  }

  const handleContinue = () => {
    setCurrentCandidate(incompleteCandidate.id);
    setActiveTab('interviewee');
    dispatch({ type: 'SHOW_WELCOME_BACK', payload: false });
  };

  const handleStartNew = () => {
    dispatch({ type: 'SHOW_WELCOME_BACK', payload: false });
  };

  const questionsCompleted = incompleteCandidate.answers.length;
  const totalQuestions = incompleteCandidate.questions.length;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-800">Welcome Back!</h2>
          <button
            onClick={handleStartNew}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-2">
            <User className="w-4 h-4 text-blue-600" />
            <span className="font-medium">{incompleteCandidate.name}</span>
          </div>
          <div className="flex items-center gap-2 mb-4">
            <Clock className="w-4 h-4 text-orange-600" />
            <span className="text-sm text-gray-600">
              Progress: {questionsCompleted}/{totalQuestions} questions completed
            </span>
          </div>
          
          <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${(questionsCompleted / totalQuestions) * 100}%` }}
            />
          </div>
          
          <p className="text-gray-600 text-sm">
            You have an incomplete interview session. Would you like to continue where you left off?
          </p>
        </div>
        
        <div className="flex gap-3">
          <button
            onClick={handleContinue}
            className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            Continue Interview
          </button>
          <button
            onClick={handleStartNew}
            className="flex-1 bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition-colors font-medium"
          >
            Start New
          </button>
        </div>
      </div>
    </div>
  );
}