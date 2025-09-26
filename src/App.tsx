import React from 'react';
import { Users, MessageCircle } from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import { IntervieweeTab } from './components/IntervieweeTab';
import { InterviewerTab } from './components/InterviewerTab';
import { WelcomeBackModal } from './components/WelcomeBackModal';

function AppContent() {
  const { state, setActiveTab } = useApp();

  return (
    <div className="min-h-screen bg-gray-100">
      <WelcomeBackModal />
      
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-bold text-gray-900">
                AI Interview Assistant
              </h1>
            </div>
            
            {/* Tab Navigation */}
            <nav className="flex space-x-1">
              <button
                onClick={() => setActiveTab('interviewee')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 ${
                  state.activeTab === 'interviewee'
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                }`}
              >
                <MessageCircle className="w-4 h-4" />
                Interviewee
              </button>
              <button
                onClick={() => setActiveTab('interviewer')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 ${
                  state.activeTab === 'interviewer'
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                }`}
              >
                <Users className="w-4 h-4" />
                Interviewer
                {state.candidates.length > 0 && (
                  <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full min-w-[20px] h-5 flex items-center justify-center">
                    {state.candidates.length}
                  </span>
                )}
              </button>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {state.activeTab === 'interviewee' ? (
          <IntervieweeTab />
        ) : (
          <InterviewerTab />
        )}
      </main>
    </div>
  );
}

function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;