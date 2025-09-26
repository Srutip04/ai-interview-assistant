import React, { useCallback } from 'react';
import { Upload, FileText, AlertCircle } from 'lucide-react';
import { validateFile } from '../utils/resumeParser';

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  error?: string;
  isLoading?: boolean;
}

export function FileUpload({ onFileSelect, error, isLoading }: FileUploadProps) {
  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      const validationError = validateFile(files[0]);
      if (!validationError) {
        onFileSelect(files[0]);
      }
    }
  }, [onFileSelect]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const validationError = validateFile(file);
      if (!validationError) {
        onFileSelect(file);
      }
    }
  };

  return (
    <div className="w-full">
      <div
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        className={`border-2 border-dashed rounded-lg p-8 text-center transition-all ${
          isLoading 
            ? 'border-blue-300 bg-blue-50' 
            : 'border-gray-300 hover:border-blue-400 hover:bg-gray-50'
        }`}
      >
        {isLoading ? (
          <div className="flex flex-col items-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-3"></div>
            <p className="text-blue-600 font-medium">Processing resume...</p>
          </div>
        ) : (
          <div className="flex flex-col items-center">
            <Upload className="w-12 h-12 text-gray-400 mb-3" />
            <p className="text-lg font-medium text-gray-700 mb-2">
              Upload your resume
            </p>
            <p className="text-sm text-gray-500 mb-4">
              Drag and drop your PDF or DOCX file here, or click to browse
            </p>
            <input
              type="file"
              accept=".pdf,.docx"
              onChange={handleFileChange}
              className="hidden"
              id="resume-upload"
              disabled={isLoading}
            />
            <label
              htmlFor="resume-upload"
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors cursor-pointer font-medium"
            >
              Choose File
            </label>
          </div>
        )}
      </div>
      
      {error && (
        <div className="mt-3 flex items-center gap-2 text-red-600">
          <AlertCircle className="w-4 h-4" />
          <span className="text-sm">{error}</span>
        </div>
      )}
      
      <div className="mt-4 flex items-start gap-2">
        <FileText className="w-4 h-4 text-blue-600 mt-0.5" />
        <div className="text-sm text-gray-600">
          <p className="font-medium mb-1">Accepted formats:</p>
          <ul className="list-disc list-inside space-y-1 text-xs">
            <li>PDF files (.pdf) - up to 10MB</li>
            <li>Word documents (.docx) - up to 10MB</li>
          </ul>
        </div>
      </div>
    </div>
  );
}