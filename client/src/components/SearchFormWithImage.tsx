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

  // Add global paste event listener
  useEffect(() => {
    const handleGlobalPaste = async (e: ClipboardEvent) => {
      // Only handle if the menu input is focused
      if (document.activeElement === menuInputRef.current) {
        console.log('Global paste event on menu input');
        
        const items = e.clipboardData?.items;
        if (items) {
          console.log('Clipboard items found:', items.length);
          for (let i = 0; i < items.length; i++) {
            const item = items[i];
            console.log('Item type:', item.type);
            if (item.type.startsWith('image/')) {
              const file = item.getAsFile();
              if (file) {
                console.log('Image file found in clipboard:', file.name, file.size);
                e.preventDefault();
                handleImageAnalyze(file);
                toast({
                  title: "이미지 붙여넣기 완료",
                  description: "클립보드의 이미지를 분석 중입니다.",
                });
                return;
              }
            }
          }
        }

        // Try navigator.clipboard API as fallback
        try {
          if (navigator.clipboard && navigator.clipboard.read) {
            console.log('Trying navigator.clipboard.read()');
            const clipboardItems = await navigator.clipboard.read();
            for (const clipboardItem of clipboardItems) {
              for (const type of clipboardItem.types) {
                console.log('Clipboard API type:', type);
                if (type.startsWith('image/')) {
                  const blob = await clipboardItem.getType(type);
                  const file = new File([blob], 'pasted-image.png', { type });
                  console.log('Image from clipboard API:', file.size);
                  e.preventDefault();
                  handleImageAnalyze(file);
                  toast({
                    title: "이미지 붙여넣기 완료",
                    description: "클립보드의 이미지를 분석 중입니다.",
                  });
                  return;
                }
              }
            }
          }
        } catch (error) {
          console.log('Clipboard API failed:', error);
        }
        
        console.log('No image found in clipboard');
      }
    };

    document.addEventListener('paste', handleGlobalPaste);
    return () => document.removeEventListener('paste', handleGlobalPaste);
  }, [handleImageAnalyze, toast]);

  const handleMenuInputPaste = useCallback((e: React.ClipboardEvent<HTMLInputElement>) => {
    // This is handled by the global paste event listener above
    console.log('React paste event on menu input - delegating to global handler');
  }, []);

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
                <span className="text-xs text-gray-500">(직접 입력 또는 Ctrl+V로 이미지 붙여넣기)</span>
              </Label>
              <div className="relative">
                <Input
                  ref={menuInputRef}
                  id="menu"
                  type="text"
                  placeholder="메뉴 이름 입력 또는 Ctrl+V로 이미지 붙여넣기 (예: 김밥, 불고기)"
                  value={menu}
                  onChange={(e) => setMenu(e.target.value)}
                  onPaste={handleMenuInputPaste}
                  className="transition-all duration-200 focus:ring-2 focus:ring-red-500 focus:border-transparent pr-16"
                  data-testid="input-menu"
                />
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 flex items-center gap-1">
                  <span className="text-xs hidden sm:inline">Ctrl+V</span>
                  <FileImage className="w-4 h-4" />
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
                <Camera className="w-4 h-4 text-blue-500" />
                <span>또는 음식 이미지로 메뉴 자동 식별</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                  💡 팁: 메뉴 입력란에 포커스 후 Ctrl+V로 이미지 붙여넣기
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={async () => {
                    try {
                      const clipboardItems = await navigator.clipboard.read();
                      let foundImage = false;
                      for (const clipboardItem of clipboardItems) {
                        for (const type of clipboardItem.types) {
                          console.log('Clipboard test - type:', type);
                          if (type.startsWith('image/')) {
                            const blob = await clipboardItem.getType(type);
                            const file = new File([blob], 'test-image.png', { type });
                            foundImage = true;
                            handleImageAnalyze(file);
                            toast({
                              title: "클립보드 테스트 성공",
                              description: "이미지를 찾아서 분석 중입니다.",
                            });
                            break;
                          }
                        }
                        if (foundImage) break;
                      }
                      if (!foundImage) {
                        toast({
                          title: "클립보드에 이미지 없음",
                          description: "먼저 이미지를 복사해주세요.",
                          variant: "destructive",
                        });
                      }
                    } catch (error) {
                      console.error('Clipboard test error:', error);
                      toast({
                        title: "클립보드 접근 실패",
                        description: "브라우저에서 클립보드 권한을 허용해주세요.",
                        variant: "destructive",
                      });
                    }
                  }}
                  className="text-xs"
                >
                  테스트
                </Button>
              </div>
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