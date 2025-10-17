'use client';

import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { TrendingUp, TrendingDown, Minus, BarChart3, Clock, Zap } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { SentimentResult } from '@/types/sentiment';

interface StatisticsProps {
  results: SentimentResult[];
  title?: string;
}

const SENTIMENT_COLORS = {
  positive: '#10B981',
  negative: '#EF4444',
  neutral: '#6B7280'
};

const StatisticsComponent: React.FC<StatisticsProps> = ({ results, title = "Analysis Statistics" }) => {
  const stats = useMemo(() => {
    if (results.length === 0) return null;

    // Calculate sentiment distribution
    const sentimentCounts = results.reduce(
      (acc, result) => {
        acc[result.sentiment] = (acc[result.sentiment] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>
    );

    // Calculate confidence statistics
    const confidences = results.map(r => r.confidence);
    const avgConfidence = confidences.reduce((a, b) => a + b, 0) / confidences.length;
    const maxConfidence = Math.max(...confidences);
    const minConfidence = Math.min(...confidences);

    // Calculate processing time statistics
    const processingTimes = results.map(r => r.processing_time_ms);
    const avgProcessingTime = processingTimes.reduce((a, b) => a + b, 0) / processingTimes.length;
    const totalProcessingTime = processingTimes.reduce((a, b) => a + b, 0);

    // Prepare chart data
    const sentimentData = Object.entries(sentimentCounts).map(([sentiment, count]) => ({
      sentiment: sentiment.charAt(0).toUpperCase() + sentiment.slice(1),
      count,
      percentage: ((count / results.length) * 100).toFixed(1)
    }));

    const pieData = Object.entries(sentimentCounts).map(([sentiment, count]) => ({
      name: sentiment.charAt(0).toUpperCase() + sentiment.slice(1),
      value: count,
      color: SENTIMENT_COLORS[sentiment as keyof typeof SENTIMENT_COLORS]
    }));

    return {
      totalAnalyses: results.length,
      sentimentCounts,
      sentimentData,
      pieData,
      avgConfidence,
      maxConfidence,
      minConfidence,
      avgProcessingTime,
      totalProcessingTime,
      mostConfidentResult: results.reduce((max, result) => 
        result.confidence > max.confidence ? result : max
      ),
      leastConfidentResult: results.reduce((min, result) => 
        result.confidence < min.confidence ? result : min
      )
    };
  }, [results]);

  if (!stats || results.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <BarChart3 className="h-5 w-5" />
            <span>{title}</span>
          </CardTitle>
          <CardDescription>
            Statistics will appear after analysis
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-gray-500">
            <BarChart3 className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No data to analyze yet</p>
            <p className="text-sm">Complete some sentiment analysis to see statistics</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const getSentimentIcon = (sentiment: string) => {
    switch (sentiment.toLowerCase()) {
      case 'positive':
        return <TrendingUp className="h-4 w-4" />;
      case 'negative':
        return <TrendingDown className="h-4 w-4" />;
      default:
        return <Minus className="h-4 w-4" />;
    }
  };

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment.toLowerCase()) {
      case 'positive':
        return 'positive';
      case 'negative':
        return 'negative';
      default:
        return 'neutral';
    }
  };

  return (
    <div className="space-y-6">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Analyses</p>
                  <p className="text-2xl font-bold">{stats.totalAnalyses}</p>
                </div>
                <BarChart3 className="h-8 w-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Avg Confidence</p>
                  <p className="text-2xl font-bold">{(stats.avgConfidence * 100).toFixed(1)}%</p>
                </div>
                <TrendingUp className="h-8 w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Avg Speed</p>
                  <p className="text-2xl font-bold">{stats.avgProcessingTime.toFixed(0)}ms</p>
                </div>
                <Zap className="h-8 w-8 text-yellow-600" />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Time</p>
                  <p className="text-2xl font-bold">{(stats.totalProcessingTime / 1000).toFixed(1)}s</p>
                </div>
                <Clock className="h-8 w-8 text-purple-600" />
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sentiment Distribution Bar Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>Sentiment Distribution</CardTitle>
              <CardDescription>
                Breakdown of sentiment analysis results
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={stats.sentimentData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="sentiment" />
                  <YAxis />
                  <Tooltip 
                    formatter={(value, name) => [`${value} (${stats.sentimentData.find(d => d.count === value)?.percentage}%)`, 'Count']}
                  />
                  <Bar 
                    dataKey="count" 
                    fill="#8884d8"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>

        {/* Sentiment Distribution Pie Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>Sentiment Breakdown</CardTitle>
              <CardDescription>
                Proportional view of sentiments
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={stats.pieData}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                    label={({ name, value, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  >
                    {stats.pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Insights */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
      >
        <Card>
          <CardHeader>
            <CardTitle>Key Insights</CardTitle>
            <CardDescription>
              Notable findings from your analysis
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <h4 className="font-semibold">Most Confident Result</h4>
                <div className="p-3 bg-green-50 rounded-lg border">
                  <div className="flex items-center justify-between mb-2">
                    <Badge variant={getSentimentColor(stats.mostConfidentResult.sentiment) as any}>
                      {getSentimentIcon(stats.mostConfidentResult.sentiment)}
                      <span className="ml-1 capitalize">{stats.mostConfidentResult.sentiment}</span>
                    </Badge>
                    <span className="text-sm font-semibold text-green-700">
                      {(stats.mostConfidentResult.confidence * 100).toFixed(1)}%
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 italic">
                    &quot;{stats.mostConfidentResult.text.substring(0, 100)}{stats.mostConfidentResult.text.length > 100 ? '...' : ''}&quot;
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="font-semibold">Least Confident Result</h4>
                <div className="p-3 bg-yellow-50 rounded-lg border">
                  <div className="flex items-center justify-between mb-2">
                    <Badge variant={getSentimentColor(stats.leastConfidentResult.sentiment) as any}>
                      {getSentimentIcon(stats.leastConfidentResult.sentiment)}
                      <span className="ml-1 capitalize">{stats.leastConfidentResult.sentiment}</span>
                    </Badge>
                    <span className="text-sm font-semibold text-yellow-700">
                      {(stats.leastConfidentResult.confidence * 100).toFixed(1)}%
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 italic">
                    &quot;{stats.leastConfidentResult.text.substring(0, 100)}{stats.leastConfidentResult.text.length > 100 ? '...' : ''}&quot;
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t">
              <div className="flex flex-wrap gap-2">
                {Object.entries(stats.sentimentCounts).map(([sentiment, count]) => (
                  <div key={sentiment} className="flex items-center space-x-2">
                    <Badge variant={getSentimentColor(sentiment) as any}>
                      {getSentimentIcon(sentiment)}
                      <span className="ml-1 capitalize">{sentiment}</span>
                    </Badge>
                    <span className="text-sm text-gray-600">
                      {count} result{count !== 1 ? 's' : ''} ({((count / stats.totalAnalyses) * 100).toFixed(1)}%)
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};

export default StatisticsComponent;