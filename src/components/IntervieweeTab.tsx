import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { FileUpload } from './FileUpload';
import { CandidateForm } from './CandidateForm';
import { ChatInterface } from './ChatInterface';
import { parseResume } from '../utils/resumeParser';
import { generateQuestions } from '../utils/aiService';
import { Candidate } from '../types';

export function IntervieweeTab() {
  const { state, addCandidate, setCurrentCandidate } = useApp();
  const [step, setStep] = useState<'upload' | 'form' | 'interview'>('upload');
  const [uploadError, setUploadError] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [resumeData, setResumeData] = useState<any>(null);

  const currentCandidate = state.currentCandidateId 
    ? state.candidates.find(c => c.id === state.currentCandidateId)
    : null;

  const handleFileSelect = async (file: File) => {
    setIsLoading(true);
    setUploadError('');
    
    try {
      const extractedData = await parseResume(file);
      setResumeData({ extractedData, file });
      setStep('form');
    } catch (error) {
      setUploadError('Failed to process resume. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleFormSubmit = (formData: { name: string; email: string; phone: string }) => {
    const candidateId = Date.now().toString();
    const questions = generateQuestions();
    
    const newCandidate: Candidate = {
      id: candidateId,
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      resumeFile: resumeData?.file,
      status: 'in-progress',
      currentQuestion: 0,
      questions,
      answers: [],
      score: 0,
      summary: '',
      startedAt: new Date(),
    };

    addCandidate(newCandidate);
    setCurrentCandidate(candidateId);
    setStep('interview');
  };

  if (currentCandidate && currentCandidate.status !== 'pending') {
    return <ChatInterface candidateId={currentCandidate.id} />;
  }

  return (
    <div className="min-h-full bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        {step === 'upload' && (
          <div>
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                AI-Powered Technical Interview
              </h1>
              <p className="text-gray-600">
                Upload your resume to begin the assessment process
              </p>
            </div>
            <FileUpload
              onFileSelect={handleFileSelect}
              error={uploadError}
              isLoading={isLoading}
            />
          </div>
        )}
        
        {step === 'form' && resumeData && (
          <CandidateForm
            initialData={resumeData.extractedData}
            onSubmit={handleFormSubmit}
          />
        )}
      </div>
    </div>
  );
}