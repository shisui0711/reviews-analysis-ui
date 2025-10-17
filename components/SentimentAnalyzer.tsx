'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Brain, Loader2, TrendingUp, TrendingDown, Minus, Clock, BarChart3, History, Settings } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import sentimentApi from '@/lib/api';
import { SentimentResult, AnalysisHistory } from '@/types/sentiment';
import AnalysisHistoryComponent from './AnalysisHistory';
import StatisticsComponent from './StatisticsComponent';
import ModelInfoComponent from './ModelInfoComponent';

const SentimentAnalyzer: React.FC = () => {
  const [text, setText] = useState('');
  const [batchTexts, setBatchTexts] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<SentimentResult | null>(null);
  const [batchResults, setBatchResults] = useState<SentimentResult[]>([]);
  const [allResults, setAllResults] = useState<SentimentResult[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isHealthy, setIsHealthy] = useState<boolean | null>(null);
  const [activeTab, setActiveTab] = useState('analyze');

  // Check API health on component mount
  useEffect(() => {
    checkHealth();
    loadResultsFromHistory();
  }, []);

  const loadResultsFromHistory = () => {
    const savedHistory = localStorage.getItem('sentiment-analysis-history');
    if (savedHistory) {
      try {
        const history: AnalysisHistory[] = JSON.parse(savedHistory);
        const allHistoryResults = history.flatMap(session => session.results);
        setAllResults(allHistoryResults);
      } catch (error) {
        console.error('Error loading history:', error);
      }
    }
  };

  const saveToHistory = (results: SentimentResult[], type: 'single' | 'batch') => {
    const newSession: AnalysisHistory = {
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      type,
      results
    };

    const savedHistory = localStorage.getItem('sentiment-analysis-history');
    let history: AnalysisHistory[] = [];
    
    if (savedHistory) {
      try {
        history = JSON.parse(savedHistory);
      } catch (error) {
        console.error('Error parsing history:', error);
      }
    }

    history.push(newSession);
    
    // Keep only last 50 sessions
    if (history.length > 50) {
      history = history.slice(-50);
    }

    localStorage.setItem('sentiment-analysis-history', JSON.stringify(history));
    
    // Update all results for statistics
    const allHistoryResults = history.flatMap(session => session.results);
    setAllResults(allHistoryResults);
  };

  const checkHealth = async () => {
    try {
      await sentimentApi.healthCheck();
      setIsHealthy(true);
    } catch (err) {
      setIsHealthy(false);
      console.error('API health check failed:', err);
    }
  };

  const analyzeSingle = async () => {
    if (!text.trim()) {
      setError('Please enter some text to analyze');
      return;
    }

    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const analysisResult = await sentimentApi.analyzeSingle(text);
      setResult(analysisResult);
      saveToHistory([analysisResult], 'single');
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to analyze sentiment');
    } finally {
      setIsLoading(false);
    }
  };

  const analyzeBatch = async () => {
    const texts = batchTexts
      .split('\n')
      .map(t => t.trim())
      .filter(t => t.length > 0);

    if (texts.length === 0) {
      setError('Please enter at least one text to analyze');
      return;
    }

    if (texts.length > 50) {
      setError('Maximum 50 texts allowed for batch analysis');
      return;
    }

    setIsLoading(true);
    setError(null);
    setBatchResults([]);

    try {
      const batchResult = await sentimentApi.analyzeBatch(texts);
      setBatchResults(batchResult.results);
      saveToHistory(batchResult.results, 'batch');
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to analyze batch sentiment');
    } finally {
      setIsLoading(false);
    }
  };

  const getSentimentIcon = (sentiment: string) => {
    switch (sentiment) {
      case 'positive':
        return <TrendingUp className="h-4 w-4" />;
      case 'negative':
        return <TrendingDown className="h-4 w-4" />;
      default:
        return <Minus className="h-4 w-4" />;
    }
  };

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case 'positive':
        return 'positive';
      case 'negative':
        return 'negative';
      default:
        return 'neutral';
    }
  };

  const getSentimentEmoji = (sentiment: string) => {
    switch (sentiment) {
      case 'positive':
        return '😊';
      case 'negative':
        return '😞';
      default:
        return '😐';
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center space-y-4"
      >
        <div className="flex items-center justify-center space-x-3">
          <Brain className="h-8 w-8 text-blue-600" />
          <h1 className="text-4xl font-bold gradient-text">Sentiment Analysis</h1>
        </div>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          Analyze emotions and sentiments in text using advanced AI models. 
          Get instant insights with confidence scores and detailed breakdowns.
        </p>
        
        {/* Health Status */}
        <div className="flex items-center justify-center space-x-2">
          <div className={`w-3 h-3 rounded-full ${isHealthy ? 'bg-green-500' : 'bg-red-500'}`} />
          <span className="text-sm text-gray-600">
            API Status: {isHealthy === null ? 'Checking...' : isHealthy ? 'Online' : 'Offline'}
          </span>
        </div>
      </motion.div>

      {/* Error Display */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-red-50 border border-red-200 rounded-lg p-4"
          >
            <p className="text-red-700 text-center">{error}</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Analysis Interface */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="analyze">Analyze</TabsTrigger>
          <TabsTrigger value="batch">Batch</TabsTrigger>
          <TabsTrigger value="statistics">Statistics</TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
          <TabsTrigger value="model">Model Info</TabsTrigger>
        </TabsList>
        
        {/* Single Text Analysis */}
        <TabsContent value="analyze" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Brain className="h-5 w-5" />
                <span>Single Text Analysis</span>
              </CardTitle>
              <CardDescription>
                Enter any text to analyze its emotional sentiment and tone
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                placeholder="Enter your text here... (e.g., 'I love this product! It exceeded my expectations.')"
                value={text}
                onChange={(e) => setText(e.target.value)}
                className="min-h-[100px] resize-none"
                maxLength={1000}
              />
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-500">
                  {text.length}/1000 characters
                </span>
                <Button
                  onClick={analyzeSingle}
                  disabled={isLoading || !text.trim()}
                  className="min-w-[120px]"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    'Analyze'
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Single Analysis Result */}
          <AnimatePresence>
            {result && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <BarChart3 className="h-5 w-5" />
                      <span>Analysis Result</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Main Result */}
                    <div className="text-center space-y-4">
                      <div className="text-6xl">{getSentimentEmoji(result.sentiment)}</div>
                      <div className="space-y-2">
                        <Badge
                          variant={getSentimentColor(result.sentiment) as any}
                          className="text-lg px-4 py-2"
                        >
                          {getSentimentIcon(result.sentiment)}
                          <span className="ml-2 capitalize">{result.sentiment}</span>
                        </Badge>
                        <p className="text-2xl font-bold">
                          {(result.confidence * 100).toFixed(1)}% Confidence
                        </p>
                      </div>
                    </div>

                    {/* Probability Breakdown */}
                    <div className="space-y-3">
                      <h4 className="font-semibold">Probability Breakdown</h4>
                      {Object.entries(result.probabilities).map(([sentiment, probability]) => (
                        <div key={sentiment} className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span className="capitalize flex items-center space-x-2">
                              {getSentimentIcon(sentiment)}
                              <span>{sentiment}</span>
                            </span>
                            <span>{(probability * 100).toFixed(1)}%</span>
                          </div>
                          <Progress value={probability * 100} className="h-2" />
                        </div>
                      ))}
                    </div>

                    {/* Processing Time */}
                    <div className="flex items-center justify-center space-x-2 text-sm text-gray-500">
                      <Clock className="h-4 w-4" />
                      <span>Processed in {result.processing_time_ms.toFixed(2)}ms</span>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>
        </TabsContent>

        {/* Batch Analysis */}
        <TabsContent value="batch" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <BarChart3 className="h-5 w-5" />
                <span>Batch Text Analysis</span>
              </CardTitle>
              <CardDescription>
                Enter multiple texts (one per line) to analyze them all at once
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                placeholder={`Enter multiple texts, one per line:\nI love this product!\nThis is terrible quality.\nIt's okay, nothing special.`}
                value={batchTexts}
                onChange={(e) => setBatchTexts(e.target.value)}
                className="min-h-[150px] resize-none"
              />
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-500">
                  {batchTexts.split('\n').filter(t => t.trim().length > 0).length} texts (max 50)
                </span>
                <Button
                  onClick={analyzeBatch}
                  disabled={isLoading || !batchTexts.trim()}
                  className="min-w-[120px]"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    'Analyze Batch'
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Batch Results */}
          <AnimatePresence>
            {batchResults.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-4"
              >
                <Card>
                  <CardHeader>
                    <CardTitle>Batch Analysis Results</CardTitle>
                    <CardDescription>
                      {batchResults.length} texts analyzed
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4 max-h-[500px] overflow-y-auto">
                      {batchResults.map((result, index) => (
                        <motion.div
                          key={index}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.1 }}
                          className="p-4 border rounded-lg space-y-3"
                        >
                          <div className="flex items-start justify-between">
                            <p className="text-sm flex-1 pr-4">
                              &quot;{result.text}&quot;
                            </p>
                            <Badge variant={getSentimentColor(result.sentiment) as any}>
                              {getSentimentIcon(result.sentiment)}
                              <span className="ml-1 capitalize">{result.sentiment}</span>
                            </Badge>
                          </div>
                          <div className="text-xs text-gray-500">
                            Confidence: {(result.confidence * 100).toFixed(1)}%
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>
        </TabsContent>

        {/* Statistics Tab */}
        <TabsContent value="statistics" className="space-y-6">
          <StatisticsComponent 
            results={allResults} 
            title="Overall Analysis Statistics" 
          />
        </TabsContent>

        {/* History Tab */}
        <TabsContent value="history" className="space-y-6">
          <AnalysisHistoryComponent 
            onSelectResult={(result) => {
              setResult(result);
              setActiveTab('analyze');
            }}
          />
        </TabsContent>

        {/* Model Info Tab */}
        <TabsContent value="model" className="space-y-6">
          <ModelInfoComponent />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SentimentAnalyzer;