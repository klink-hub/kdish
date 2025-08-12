import { useCallback, useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Upload, Camera, FileImage, Loader2 } from 'lucide-react';

interface ImageUploaderProps {
  onImageAnalyze: (file: File) => Promise<void>;
  isAnalyzing: boolean;
  className?: string;
}

export function ImageUploader({ onImageAnalyze, isAnalyzing, className }: ImageUploaderProps) {
  const [dragActive, setDragActive] = useState(false);
  const [pasteSupported, setPasteSupported] = useState(false);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.type.startsWith('image/')) {
        onImageAnalyze(file);
      }
    }
  }, [onImageAnalyze]);

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.type.startsWith('image/')) {
        onImageAnalyze(file);
      }
    }
  }, [onImageAnalyze]);

  const handlePaste = useCallback((e: ClipboardEvent) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (item.type.startsWith('image/')) {
        const file = item.getAsFile();
        if (file) {
          onImageAnalyze(file);
          e.preventDefault();
          break;
        }
      }
    }
  }, [onImageAnalyze]);

  useEffect(() => {
    // Check if paste is supported
    setPasteSupported('clipboard' in navigator);
    
    // Add paste event listener
    document.addEventListener('paste', handlePaste);
    
    return () => {
      document.removeEventListener('paste', handlePaste);
    };
  }, [handlePaste]);

  return (
    <Card className={`${className} border-2 border-dashed transition-colors ${
      dragActive ? 'border-red-500 bg-red-50' : 'border-gray-300 hover:border-red-400'
    }`}>
      <CardContent
        className="p-4 text-center"
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        {isAnalyzing ? (
          <div className="space-y-4">
            <Loader2 className="w-12 h-12 mx-auto text-red-500 animate-spin" />
            <p className="text-lg font-medium text-gray-700">이미지 분석 중...</p>
            <p className="text-sm text-gray-500">음식을 식별하고 있습니다</p>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center justify-center space-x-2 text-gray-600">
              <FileImage className="w-5 h-5" />
              <span className="text-sm">
                음식 사진을 드래그, 클릭하여 업로드{pasteSupported && ' 또는 Ctrl+V로 붙여넣기'}
              </span>
            </div>

            <div className="flex space-x-2">
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
                id="image-upload"
                data-testid="input-image-file"
              />
              
              <Button
                type="button"
                onClick={() => document.getElementById('image-upload')?.click()}
                variant="outline"
                className="flex-1 border-red-300 text-red-600 hover:bg-red-50"
                data-testid="button-upload-image"
              >
                <Upload className="w-4 h-4 mr-2" />
                파일 선택
              </Button>

              <Button
                type="button"
                onClick={() => {
                  const input = document.createElement('input');
                  input.type = 'file';
                  input.accept = 'image/*';
                  input.capture = 'environment';
                  input.onchange = (e) => {
                    const file = (e.target as HTMLInputElement).files?.[0];
                    if (file) onImageAnalyze(file);
                  };
                  input.click();
                }}
                variant="outline"
                className="flex-1 border-blue-300 text-blue-600 hover:bg-blue-50"
                data-testid="button-camera-capture"
              >
                <Camera className="w-4 h-4 mr-2" />
                카메라
              </Button>
            </div>

            <p className="text-xs text-center text-gray-500">
              JPG, PNG, WebP • 최대 10MB{pasteSupported && ' • Ctrl+V 붙여넣기 지원'}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}