import { useEffect, useState } from 'react';
import { Navigation } from '@/components/Navigation';
import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Utensils, Clock, Users, ChefHat, ArrowLeft, MessageCircle, MapPin, Home } from 'lucide-react';
import { useLocation } from 'wouter';

export default function RecipePage() {
  const { t } = useLanguage();
  const [, setLocation] = useLocation();
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [searchResults, setSearchResults] = useState<{
    recipes: any[];
    expressions: any[];
    travel: any[];
  } | null>(null);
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
    
    // Parse search results from URL if available
    const recipesData = urlParams.get('recipesData');
    const expressionsData = urlParams.get('expressionsData');
    const travelData = urlParams.get('travelData');
    
    if (recipesData || expressionsData || travelData) {
      setSearchResults({
        recipes: recipesData ? JSON.parse(decodeURIComponent(recipesData)) : [],
        expressions: expressionsData ? JSON.parse(decodeURIComponent(expressionsData)) : [],
        travel: travelData ? JSON.parse(decodeURIComponent(travelData)) : []
      });
    }
    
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
    // 검색어에서 불필요한 단어들 제거
    const cleanedName = recipeName
      .replace('레시피', '').replace('한국식 ', '').replace('드라마 속 ', '')
      .replace('만들기', '').trim();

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
      },
      '불고기': {
        name: '불고기',
        description: '달콤한 간장 양념에 재운 소고기를 구운 한국의 대표 요리입니다.',
        time: '25분 (재우는 시간 제외)',
        serves: '3-4인분',
        difficulty: '보통',
        ingredients: [
          '소고기 (등심 또는 안심) 500g',
          '양파 1개',
          '당근 1/2개',
          '대파 2대',
          '간장 4큰술',
          '설탕 2큰술',
          '배 1/2개',
          '마늘 5쪽',
          '참기름 1큰술',
          '깨 1큰술'
        ],
        instructions: [
          '소고기를 얇게 썰어 준비합니다.',
          '배와 마늘을 갈아 양념장을 만듭니다.',
          '간장, 설탕, 참기름을 넣고 양념장을 완성합니다.',
          '썰어둔 소고기에 양념장을 넣고 30분간 재웁니다.',
          '양파, 당근, 대파를 먹기 좋게 썹니다.',
          '팬에 재운 고기와 야채를 함께 볶습니다.',
          '고기가 익으면 깨를 뿌려 완성합니다.'
        ]
      },
      '잡채': {
        name: '잡채',
        description: '쫄깃한 당면과 다양한 야채가 어우러진 한국의 대표 반찬입니다.',
        time: '40분',
        serves: '4-5인분',
        difficulty: '보통',
        ingredients: [
          '당면 200g',
          '소고기 150g',
          '시금치 100g',
          '당근 1개',
          '양파 1개',
          '버섯 100g',
          '간장 3큰술',
          '설탕 2큰술',
          '참기름 2큰술',
          '마늘 3쪽',
          '깨 1큰술'
        ],
        instructions: [
          '당면을 끓는 물에 삶아 찬물에 헹궈둡니다.',
          '소고기는 채썰고 간장, 마늘로 양념합니다.',
          '시금치는 데쳐서 물기를 짜고 양념합니다.',
          '당근, 양파, 버섯을 각각 채썰어 볶습니다.',
          '양념한 소고기를 볶습니다.',
          '당면에 간장, 설탕, 참기름으로 양념합니다.',
          '모든 재료를 함께 섞어 완성합니다.'
        ]
      },
      '비빔밥': {
        name: '비빔밥',
        description: '다양한 나물과 고추장이 어우러진 한국의 대표 한 그릇 요리입니다.',
        time: '45분',
        serves: '2인분',
        difficulty: '어려움',
        ingredients: [
          '밥 2공기',
          '소고기 100g',
          '콩나물 100g',
          '시금치 100g',
          '당근 1/2개',
          '도라지 50g',
          '고사리 50g',
          '계란 2개',
          '고추장 2큰술',
          '참기름 2큰술',
          '마늘 3쪽',
          '깨 1큰술'
        ],
        instructions: [
          '각종 나물을 데쳐서 양념에 무칩니다.',
          '소고기는 채썰어 양념해서 볶습니다.',
          '계란을 풀어 지단을 만들어 채썹니다.',
          '당근은 채썰어 살짝 볶습니다.',
          '그릇에 밥을 담고 나물들을 예쁘게 올립니다.',
          '고추장에 참기름, 마늘을 넣어 양념장을 만듭니다.',
          '모든 재료를 잘 비벼서 드시면 됩니다.'
        ]
      }
    };

    // 기본 한국 요리 레시피 생성
    const generateDefaultRecipe = (name: string) => {
      const commonIngredients = [
        '간장 2큰술', '마늘 3쪽', '참기름 1큰술', '파 2대', '깨 1큰술'
      ];
      
      return {
        name: name,
        description: `${name}은/는 한국의 전통 요리로, 깊은 맛과 영양이 풍부한 음식입니다.`,
        time: '30분',
        serves: '2-3인분',
        difficulty: '보통',
        ingredients: [
          `${name} 주재료 500g`,
          ...commonIngredients,
          '설탕 1큰술',
          '후추 약간'
        ],
        instructions: [
          '주재료를 깨끗이 손질하고 먹기 좋은 크기로 썹니다.',
          '마늘과 파를 다져 준비합니다.',
          '팬에 기름을 두르고 마늘을 볶아 향을 냅니다.',
          '주재료를 넣고 볶다가 간장과 설탕으로 간을 맞춥니다.',
          '참기름과 깨를 넣어 마무리합니다.',
          '그릇에 담고 파를 올려 완성합니다.'
        ]
      };
    };

    return recipes[cleanedName] || generateDefaultRecipe(cleanedName);
  };

  const recipe = searchTerm ? getRecipeData(searchTerm) : null;

  return (
    <div className="min-h-screen bg-white">
      <Navigation />
      
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Navigation Buttons */}
        <div className="mb-6 flex items-center space-x-4">
          <Button
            onClick={() => setLocation('/')}
            variant="outline"
            className="flex items-center space-x-2 text-gray-600 hover:text-gray-800"
            data-testid="button-home"
          >
            <Home className="w-4 h-4" />
            <span>홈으로 돌아가기</span>
          </Button>
          
          {backParams && (
            <Button
              onClick={handleBackToSearch}
              variant="outline"
              className="flex items-center space-x-2 text-gray-600 hover:text-gray-800"
              data-testid="button-back-to-search"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>검색 결과로 돌아가기</span>
            </Button>
          )}
          
          {backParams && (
            <p className="text-sm text-gray-500">
              검색어: "{backParams.drama}" × "{backParams.menu}"
            </p>
          )}
        </div>
        
        {/* 종합 검색 결과 섹션 */}
        {searchResults && (
          <div className="mb-8 space-y-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">검색 결과</h2>
            
            {/* 레시피 섹션 */}
            {searchResults.recipes && searchResults.recipes.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center text-xl">
                    <Utensils className="text-red-600 w-6 h-6 mr-3" />
                    레시피
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {searchResults.recipes.map((recipe: any, index: number) => (
                      <div key={index} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                        <h4 className="font-medium text-gray-900 mb-2">{recipe.name}</h4>
                        <p className="text-sm text-gray-600 mb-3 line-clamp-2">{recipe.description}</p>
                        <div className="flex items-center text-xs text-gray-500 space-x-4">
                          <span className="flex items-center">
                            <Clock className="w-3 h-3 mr-1" />
                            {recipe.time || '30분'}
                          </span>
                          <span className="flex items-center">
                            <Users className="w-3 h-3 mr-1" />
                            {recipe.serves || '2-3인분'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
            
            {/* 한글 표현 섹션 */}
            {searchResults.expressions && searchResults.expressions.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center text-xl">
                    <MessageCircle className="text-blue-600 w-6 h-6 mr-3" />
                    한글 표현
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-2 gap-4">
                    {searchResults.expressions.map((expression: any, index: number) => (
                      <div key={index} className="border rounded-lg p-4">
                        <h4 className="font-medium text-gray-900 mb-2">{expression.korean}</h4>
                        <p className="text-sm text-gray-600 mb-2">{expression.meaning}</p>
                        {expression.pronunciation && (
                          <p className="text-xs text-blue-600 italic">[{expression.pronunciation}]</p>
                        )}
                        {expression.context && (
                          <p className="text-xs text-gray-500 mt-2">상황: {expression.context}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
            
            {/* 여행지 섹션 */}
            {searchResults.travel && searchResults.travel.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center text-xl">
                    <MapPin className="text-green-600 w-6 h-6 mr-3" />
                    여행지 및 촬영지
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {searchResults.travel.map((location: any, index: number) => (
                      <div key={index} className="border rounded-lg p-4">
                        <h4 className="font-medium text-gray-900 mb-2">{location.name}</h4>
                        <p className="text-sm text-gray-600 mb-2">{location.description}</p>
                        {location.address && (
                          <p className="text-xs text-gray-500">주소: {location.address}</p>
                        )}
                        {location.sceneDescription && (
                          <p className="text-xs text-green-600 mt-2">장면: {location.sceneDescription}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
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
