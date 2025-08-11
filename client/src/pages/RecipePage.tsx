import { useEffect, useState } from 'react';
import { Navigation } from '@/components/Navigation';
import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Utensils, Clock, Users, ChefHat, ArrowLeft } from 'lucide-react';
import { useLocation } from 'wouter';

export default function RecipePage() {
  const { t } = useLanguage();
  const [, setLocation] = useLocation();
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [backParams, setBackParams] = useState<{
    drama: string;
    menu: string;
    hasResults: boolean;
  } | null>(null);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const search = urlParams.get('search');
    const drama = urlParams.get('drama');
    const menu = urlParams.get('menu');
    const hasResults = urlParams.get('hasResults') === 'true';
    
    if (search) {
      setSearchTerm(decodeURIComponent(search));
    }
    
    if (drama && menu) {
      setBackParams({
        drama: decodeURIComponent(drama),
        menu: decodeURIComponent(menu),
        hasResults
      });
    }
  }, []);

  const handleBackToSearch = () => {
    if (backParams) {
      // 검색 상태를 유지하며 홈으로 돌아가기
      const params = new URLSearchParams({
        drama: backParams.drama,
        menu: backParams.menu,
        showResults: backParams.hasResults.toString()
      });
      setLocation(`/?${params.toString()}`);
    } else {
      setLocation('/');
    }
  };

  const getRecipeData = (recipeName: string) => {
    // Check if it's a lunch box recipe search
    if (recipeName.includes('도시락')) {
      const baseFood = recipeName.replace(' 도시락', '').replace('한국식 ', '').replace('드라마 속 ', '').replace(' 레시피', '');
      return {
        name: `${baseFood} 도시락`,
        description: `간편하게 싸 가기 좋은 ${baseFood} 도시락 레시피입니다. 영양 균형을 고려한 한국식 도시락으로, 직장이나 학교에서 맛있게 드실 수 있습니다.`,
        time: '20분',
        serves: '1인분',
        difficulty: '쉬움',
        ingredients: [
          `${baseFood} 1인분`,
          '밥 1공기',
          '김 2장',
          '당근 1/4개',
          '오이 1/2개',
          '계란 1개',
          '참기름 1큰술',
          '소금 약간'
        ],
        instructions: [
          `${baseFood}를 적당한 크기로 준비합니다.`,
          '계란을 풀어 지단을 만들어 채썰어 둡니다.',
          '당근과 오이를 채썰어 살짝 절입니다.',
          '밥에 참기름과 소금을 넣고 간을 맞춥니다.',
          '도시락 용기에 밥을 담고 준비된 재료들을 예쁘게 담습니다.',
          '김으로 마무리하여 완성합니다.'
        ]
      };
    }

    // Default recipe data
    const recipes: Record<string, any> = {
      '김치찌개': {
        name: '김치찌개',
        description: '한국의 대표적인 찌개 요리로, 발효된 김치의 깊은 맛이 일품입니다.',
        time: '30분',
        serves: '2-3인분',
        difficulty: '쉬움',
        ingredients: ['김치 2컵', '돼지고기 200g', '두부 1모', '대파 2대', '마늘 3쪽', '고춧가루 1큰술'],
        instructions: [
          '김치를 적당한 크기로 자르고 돼지고기도 한입 크기로 썬다.',
          '팬에 기름을 두르고 돼지고기를 볶는다.',
          '김치를 넣고 함께 볶아 김치의 맛을 낸다.',
          '물을 붓고 끓인 후 두부와 대파를 넣는다.',
          '10분 정도 끓여 완성한다.'
        ]
      }
    };

    return recipes[recipeName] || {
      name: recipeName,
      description: `${recipeName}에 대한 상세 레시피입니다.`,
      time: '30분',
      serves: '2-3인분',
      difficulty: '보통',
      ingredients: ['주재료', '양념', '부재료'],
      instructions: ['요리 과정을 단계별로 안내드립니다.']
    };
  };

  const recipe = searchTerm ? getRecipeData(searchTerm) : null;

  return (
    <div className="min-h-screen bg-white">
      <Navigation />
      
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Back to Search Button */}
        {backParams && (
          <div className="mb-6">
            <Button
              onClick={handleBackToSearch}
              variant="outline"
              className="flex items-center space-x-2 text-gray-600 hover:text-gray-800"
              data-testid="button-back-to-search"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>검색 결과로 돌아가기</span>
            </Button>
            <p className="text-sm text-gray-500 mt-2">
              검색어: "{backParams.drama}" × "{backParams.menu}"
            </p>
          </div>
        )}
        
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center text-2xl">
              <Utensils className="text-red-600 w-8 h-8 mr-3" />
              {searchTerm ? recipe?.name : t('cards.recipe.title')}
            </CardTitle>
            {searchTerm && (
              <Badge variant="secondary" className="w-fit mt-2">
                검색 결과에서 선택된 레시피
              </Badge>
            )}
          </CardHeader>
          <CardContent>
            {recipe ? (
              <div className="space-y-6">
                <p className="text-gray-600 text-lg">
                  {recipe.description}
                </p>
                
                <div className="flex flex-wrap gap-4">
                  <div className="flex items-center text-sm text-gray-600">
                    <Clock className="w-4 h-4 mr-2" />
                    조리시간: {recipe.time}
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <Users className="w-4 h-4 mr-2" />
                    {recipe.serves}
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <ChefHat className="w-4 h-4 mr-2" />
                    난이도: {recipe.difficulty}
                  </div>
                </div>
                
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="text-lg font-semibold mb-3 text-red-600">재료</h3>
                    <ul className="space-y-2">
                      {recipe.ingredients.map((ingredient: string, index: number) => (
                        <li key={index} className="flex items-center">
                          <span className="w-2 h-2 bg-red-400 rounded-full mr-3"></span>
                          {ingredient}
                        </li>
                      ))}
                    </ul>
                  </div>
                  
                  <div>
                    <h3 className="text-lg font-semibold mb-3 text-red-600">조리법</h3>
                    <ol className="space-y-3">
                      {recipe.instructions.map((step: string, index: number) => (
                        <li key={index} className="flex">
                          <span className="flex-shrink-0 w-6 h-6 bg-red-100 text-red-600 rounded-full flex items-center justify-center text-sm font-medium mr-3">
                            {index + 1}
                          </span>
                          <span className="text-gray-700">{step}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>
              </div>
            ) : (
              <div>
                <p className="text-gray-600 mb-6">
                  {t('cards.recipe.description')}
                </p>
                
                <div className="text-center py-12 text-gray-500">
                  <p>검색 결과에서 레시피를 선택하면 상세한 조리법을 확인할 수 있습니다.</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
