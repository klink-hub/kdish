import { useEffect, useState } from 'react';
import { Navigation } from '@/components/Navigation';
import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Utensils, Clock, Users, ChefHat } from 'lucide-react';

export default function RecipePage() {
  const { t } = useLanguage();
  const [searchTerm, setSearchTerm] = useState<string>('');

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const search = urlParams.get('search');
    if (search) {
      setSearchTerm(decodeURIComponent(search));
    }
  }, []);

  const getRecipeData = (recipeName: string) => {
    // Mock recipe data based on search term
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
        description: '달콤한 양념에 재운 소고기를 구워낸 한국의 대표 요리입니다.',
        time: '45분 (재우는 시간 제외)',
        serves: '3-4인분',
        difficulty: '보통',
        ingredients: ['소고기 500g', '양파 1개', '배 1/2개', '간장 4큰술', '설탕 2큰술', '참기름 1큰술'],
        instructions: [
          '소고기를 얇게 썰어 준비한다.',
          '양파와 배를 갈아서 양념장을 만든다.',
          '간장, 설탕, 참기름을 넣어 양념을 완성한다.',
          '소고기를 양념에 30분 이상 재운다.',
          '팬에 구워내어 완성한다.'
        ]
      },
      '비빔밥': {
        name: '비빔밥',
        description: '다양한 나물과 고추장을 넣고 비벼 먹는 건강한 한식 요리입니다.',
        time: '40분',
        serves: '2인분',
        difficulty: '보통',
        ingredients: ['밥 2공기', '시금치', '콩나물', '당근', '도라지', '고추장 3큰술', '참기름 2큰술'],
        instructions: [
          '각종 나물을 데치거나 무쳐서 준비한다.',
          '당근을 채썰어 볶는다.',
          '그릇에 밥을 담고 나물들을 예쁘게 올린다.',
          '고추장과 참기름을 넣는다.',
          '잘 비벼서 완성한다.'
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
