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

  const handleMenuInputPaste = useCallback((e: React.ClipboardEvent<HTMLInputElement>) => {
    console.log('Paste event on menu input field');
    
    const items = e.clipboardData?.items;
    if (!items) {
      console.log('No clipboard items found');
      return;
    }
    
    console.log('Total clipboard items:', items.length);
    
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      console.log(`Item ${i}: type = ${item.type}, kind = ${item.kind}`);
      
      if (item.type.startsWith('image/')) {
        console.log('Found image in clipboard!');
        const file = item.getAsFile();
        if (file) {
          console.log('Successfully got file:', file.name, file.size, 'bytes');
          e.preventDefault();
          e.stopPropagation();
          
          // Clear the input field since we're using image instead
          setMenu('');
          
          handleImageAnalyze(file);
          toast({
            title: "이미지 붙여넣기 성공!",
            description: "이미지에서 메뉴를 식별하고 있습니다...",
          });
          return;
        } else {
          console.log('Failed to get file from clipboard item');
        }
      }
    }
    
    console.log('No images found in clipboard');
    toast({
      title: "이미지가 없습니다",
      description: "클립보드에 이미지를 복사한 후 다시 시도해주세요.",
      variant: "destructive",
    });
  }, [handleImageAnalyze, toast, setMenu]);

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
                  placeholder="메뉴 이름 입력 (예: 김밥, 불고기) 또는 Ctrl+V로 이미지 붙여넣기"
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
              <div className="text-xs text-blue-600 bg-blue-50 px-3 py-2 rounded-lg border border-blue-200">
                <strong>사용법:</strong> 이미지 복사 → 메뉴 입력란 클릭 → Ctrl+V 붙여넣기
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