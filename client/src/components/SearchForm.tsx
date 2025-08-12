import { useState, useCallback, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, Zap, Database, Camera } from 'lucide-react';
import { useMutation } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { ImageUploader } from './ImageUploader';

// Function to generate sample suggestions based on search terms
function generateSuggestions(drama: string, menu: string) {
  const recipes = [
    `${menu} 레시피`,
    `한국식 ${menu}`,
    `드라마 속 ${menu} 만들기`
  ];
  
  const expressions = [
    `"${drama}" 드라마 속 표현`,
    `${drama}에서 나온 한글 표현`,
    `드라마 "${drama}" 명대사`
  ];
  
  const travels = [
    `"${drama}" 촬영지`,
    `${drama} 드라마 촬영 장소`,
    `드라마 "${drama}" 로케이션`
  ];
  
  return { recipes, expressions, travels };
}

export function SearchForm() {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [drama, setDrama] = useState('');
  const [menu, setMenu] = useState('');
  const [useStreaming, setUseStreaming] = useState(false);
  const [isAnalyzingImage, setIsAnalyzingImage] = useState(false);
  const [streamingResults, setStreamingResults] = useState<{
    recipes: any[];
    expressions: any[];
    travels: any[];
    isStreaming: boolean;
    isComplete: boolean;
  }>({
    recipes: [],
    expressions: [],
    travels: [],
    isStreaming: false,
    isComplete: false
  });
  const [searchResults, setSearchResults] = useState<{
    drama: string;
    menu: string;
    suggestions: {
      recipes: string[];
      expressions: string[];
      travels: string[];
    }
  } | null>(null);

  // URL 파라미터에서 검색 상태 복원
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const urlDrama = urlParams.get('drama');
    const urlMenu = urlParams.get('menu');
    const showResults = urlParams.get('showResults') === 'true';

    if (urlDrama && urlMenu) {
      setDrama(decodeURIComponent(urlDrama));
      setMenu(decodeURIComponent(urlMenu));
      
      if (showResults) {
        // 이전 검색 결과 복원
        const suggestions = generateSuggestions(decodeURIComponent(urlDrama), decodeURIComponent(urlMenu));
        setSearchResults({
          drama: decodeURIComponent(urlDrama),
          menu: decodeURIComponent(urlMenu),
          suggestions
        });
      }
    }
  }, []);

  // Streaming search using Server-Sent Events
  const handleStreamingSearch = useCallback(async (drama: string, menu: string) => {
    setStreamingResults({
      recipes: [],
      expressions: [],
      travels: [],
      isStreaming: true,
      isComplete: false
    });

    try {
      const eventSource = new EventSource(
        `/api/search/stream/${encodeURIComponent(drama)}/${encodeURIComponent(menu)}`
      );

      eventSource.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          
          switch (data.type) {
            case 'connected':
              toast({
                title: '실시간 검색 시작',
                description: '스트리밍 검색이 시작되었습니다.',
              });
              break;
              
            case 'recipes':
              setStreamingResults(prev => ({
                ...prev,
                recipes: data.data
              }));
              break;
              
            case 'expressions':
              setStreamingResults(prev => ({
                ...prev,
                expressions: data.data
              }));
              break;
              
            case 'travels':
              setStreamingResults(prev => ({
                ...prev,
                travels: data.data
              }));
              break;
              
            case 'complete':
              setStreamingResults(prev => ({
                ...prev,
                isStreaming: false,
                isComplete: true
              }));
              toast({
                title: '검색 완료',
                description: '스트리밍 검색이 완료되었습니다.',
              });
              eventSource.close();
              break;
              
            case 'error':
              throw new Error(data.message);
          }
        } catch (error) {
          console.error('Error parsing stream data:', error);
        }
      };

      eventSource.onerror = (error) => {
        console.error('Streaming error:', error);
        setStreamingResults(prev => ({
          ...prev,
          isStreaming: false,
          isComplete: false
        }));
        eventSource.close();
        toast({
          title: t('error'),
          description: '스트리밍 검색 중 오류가 발생했습니다.',
          variant: 'destructive',
        });
      };
    } catch (error) {
      console.error('Failed to start streaming search:', error);
      toast({
        title: t('error'),
        description: '스트리밍 검색을 시작할 수 없습니다.',
        variant: 'destructive',
      });
    }
  }, [toast, t]);

  const searchMutation = useMutation({
    mutationFn: async (data: { drama: string; menu: string; userId?: string }) => {
      return await apiRequest('/api/search', {
        method: 'POST',
        body: JSON.stringify(data),
      });
    },
    onSuccess: (data, variables) => {
      toast({
        title: t('form.searchButton'),
        description: `${variables.drama} - ${variables.menu}`,
      });
      
      // Use the search results directly - onSearchResults handles navigation
      onSearchResults(data);
    },
    onError: (error) => {
      console.error('Search failed:', error);
      toast({
        title: t('error'),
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
        title: t('error'),
        description: 'Please fill in both fields',
        variant: 'destructive',
      });
      return;
    }

    if (useStreaming) {
      handleStreamingSearch(drama.trim(), menu.trim());
    } else {
      searchMutation.mutate({ drama: drama.trim(), menu: menu.trim() });
    }
  };

  return (
    <section className="mb-12">
      <Card className="shadow-lg border-gray-100">
        <CardContent className="p-8">
          <div className="max-w-2xl mx-auto">
            <h3 
              className="text-2xl font-bold text-gray-800 mb-6 text-center"
              data-testid="form-title"
            >
              {t('form.title')}
            </h3>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <Label 
                  htmlFor="drama"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  {t('form.dramaLabel')}
                </Label>
                <Input
                  id="drama"
                  type="text"
                  value={drama}
                  onChange={(e) => setDrama(e.target.value)}
                  placeholder={t('form.dramaPlaceholder')}
                  className="w-full focus:ring-2 focus:ring-red-600 focus:border-red-600"
                  data-testid="input-drama"
                />
              </div>
              
              <div>
                <Label 
                  htmlFor="menu"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  {t('form.menuLabel')}
                </Label>
                <Input
                  id="menu"
                  type="text"
                  value={menu}
                  onChange={(e) => setMenu(e.target.value)}
                  placeholder={t('form.menuPlaceholder')}
                  className="w-full focus:ring-2 focus:ring-red-600 focus:border-red-600"
                  data-testid="input-menu"
                />
              </div>
              
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-gray-700">
                    검색 방식 선택
                  </label>
                  <div className="flex items-center space-x-4">
                    <button
                      type="button"
                      onClick={() => setUseStreaming(false)}
                      className={`flex items-center space-x-2 px-3 py-1 rounded text-sm ${
                        !useStreaming 
                          ? 'bg-blue-100 text-blue-700 border border-blue-300' 
                          : 'text-gray-600 hover:text-blue-600'
                      }`}
                      data-testid="button-standard-search"
                    >
                      <Database className="h-4 w-4" />
                      <span>일반 검색</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setUseStreaming(true)}
                      className={`flex items-center space-x-2 px-3 py-1 rounded text-sm ${
                        useStreaming 
                          ? 'bg-green-100 text-green-700 border border-green-300' 
                          : 'text-gray-600 hover:text-green-600'
                      }`}
                      data-testid="button-streaming-search"
                    >
                      <Zap className="h-4 w-4" />
                      <span>실시간 스트리밍</span>
                    </button>
                  </div>
                </div>
                
                <Button 
                  type="submit" 
                  className="w-full bg-red-600 hover:bg-red-700 text-white py-3"
                  disabled={searchMutation.isPending || streamingResults.isStreaming}
                  data-testid="button-search"
                >
                  <Search className="mr-2 h-4 w-4" />
                  {searchMutation.isPending || streamingResults.isStreaming 
                    ? t('loading') 
                    : useStreaming 
                      ? '실시간 검색 시작' 
                      : t('form.searchButton')}
                </Button>
              </div>
            </form>
          </div>
        </CardContent>
      </Card>
      
      {/* Streaming Results Display */}
      {streamingResults.isStreaming && (
        <Card className="mt-8 shadow-lg border-gray-100">
          <CardHeader>
            <CardTitle className="text-xl font-bold text-gray-800 flex items-center">
              <Zap className="w-5 h-5 mr-2 text-green-600" />
              실시간 검색 진행 중...
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="space-y-4">
                <h4 className="text-lg font-semibold text-red-600 flex items-center">
                  <Search className="w-4 h-4 mr-2" />
                  도시락 레시피 ({streamingResults.recipes.length})
                </h4>
                <ul className="space-y-2">
                  {streamingResults.recipes.map((recipe, index) => (
                    <li 
                      key={index}
                      className="p-3 bg-red-50 rounded-lg text-sm hover:bg-red-100 transition-colors cursor-pointer"
                      data-testid={`streaming-recipe-${index}`}
                      onClick={() => window.open(`/recipes?search=${encodeURIComponent(recipe.name)}&drama=${encodeURIComponent(drama)}&menu=${encodeURIComponent(menu)}&hasResults=true`, '_blank')}
                    >
                      {recipe.name} - {recipe.difficulty} ({recipe.time})
                    </li>
                  ))}
                  {streamingResults.recipes.length === 0 && (
                    <li className="p-3 bg-gray-50 rounded-lg text-sm text-gray-500">
                      레시피 로딩 중...
                    </li>
                  )}
                </ul>
              </div>
              
              <div className="space-y-4">
                <h4 className="text-lg font-semibold text-red-600 flex items-center">
                  <Search className="w-4 h-4 mr-2" />
                  드라마 표현 ({streamingResults.expressions.length})
                </h4>
                <ul className="space-y-2">
                  {streamingResults.expressions.map((expression, index) => (
                    <li 
                      key={index}
                      className="p-3 bg-blue-50 rounded-lg text-sm hover:bg-blue-100 transition-colors cursor-pointer"
                      data-testid={`streaming-expression-${index}`}
                      onClick={() => window.open(`/expressions?search=${encodeURIComponent(expression.expression)}&drama=${encodeURIComponent(drama)}&menu=${encodeURIComponent(menu)}&hasResults=true`, '_blank')}
                    >
                      {expression.expression} - {expression.level}
                    </li>
                  ))}
                  {streamingResults.expressions.length === 0 && (
                    <li className="p-3 bg-gray-50 rounded-lg text-sm text-gray-500">
                      표현 로딩 중...
                    </li>
                  )}
                </ul>
              </div>
              
              <div className="space-y-4">
                <h4 className="text-lg font-semibold text-red-600 flex items-center">
                  <Search className="w-4 h-4 mr-2" />
                  촬영지 ({streamingResults.travels.length})
                </h4>
                <ul className="space-y-2">
                  {streamingResults.travels.map((travel, index) => (
                    <li 
                      key={index}
                      className="p-3 bg-green-50 rounded-lg text-sm hover:bg-green-100 transition-colors cursor-pointer"
                      data-testid={`streaming-travel-${index}`}
                      onClick={() => window.open(`/travel?search=${encodeURIComponent(travel.name || travel.location)}&drama=${encodeURIComponent(drama)}&menu=${encodeURIComponent(menu)}&hasResults=true`, '_blank')}
                    >
                      {travel.name || travel.location} - {travel.type}
                    </li>
                  ))}
                  {streamingResults.travels.length === 0 && (
                    <li className="p-3 bg-gray-50 rounded-lg text-sm text-gray-500">
                      여행지 로딩 중...
                    </li>
                  )}
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
      
      {searchResults && (
        <Card className="mt-8 shadow-lg border-gray-100">
          <CardHeader>
            <CardTitle 
              className="text-xl font-bold text-gray-800"
              data-testid="results-title"
            >
              검색 결과: {searchResults.drama} × {searchResults.menu}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="space-y-4">
                <h4 className="text-lg font-semibold text-red-600 flex items-center">
                  <Search className="w-4 h-4 mr-2" />
                  레시피 추천
                </h4>
                <ul className="space-y-2">
                  {searchResults.suggestions.recipes.map((recipe, index) => (
                    <li 
                      key={index}
                      className="p-3 bg-red-50 rounded-lg text-sm hover:bg-red-100 transition-colors cursor-pointer"
                      data-testid={`recipe-${index}`}
                      onClick={() => window.open(`/recipes?search=${encodeURIComponent(recipe)}&drama=${encodeURIComponent(searchResults.drama)}&menu=${encodeURIComponent(searchResults.menu)}&hasResults=true`, '_blank')}
                    >
                      {recipe}
                    </li>
                  ))}
                </ul>
              </div>
              
              <div className="space-y-4">
                <h4 className="text-lg font-semibold text-red-600 flex items-center">
                  <Search className="w-4 h-4 mr-2" />
                  한글 표현
                </h4>
                <ul className="space-y-2">
                  {searchResults.suggestions.expressions.map((expression, index) => (
                    <li 
                      key={index}
                      className="p-3 bg-red-50 rounded-lg text-sm hover:bg-red-100 transition-colors cursor-pointer"
                      data-testid={`expression-${index}`}
                      onClick={() => window.open(`/expressions?search=${encodeURIComponent(expression)}&drama=${encodeURIComponent(searchResults.drama)}&menu=${encodeURIComponent(searchResults.menu)}&hasResults=true`, '_blank')}
                    >
                      {expression}
                    </li>
                  ))}
                </ul>
              </div>
              
              <div className="space-y-4">
                <h4 className="text-lg font-semibold text-red-600 flex items-center">
                  <Search className="w-4 h-4 mr-2" />
                  여행지 추천
                </h4>
                <ul className="space-y-2">
                  {searchResults.suggestions.travels.map((travel, index) => (
                    <li 
                      key={index}
                      className="p-3 bg-red-50 rounded-lg text-sm hover:bg-red-100 transition-colors cursor-pointer"
                      data-testid={`travel-${index}`}
                      onClick={() => window.open(`/travel?search=${encodeURIComponent(travel)}&drama=${encodeURIComponent(searchResults.drama)}&menu=${encodeURIComponent(searchResults.menu)}&hasResults=true`, '_blank')}
                    >
                      {travel}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            
            <div className="mt-6 text-center">
              <Button
                onClick={() => setSearchResults(null)}
                variant="outline"
                className="border-red-600 text-red-600 hover:bg-red-50"
                data-testid="button-clear-results"
              >
                새로 검색하기
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </section>
  );
}
