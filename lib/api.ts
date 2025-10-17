import axios from 'axios';
import { SentimentResult, BatchSentimentResult, ModelInfo } from '@/types/sentiment';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
});

export const sentimentApi = {
  // Health check
  healthCheck: async () => {
    const response = await api.get('/health');
    return response.data;
  },

  // Single text analysis
  analyzeSingle: async (text: string, language?: string): Promise<SentimentResult> => {
    const response = await api.post('/analyze', {
      text,
      language,
    });
    return response.data;
  },

  // Batch text analysis
  analyzeBatch: async (texts: string[], language?: string): Promise<BatchSentimentResult> => {
    const response = await api.post('/analyze/batch', {
      texts,
      language,
    });
    return response.data;
  },

  // Get model information
  getModelInfo: async (): Promise<ModelInfo> => {
    const response = await api.get('/model/info');
    return response.data;
  },

  // Reload model
  reloadModel: async (modelPath?: string) => {
    const response = await api.post('/model/reload', {
      model_path: modelPath,
    });
    return response.data;
  },
};

export default sentimentApi;