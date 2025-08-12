import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Upload, Camera, X, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface ImageUploaderProps {
  onImageAnalyze: (file: File) => Promise<void>;
  isAnalyzing: boolean;
  className?: string;
}

export function ImageUploader({ onImageAnalyze, isAnalyzing, className }: ImageUploaderProps) {
  const [dragActive, setDragActive] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    
    const file = files[0];
    
    // 이미지 파일인지 확인
    if (!file.type.startsWith('image/')) {
      alert('이미지 파일만 업로드 가능합니다.');
      return;
    }

    // 파일 크기 제한 (10MB)
    if (file.size > 10 * 1024 * 1024) {
      alert('파일 크기는 10MB 이하여야 합니다.');
      return;
    }

    // 미리보기 URL 생성
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);

    // 이미지 분석 시작
    await onImageAnalyze(file);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFiles(e.target.files);
    }
  };

  const clearPreview = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <Card className={cn("w-full", className)}>
      <CardContent className="p-6">
        <div className="space-y-4">
          <div className="text-center">
            <h3 className="text-lg font-semibold mb-2">이미지로 메뉴 검색</h3>
            <p className="text-sm text-muted-foreground">
              음식 사진을 업로드하면 메뉴를 자동으로 식별해드립니다
            </p>
          </div>

          {previewUrl ? (
            <div className="relative">
              <img
                src={previewUrl}
                alt="업로드된 이미지"
                className="w-full h-48 object-cover rounded-lg"
                data-testid="preview-image"
              />
              <Button
                variant="destructive"
                size="sm"
                className="absolute top-2 right-2"
                onClick={clearPreview}
                disabled={isAnalyzing}
                data-testid="button-clear-image"
              >
                <X className="w-4 h-4" />
              </Button>
              {isAnalyzing && (
                <div className="absolute inset-0 bg-black/50 rounded-lg flex items-center justify-center">
                  <div className="text-white text-center">
                    <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2" />
                    <p className="text-sm">메뉴를 분석 중...</p>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div
              className={cn(
                "border-2 border-dashed rounded-lg p-8 text-center transition-colors",
                dragActive
                  ? "border-primary bg-primary/5"
                  : "border-muted-foreground/25 hover:border-muted-foreground/50"
              )}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              data-testid="drop-zone"
            >
              <div className="space-y-4">
                <div className="mx-auto w-12 h-12 bg-muted rounded-lg flex items-center justify-center">
                  <Upload className="w-6 h-6 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-sm font-medium">이미지를 드래그하거나 클릭하여 업로드</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    JPG, PNG, GIF 형식 지원 (최대 10MB)
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="flex gap-2">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => fileInputRef.current?.click()}
              disabled={isAnalyzing}
              data-testid="button-upload-file"
            >
              <Upload className="w-4 h-4 mr-2" />
              파일 선택
            </Button>
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => {
                // 모바일에서 카메라 접근
                if (fileInputRef.current) {
                  fileInputRef.current.setAttribute('capture', 'camera');
                  fileInputRef.current.click();
                }
              }}
              disabled={isAnalyzing}
              data-testid="button-camera"
            >
              <Camera className="w-4 h-4 mr-2" />
              사진 촬영
            </Button>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            accept="image/*"
            onChange={handleChange}
            data-testid="input-file"
          />
        </div>
      </CardContent>
    </Card>
  );
}