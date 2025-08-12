import { useState, useCallback } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, Camera } from 'lucide-react';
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
        <Tabs defaultValue="text" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="text" className="flex items-center gap-2">
              <Search className="w-4 h-4" />
              텍스트 검색
            </TabsTrigger>
            <TabsTrigger value="image" className="flex items-center gap-2">
              <Camera className="w-4 h-4" />
              이미지 검색
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="text" className="space-y-4">
            <form onSubmit={handleSubmit} className="space-y-4">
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
                  <Label htmlFor="menu" className="text-sm font-medium">
                    {t('form.menuLabel')}
                  </Label>
                  <Input
                    id="menu"
                    type="text"
                    placeholder={t('form.menuPlaceholder')}
                    value={menu}
                    onChange={(e) => setMenu(e.target.value)}
                    className="transition-all duration-200 focus:ring-2 focus:ring-red-500 focus:border-transparent"
                    data-testid="input-menu"
                  />
                </div>
              </div>
              
              <Button 
                type="submit" 
                className="w-full bg-red-600 hover:bg-red-700 text-white py-3"
                disabled={searchMutation.isPending}
                data-testid="button-search"
              >
                <Search className="mr-2 h-4 w-4" />
                {searchMutation.isPending ? '검색 중...' : t('form.searchButton')}
              </Button>
            </form>
          </TabsContent>
          
          <TabsContent value="image" className="space-y-4">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="drama-image" className="text-sm font-medium">
                    {t('form.dramaLabel')}
                  </Label>
                  <Input
                    id="drama-image"
                    type="text"
                    placeholder={t('form.dramaPlaceholder')}
                    value={drama}
                    onChange={(e) => setDrama(e.target.value)}
                    className="transition-all duration-200 focus:ring-2 focus:ring-red-500 focus:border-transparent"
                    data-testid="input-drama-image"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="menu-image" className="text-sm font-medium">
                    메뉴 (이미지로 자동 식별)
                  </Label>
                  <Input
                    id="menu-image"
                    type="text"
                    placeholder="이미지에서 식별된 메뉴"
                    value={menu}
                    readOnly
                    className="bg-muted/50 transition-all duration-200"
                    data-testid="input-menu-image"
                  />
                </div>
              </div>
              
              <ImageUploader
                onImageAnalyze={handleImageAnalyze}
                isAnalyzing={isAnalyzingImage || imageAnalysisMutation.isPending}
                className="mt-4"
              />
              
              <Button 
                type="submit" 
                className="w-full bg-red-600 hover:bg-red-700 text-white py-3"
                disabled={searchMutation.isPending || !menu}
                data-testid="button-search-image"
              >
                <Search className="mr-2 h-4 w-4" />
                {searchMutation.isPending ? '검색 중...' : '이미지 검색 시작'}
              </Button>
            </form>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}