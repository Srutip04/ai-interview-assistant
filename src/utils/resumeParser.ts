export interface ExtractedData {
  name: string;
  email: string;
  phone: string;
}

export function parseResume(file: File): Promise<ExtractedData> {
  return new Promise((resolve) => {
    
    
    const mockExtraction: ExtractedData = {
      name: '', 
      email: Math.random() > 0.5 ? 'candidate@example.com' : '',
      phone: Math.random() > 0.5 ? '+1 (555) 123-4567' : '',
    };

    // Simulate async parsing
    setTimeout(() => {
      resolve(mockExtraction);
    }, 1000);
  });
}

export function validateFile(file: File): string | null {
  const maxSize = 10 * 1024 * 1024; // 10MB
  const allowedTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
  
  if (!allowedTypes.includes(file.type)) {
    return 'Please upload a PDF or DOCX file only.';
  }
  
  if (file.size > maxSize) {
    return 'File size must be less than 10MB.';
  }
  
  return null;
}