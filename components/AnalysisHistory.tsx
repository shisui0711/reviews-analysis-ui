'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { History, Download, Trash2, Clock, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AnalysisHistory, SentimentResult } from '@/types/sentiment';

interface AnalysisHistoryProps {
  onSelectResult?: (result: SentimentResult) => void;
}

const AnalysisHistoryComponent: React.FC<AnalysisHistoryProps> = ({ onSelectResult }) => {
  const [history, setHistory] = useState<AnalysisHistory[]>([]);

  // Load history from localStorage
  useEffect(() => {
    const savedHistory = localStorage.getItem('sentiment-analysis-history');
    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory));
      } catch (error) {
        console.error('Error loading history:', error);
      }
    }
  }, []);

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem('sentiment-analysis-history');
  };

  const exportHistory = () => {
    const dataStr = JSON.stringify(history, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `sentiment-analysis-history-${new Date().toISOString().split('T')[0]}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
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

  const formatDate = (timestamp: string) => {
    return new Date(timestamp).toLocaleString();
  };

  if (history.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <History className="h-5 w-5" />
            <span>Analysis History</span>
          </CardTitle>
          <CardDescription>
            Your analysis history will appear here
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-gray-500">
            <History className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No analysis history yet</p>
            <p className="text-sm">Start analyzing some text to see your history here</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <div>
            <CardTitle className="flex items-center space-x-2">
              <History className="h-5 w-5" />
              <span>Analysis History</span>
            </CardTitle>
            <CardDescription>
              {history.length} analysis session{history.length !== 1 ? 's' : ''}
            </CardDescription>
          </div>
          <div className="flex space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={exportHistory}
              className="flex items-center space-x-1"
            >
              <Download className="h-4 w-4" />
              <span>Export</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={clearHistory}
              className="flex items-center space-x-1 text-red-600 hover:text-red-700"
            >
              <Trash2 className="h-4 w-4" />
              <span>Clear</span>
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4 max-h-[400px] overflow-y-auto">
          <AnimatePresence>
            {history.slice().reverse().map((session, index) => (
              <motion.div
                key={session.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ delay: index * 0.05 }}
                className="border rounded-lg p-4 space-y-3 hover:bg-gray-50 transition-colors"
              >
                <div className="flex justify-between items-start">
                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <Clock className="h-4 w-4" />
                    <span>{formatDate(session.timestamp)}</span>
                    <Badge variant="outline">
                      {session.type} analysis
                    </Badge>
                  </div>
                </div>
                
                <div className="space-y-2">
                  {session.results.slice(0, 3).map((result, resultIndex) => (
                    <div
                      key={resultIndex}
                      className="flex items-center justify-between p-2 bg-white rounded border cursor-pointer hover:shadow-sm transition-shadow"
                      onClick={() => onSelectResult?.(result)}
                    >
                      <div className="flex-1 pr-4">
                        <p className="text-sm truncate">
                          &quot;{result.text}&quot;
                        </p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge variant={getSentimentColor(result.sentiment) as any} className="text-xs">
                          {getSentimentIcon(result.sentiment)}
                          <span className="ml-1 capitalize">{result.sentiment}</span>
                        </Badge>
                        <span className="text-xs text-gray-500">
                          {(result.confidence * 100).toFixed(0)}%
                        </span>
                      </div>
                    </div>
                  ))}
                  
                  {session.results.length > 3 && (
                    <div className="text-xs text-gray-500 text-center">
                      +{session.results.length - 3} more results
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </CardContent>
    </Card>
  );
};

export default AnalysisHistoryComponent;