export interface ClarifyingQuestion {
  id: string;
  question: string;
  context: string;
  options?: string[];
  answer: string;
}

export interface PromptStructure {
  id: string;
  name: string;
  description: string;
  sections: {
    title: string;
    description: string;
    purpose: string;
  }[];
}

export interface PromptSession {
  id: string;
  idea: string;
  category: string;
  status: 'idle' | 'analyzing' | 'questions_ready' | 'generating_prompt' | 'completed' | 'error';
  errorMessage?: string;
  questions: ClarifyingQuestion[];
  suggestedStructures: PromptStructure[];
  selectedStructureId: string;
  finalPrompt?: string;
  promptExplanation?: string;
}

export interface ProjectHistoryItem {
  id: string;
  idea: string;
  category: string;
  timestamp: string;
  finalPrompt?: string;
}
