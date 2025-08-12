import { useCallback, useState } from 'react';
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

  return (
    <Card className={`${className} border-2 border-dashed transition-colors ${
      dragActive ? 'border-red-500 bg-red-50' : 'border-gray-300 hover:border-red-400'
    }`}>
      <CardContent
        className="p-8 text-center"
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
          <div className="space-y-4">
            <div className="flex justify-center space-x-4">
              <FileImage className="w-8 h-8 text-red-500" />
              <Camera className="w-8 h-8 text-blue-500" />
              <Upload className="w-8 h-8 text-green-500" />
            </div>
            
            <div className="space-y-2">
              <h3 className="text-lg font-semibold text-gray-800">음식 이미지 업로드</h3>
              <p className="text-sm text-gray-600">
                이미지를 드래그하거나 클릭하여 업로드하세요
              </p>
            </div>

            <div className="space-y-3">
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
                className="w-full bg-red-600 hover:bg-red-700 text-white"
                data-testid="button-upload-image"
              >
                <Upload className="w-4 h-4 mr-2" />
                이미지 선택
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
                className="w-full border-blue-300 text-blue-600 hover:bg-blue-50"
                data-testid="button-camera-capture"
              >
                <Camera className="w-4 h-4 mr-2" />
                카메라로 촬영
              </Button>
            </div>

            <p className="text-xs text-gray-500">
              JPG, PNG, WebP 형식 지원 • 최대 10MB
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}