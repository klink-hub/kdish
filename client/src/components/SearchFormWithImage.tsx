import { useState, useCallback, useRef, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
// Tabs removed - using unified interface
import { Search, Camera, FileImage } from 'lucide-react';
import { useMutation } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { ImageUploader } from './ImageUploader';

interface SearchFormProps {
  onSearchResults: (results: any) => void;
}

export function SearchFormWithImage({ onSearchResults }: SearchFormProps) {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [drama, setDrama] = useState('');
  const [menu, setMenu] = useState('');
  const [isAnalyzingImage, setIsAnalyzingImage] = useState(false);
  const menuInputRef = useRef<HTMLInputElement>(null);

  const searchMutation = useMutation({
    mutationFn: async (data: { drama: string; menu: string; userId?: string }) => {
      const response = await fetch('/api/search', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });
      
      if (!response.ok) {
        throw new Error('Search request failed');
      }
      
      return response.json();
    },
    onSuccess: (data, variables) => {
      toast({
        title: "검색 완료",
        description: `${variables.drama} - ${variables.menu}`,
      });
      
      // Use the search results directly - onSearchResults handles navigation
      onSearchResults(data);
    },
    onError: (error) => {
      console.error('Search failed:', error);
      toast({
        title: "검색 실패",
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const imageAnalysisMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('image', file);
      
      const response = await fetch('/api/analyze-image', {
        method: 'POST',
        body: formData,
      });
      
      if (!response.ok) {
        throw new Error('Failed to analyze image');
      }
      
      return response.json();
    },
    onSuccess: (data) => {
      const identifiedMenu = data.identifiedMenu;
      setMenu(identifiedMenu);
      toast({
        title: "이미지 분석 완료",
        description: `"${identifiedMenu}"로 식별되었습니다.`,
      });
    },
    onError: (error) => {
      console.error('Image analysis error:', error);
      toast({
        title: "이미지 분석 실패",
        description: "이미지에서 음식을 식별할 수 없습니다. 다른 이미지를 시도해보세요.",
        variant: "destructive",
      });
    },
  });

  const handleImageAnalyze = useCallback(async (file: File) => {
    setIsAnalyzingImage(true);
    try {
      await imageAnalysisMutation.mutateAsync(file);
    } finally {
      setIsAnalyzingImage(false);
    }
  }, [imageAnalysisMutation]);



  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!drama.trim() || !menu.trim()) {
      toast({
        title: "입력 오류",
        description: "드라마와 메뉴를 모두 입력해주세요.",
        variant: "destructive",
      });
      return;
    }

    searchMutation.mutate({
      drama: drama.trim(),
      menu: menu.trim(),
    });
  };

  return (
    <Card className="w-full max-w-4xl mx-auto backdrop-blur-sm bg-background/95 border border-border/50 shadow-lg">
      <CardHeader className="space-y-1">
        <CardTitle className="text-2xl font-bold text-center bg-gradient-to-r from-red-600 to-pink-600 bg-clip-text text-transparent">
          {t('form.title')}
        </CardTitle>
        <p className="text-muted-foreground text-center">
          {t('form.subtitle')}
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="drama" className="text-sm font-medium">
                {t('form.dramaLabel')}
              </Label>
              <Input
                id="drama"
                type="text"
                placeholder={t('form.dramaPlaceholder')}
                value={drama}
                onChange={(e) => setDrama(e.target.value)}
                className="transition-all duration-200 focus:ring-2 focus:ring-red-500 focus:border-transparent"
                data-testid="input-drama"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="menu" className="text-sm font-medium flex items-center gap-2">
                <span>{t('form.menuLabel')}</span>
                <span className="text-xs text-gray-500">(직접 입력 또는 이미지로 식별)</span>
              </Label>
              <div className="space-y-2">
                {/* 텍스트 입력 부분 */}
                <Input
                  ref={menuInputRef}
                  id="menu"
                  type="text"
                  placeholder="메뉴 이름 입력 (예: 김밥, 불고기)"
                  value={menu}
                  onChange={(e) => setMenu(e.target.value)}
                  className="transition-all duration-200 focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  data-testid="input-menu"
                />
                
                {/* 테스트용 빨간색 박스 */}
                <div style={{ 
                  backgroundColor: 'red', 
                  height: '50px', 
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                  fontWeight: 'bold'
                }}>
                  테스트: 이 빨간색 박스가 보이나요?
                </div>
                
                {/* 이미지 업로드 영역 - 텍스트 입력 아래에 배치 */}
                <div 
                  className="w-full rounded-lg p-4 text-center cursor-pointer"
                  style={{ 
                    backgroundColor: '#3b82f6', 
                    border: '4px dashed #1e40af',
                    minHeight: '120px',
                    color: 'white'
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    const files = Array.from(e.dataTransfer.files);
                    const imageFile = files.find(file => file.type.startsWith('image/'));
                    if (imageFile) {
                      handleImageAnalyze(imageFile);
                      setMenu(''); // 이미지 사용시 텍스트 입력 지우기
                      toast({
                        title: "이미지 드롭 완료",
                        description: "이미지에서 메뉴를 식별하고 있습니다...",
                      });
                    }
                  }}
                  onDragOver={(e) => e.preventDefault()}
                  onPaste={async (e) => {
                    console.log('Paste event on image upload zone');
                    const items = e.clipboardData?.items;
                    if (items) {
                      for (let i = 0; i < items.length; i++) {
                        const item = items[i];
                        if (item.type.startsWith('image/')) {
                          const file = item.getAsFile();
                          if (file) {
                            e.preventDefault();
                            handleImageAnalyze(file);
                            setMenu(''); // 이미지 사용시 텍스트 입력 지우기
                            toast({
                              title: "이미지 붙여넣기 완료!",
                              description: "이미지에서 메뉴를 식별하고 있습니다...",
                            });
                            return;
                          }
                        }
                      }
                    }
                  }}
                  onClick={() => {
                    toast({
                      title: "이미지 붙여넣기 준비",
                      description: "이제 Ctrl+V를 눌러서 이미지를 붙여넣으세요!",
                    });
                  }}
                  tabIndex={0}
                >
                  <div className="space-y-2">
                    <Camera className="w-8 h-8 mx-auto text-white" />
                    <div style={{ color: 'white' }}>
                      <p className="font-bold text-lg">🖼️ 이미지로 메뉴 식별</p>
                      <p className="text-sm">이 영역을 클릭한 후 Ctrl+V로 이미지 붙여넣기</p>
                      <p className="text-xs">또는 이미지 파일을 드래그&드롭</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="text-xs text-blue-600 bg-blue-50 px-3 py-2 rounded border">
              💡 <strong>사용 팁:</strong> 메뉴 입력란 옆 파란색 박스를 클릭한 후 Ctrl+V로 이미지 붙여넣기 가능
            </div>
            
            <ImageUploader
              onImageAnalyze={handleImageAnalyze}
              isAnalyzing={isAnalyzingImage || imageAnalysisMutation.isPending}
              className="border-gray-200"
            />
          </div>
          
          <Button 
            type="submit" 
            className="w-full bg-red-600 hover:bg-red-700 text-white py-3"
            disabled={searchMutation.isPending || (!drama.trim() || !menu.trim())}
            data-testid="button-search"
          >
            <Search className="mr-2 h-4 w-4" />
            {searchMutation.isPending ? '검색 중...' : t('form.searchButton')}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}