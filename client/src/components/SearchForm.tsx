import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Search } from 'lucide-react';
import { useMutation } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';

// Function to generate sample suggestions based on search terms
function generateSuggestions(drama: string, menu: string) {
  const recipes = [
    `${menu} 레시피 (${drama} 스타일)`,
    `한국식 ${menu} 만들기`,
    `${drama}에서 본 ${menu} 조리법`,
    `전통 ${menu} 레시피`,
    `간단한 ${menu} 만들기`
  ];
  
  const expressions = [
    `"${menu} 먹을래?" - ${drama}에서 자주 들을 수 있는 표현`,
    `"정말 맛있다!" - 음식을 먹을 때 쓰는 표현`,
    `"배고파 죽겠어" - 배가 고플 때 쓰는 표현`,
    `"같이 밥 먹을래?" - 식사 초대 표현`,
    `"잘 먹겠습니다" - 식사 전 인사`
  ];
  
  const travels = [
    `${drama} 촬영지 맛집 투어`,
    `한국 전통 시장 탐방`,
    `서울 맛집 거리 추천`,
    `부산 해산물 시장`,
    `전주 한옥마을 맛집`
  ];
  
  return { recipes, expressions, travels };
}

export function SearchForm() {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [drama, setDrama] = useState('');
  const [menu, setMenu] = useState('');
  const [searchResults, setSearchResults] = useState<{
    drama: string;
    menu: string;
    suggestions: {
      recipes: string[];
      expressions: string[];
      travels: string[];
    }
  } | null>(null);

  const searchMutation = useMutation({
    mutationFn: async (data: { drama: string; menu: string; userId?: string }) => {
      return await apiRequest('POST', '/api/search', data);
    },
    onSuccess: (data, variables) => {
      toast({
        title: t('form.searchButton'),
        description: `${variables.drama} - ${variables.menu}`,
      });
      
      // Generate sample suggestions based on the search
      const suggestions = generateSuggestions(variables.drama, variables.menu);
      setSearchResults({
        drama: variables.drama,
        menu: variables.menu,
        suggestions
      });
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

    searchMutation.mutate({ drama: drama.trim(), menu: menu.trim() });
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
              
              <Button
                type="submit"
                disabled={searchMutation.isPending}
                className="w-full bg-red-600 text-white hover:bg-red-700 py-3"
                data-testid="button-search"
              >
                <Search className="w-4 h-4 mr-2" />
                {searchMutation.isPending ? t('loading') : t('form.searchButton')}
              </Button>
            </form>
          </div>
        </CardContent>
      </Card>
      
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
                      onClick={() => window.open(`/recipes?search=${encodeURIComponent(recipe)}`, '_blank')}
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
                      onClick={() => window.open(`/expressions?search=${encodeURIComponent(expression)}`, '_blank')}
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
                      onClick={() => window.open(`/travel?search=${encodeURIComponent(travel)}`, '_blank')}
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
