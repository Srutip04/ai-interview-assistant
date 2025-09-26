import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { AppState, Candidate } from '../types';
import { loadFromStorage, saveToStorage } from '../utils/storage';

interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<any>;
  updateCandidate: (candidateId: string, updates: Partial<Candidate>) => void;
  addCandidate: (candidate: Candidate) => void;
  setCurrentCandidate: (candidateId: string) => void;
  setActiveTab: (tab: 'interviewee' | 'interviewer') => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const initialState: AppState = {
  candidates: [],
  currentCandidateId: null,
  activeTab: 'interviewee',
  showWelcomeBack: false,
};

function appReducer(state: AppState, action: any): AppState {
  switch (action.type) {
    case 'LOAD_STATE':
      return { ...state, ...action.payload };
    case 'SET_ACTIVE_TAB':
      return { ...state, activeTab: action.payload };
    case 'ADD_CANDIDATE':
      return { ...state, candidates: [...state.candidates, action.payload] };
    case 'UPDATE_CANDIDATE':
      return {
        ...state,
        candidates: state.candidates.map(c =>
          c.id === action.payload.id ? { ...c, ...action.payload.updates } : c
        ),
      };
    case 'SET_CURRENT_CANDIDATE':
      return { ...state, currentCandidateId: action.payload };
    case 'SHOW_WELCOME_BACK':
      return { ...state, showWelcomeBack: action.payload };
    default:
      return state;
  }
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  useEffect(() => {
    const savedState = loadFromStorage();
    if (savedState) {
      const hasIncompleteCandidate = savedState.candidates.some(
        (c: Candidate) => c.status === 'in-progress'
      );
      dispatch({
        type: 'LOAD_STATE',
        payload: { ...savedState, showWelcomeBack: hasIncompleteCandidate },
      });
    }
  }, []);

  useEffect(() => {
    saveToStorage(state);
  }, [state]);

  const updateCandidate = (candidateId: string, updates: Partial<Candidate>) => {
    dispatch({
      type: 'UPDATE_CANDIDATE',
      payload: { id: candidateId, updates },
    });
  };

  const addCandidate = (candidate: Candidate) => {
    dispatch({ type: 'ADD_CANDIDATE', payload: candidate });
  };

  const setCurrentCandidate = (candidateId: string) => {
    dispatch({ type: 'SET_CURRENT_CANDIDATE', payload: candidateId });
  };

  const setActiveTab = (tab: 'interviewee' | 'interviewer') => {
    dispatch({ type: 'SET_ACTIVE_TAB', payload: tab });
  };

  return (
    <AppContext.Provider
      value={{
        state,
        dispatch,
        updateCandidate,
        addCandidate,
        setCurrentCandidate,
        setActiveTab,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}