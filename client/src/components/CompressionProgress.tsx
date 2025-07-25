import React from 'react';
import { Progress } from "@/components/ui/progress";
import { Loader2 } from "lucide-react";

interface CompressionProgressProps {
  isVisible: boolean;
  overallProgress: number;
  currentFile?: string;
  currentPhase?: string;
  currentProgress?: number;
  totalFiles?: number;
  processedFiles?: number;
}

export const CompressionProgress: React.FC<CompressionProgressProps> = ({
  isVisible,
  overallProgress,
  currentFile,
  currentPhase,
  currentProgress = 0,
  totalFiles = 1,
  processedFiles = 0
}) => {
  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 m-4 max-w-sm w-full">
        <div className="flex items-center justify-center mb-4">
          <Loader2 className="h-6 w-6 animate-spin text-blue-500 mr-2" />
          <h3 className="font-semibold text-lg">Compressing Images</h3>
        </div>
        
        {/* Overall progress */}
        <div className="mb-4">
          <div className="flex justify-between text-sm text-gray-600 mb-1">
            <span>Overall Progress</span>
            <span>{processedFiles}/{totalFiles} files</span>
          </div>
          <Progress value={overallProgress} className="h-2" />
        </div>

        {/* Current file progress */}
        {currentFile && (
          <div className="mb-4">
            <div className="text-sm text-gray-600 mb-1 truncate">
              Processing: {currentFile}
            </div>
            <Progress value={currentProgress} className="h-2" />
          </div>
        )}

        {/* Current phase */}
        {currentPhase && (
          <div className="text-center text-sm text-gray-500">
            {currentPhase}
          </div>
        )}
        
        <div className="text-xs text-gray-400 text-center mt-2">
          This may take a few moments...
        </div>
      </div>
    </div>
  );
};