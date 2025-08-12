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
  onSearchResults?: (results: any) => void;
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
      
      // Extract all results from the API response
      const searchResults = {
        drama: variables.drama,
        menu: variables.menu,
        recipes: data.results?.recipes || data.recipes || [],
        expressions: data.results?.expressions || data.expressions || [],
        travel: data.results?.travels || data.travels || []
      };
      
      // Use the search results directly - onSearchResults handles navigation
      if (onSearchResults) {
        onSearchResults(searchResults);
      }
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
      
      // 드라마가 입력되어 있다면 자동으로 검색 실행 (모든 카테고리 포함)
      if (drama.trim()) {
        searchMutation.mutate({
          drama: drama.trim(),
          menu: identifiedMenu
        });
      }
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
    console.log('handleImageAnalyze called with file:', file.name, file.size);
    setIsAnalyzingImage(true);
    try {
      toast({
        title: "이미지 분석 시작",
        description: `${file.name} 파일을 분석하고 있습니다...`,
      });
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
      menu: menu.trim()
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
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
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
              <Label htmlFor="menu" className="text-sm font-medium">
                {t('form.menuLabel')}
              </Label>
              <Input
                ref={menuInputRef}
                id="menu"
                type="text"
                placeholder={t('form.menuPlaceholder')}
                value={menu}
                onChange={(e) => setMenu(e.target.value)}
                className="transition-all duration-200 focus:ring-2 focus:ring-red-500 focus:border-transparent"
                data-testid="input-menu"
              />
            </div>
            
            {/* 이미지 업로드 영역 - 1/5 크기로 축소 */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">이미지 분석</Label>
              <div 
                className="w-full rounded-lg p-2 text-center cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500"
                style={{
                  backgroundColor: '#87CEEB',
                  border: '2px dashed #4682B4',
                  height: '60px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  alignItems: 'center'
                }}
                onClick={(e) => {
                  e.preventDefault();
                  e.currentTarget.focus();
                }}
                onPaste={(e) => {
                  e.preventDefault();
                  console.log('Paste event triggered on image upload zone');
                  const items = e.clipboardData?.items;
                  console.log('Clipboard items:', items ? items.length : 0);
                  if (items) {
                    for (let i = 0; i < items.length; i++) {
                      const item = items[i];
                      console.log('Item type:', item.type);
                      if (item.type.indexOf('image') !== -1) {
                        const file = item.getAsFile();
                        console.log('Found image file:', file);
                        if (file) {
                          setMenu(''); // 이미지 사용시 텍스트 입력 지우기
                          handleImageAnalyze(file);
                          return; // 첫 번째 이미지만 처리
                        }
                      }
                    }
                  }
                  console.log('No image found in clipboard');
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  const files = Array.from(e.dataTransfer.files);
                  const imageFile = files.find(file => file.type.startsWith('image/'));
                  if (imageFile) {
                    handleImageAnalyze(imageFile);
                    setMenu(''); // 이미지 사용시 텍스트 입력 지우기
                  }
                }}
                onDragOver={(e) => e.preventDefault()}
                tabIndex={0}
                data-testid="image-upload-zone"
              >
                {isAnalyzingImage ? (
                  <div className="flex items-center space-x-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    <span className="text-white text-xs font-medium">분석 중...</span>
                  </div>
                ) : (
                  <div className="flex items-center space-x-2">
                    <FileImage className="w-4 h-4 text-white" />
                    <span className="text-white text-xs font-medium">클릭 후 Ctrl+V</span>
                  </div>
                )}
              </div>
            </div>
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