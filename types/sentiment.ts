export interface SentimentResult {
  text: string;
  sentiment: 'positive' | 'negative' | 'neutral';
  confidence: number;
  probabilities: {
    positive: number;
    negative: number;
    neutral: number;
  };
  processing_time_ms: number;
}

export interface BatchSentimentResult {
  results: SentimentResult[];
  total_processing_time_ms: number;
  average_processing_time_ms: number;
}

export interface ModelInfo {
  model_name: string;
  model_type: string;
  supported_languages: string[];
  num_classes: number;
  class_names: string[];
  model_size_mb: number;
  last_updated: string;
}

export interface AnalysisHistory {
  id: string;
  timestamp: string;
  type: 'single' | 'batch';
  results: SentimentResult[];
}