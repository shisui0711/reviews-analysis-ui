'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Brain, Globe, Layers, Cpu, RefreshCw, CheckCircle, AlertCircle } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import sentimentApi from '@/lib/api';
import { ModelInfo } from '@/types/sentiment';

const ModelInfoComponent: React.FC = () => {
  const [modelInfo, setModelInfo] = useState<ModelInfo | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isReloading, setIsReloading] = useState(false);

  useEffect(() => {
    fetchModelInfo();
  }, []);

  const fetchModelInfo = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const info = await sentimentApi.getModelInfo();
      setModelInfo(info);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to fetch model information');
    } finally {
      setIsLoading(false);
    }
  };

  const reloadModel = async () => {
    setIsReloading(true);
    try {
      await sentimentApi.reloadModel();
      await fetchModelInfo(); // Refresh info after reload
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to reload model');
    } finally {
      setIsReloading(false);
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Brain className="h-5 w-5 animate-pulse" />
            <span>Model Information</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <span className="ml-3 text-gray-600">Loading model information...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Brain className="h-5 w-5" />
            <span>Model Information</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <AlertCircle className="h-12 w-12 mx-auto mb-4 text-red-500" />
            <p className="text-red-600 mb-4">{error}</p>
            <Button onClick={fetchModelInfo} variant="outline">
              <RefreshCw className="h-4 w-4 mr-2" />
              Retry
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!modelInfo) {
    return null;
  }

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleString();
    } catch {
      return 'Unknown';
    }
  };

  const formatModelSize = (sizeInMB: number) => {
    if (sizeInMB >= 1024) {
      return `${(sizeInMB / 1024).toFixed(1)} GB`;
    }
    return `${sizeInMB.toFixed(0)} MB`;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Main Model Info Card */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="flex items-center space-x-2">
                <Brain className="h-5 w-5 text-blue-600" />
                <span>Model Information</span>
              </CardTitle>
              <CardDescription>
                Details about the current sentiment analysis model
              </CardDescription>
            </div>
            <Button
              onClick={reloadModel}
              disabled={isReloading}
              variant="outline"
              size="sm"
              className="flex items-center space-x-1"
            >
              <RefreshCw className={`h-4 w-4 ${isReloading ? 'animate-spin' : ''}`} />
              <span>Reload</span>
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Model Overview */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Model Details</h4>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Name:</span>
                    <span className="font-medium">{modelInfo.model_name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Type:</span>
                    <span className="font-mono text-sm bg-gray-100 px-2 py-1 rounded">
                      {modelInfo.model_type}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Size:</span>
                    <span className="font-medium">
                      {modelInfo.model_size_mb ? formatModelSize(modelInfo.model_size_mb) : 'Unknown'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Classes:</span>
                    <span className="font-medium">{modelInfo.num_classes}</span>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Status</h4>
                <div className="flex items-center space-x-2">
                  <CheckCircle className="h-5 w-5 text-green-500" />
                  <span className="text-green-700 font-medium">Model Loaded</span>
                </div>
                <p className="text-sm text-gray-600 mt-1">
                  Last updated: {formatDate(modelInfo.last_updated)}
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <h4 className="font-semibold text-gray-900 mb-3">Sentiment Classes</h4>
                <div className="flex flex-wrap gap-2">
                  {modelInfo.class_names.map((className, index) => (
                    <Badge
                      key={index}
                      variant={
                        className === 'positive' ? 'positive' :
                        className === 'negative' ? 'negative' : 'neutral'
                      }
                      className="capitalize"
                    >
                      {className}
                    </Badge>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-gray-900 mb-3">Performance</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-3 bg-blue-50 rounded-lg">
                    <Cpu className="h-6 w-6 mx-auto mb-1 text-blue-600" />
                    <div className="text-lg font-bold text-blue-900">Fast</div>
                    <div className="text-xs text-blue-700">Inference</div>
                  </div>
                  <div className="text-center p-3 bg-green-50 rounded-lg">
                    <Layers className="h-6 w-6 mx-auto mb-1 text-green-600" />
                    <div className="text-lg font-bold text-green-900">High</div>
                    <div className="text-xs text-green-700">Accuracy</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Supported Languages */}
          <div>
            <h4 className="font-semibold text-gray-900 mb-3 flex items-center space-x-2">
              <Globe className="h-5 w-5" />
              <span>Supported Languages ({modelInfo.supported_languages.length})</span>
            </h4>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
              {modelInfo.supported_languages.map((lang, index) => (
                <div
                  key={index}
                  className="text-center p-2 bg-gray-50 rounded border hover:bg-gray-100 transition-colors"
                >
                  <span className="text-sm font-medium uppercase">{lang}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Model Architecture */}
          <div className="pt-4 border-t">
            <h4 className="font-semibold text-gray-900 mb-3">Architecture Information</h4>
            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div>
                  <span className="font-medium text-gray-700">Base Model:</span>
                  <p className="text-gray-600">DistilBERT</p>
                </div>
                <div>
                  <span className="font-medium text-gray-700">Fine-tuning:</span>
                  <p className="text-gray-600">Sentiment Classification</p>
                </div>
                <div>
                  <span className="font-medium text-gray-700">Output:</span>
                  <p className="text-gray-600">Probability Distribution</p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default ModelInfoComponent;