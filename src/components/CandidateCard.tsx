import React from 'react';
import { User, Mail, Phone, Clock, Trophy, Calendar } from 'lucide-react';
import { Candidate } from '../types';

interface CandidateCardProps {
  candidate: Candidate;
  onClick: () => void;
}

export function CandidateCard({ candidate, onClick }: CandidateCardProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'in-progress':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 8) return 'text-green-600';
    if (score >= 6) return 'text-blue-600';
    if (score >= 4) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div
      onClick={onClick}
      className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-all cursor-pointer border border-gray-200 hover:border-blue-300"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
            <User className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">{candidate.name}</h3>
            <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(candidate.status)}`}>
              {candidate.status.charAt(0).toUpperCase() + candidate.status.slice(1)}
            </span>
          </div>
        </div>
        
        {candidate.status === 'completed' && (
          <div className="flex items-center gap-1">
            <Trophy className={`w-4 h-4 ${getScoreColor(candidate.score)}`} />
            <span className={`font-bold ${getScoreColor(candidate.score)}`}>
              {candidate.score}/10
            </span>
          </div>
        )}
      </div>

      <div className="space-y-2 text-sm text-gray-600">
        <div className="flex items-center gap-2">
          <Mail className="w-4 h-4" />
          <span>{candidate.email}</span>
        </div>
        <div className="flex items-center gap-2">
          <Phone className="w-4 h-4" />
          <span>{candidate.phone}</span>
        </div>
        {candidate.startedAt && (
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            <span>Started: {new Date(candidate.startedAt).toLocaleDateString()}</span>
          </div>
        )}
        {candidate.status === 'in-progress' && (
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4" />
            <span>Progress: {candidate.answers.length}/{candidate.questions.length} questions</span>
          </div>
        )}
      </div>

      {candidate.status === 'completed' && candidate.summary && (
        <div className="mt-4 pt-4 border-t">
          <p className="text-sm text-gray-700 line-clamp-3">{candidate.summary}</p>
        </div>
      )}
    </div>
  );
}