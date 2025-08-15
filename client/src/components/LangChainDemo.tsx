import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

import { Upload, Loader2, ChefHat, MessageSquare, Sparkles, MapPin, Star } from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';

interface Recipe {
  name: string;
  type: string;
  drama: string;
  description: string;
  difficulty: string;
  time: string;
  authentic: boolean;
  ingredients: string[];
  instructions: string[];
  drama_connection?: string;
  cultural_significance?: string;
  cooking_tips?: string[];
  serving_suggestions?: string;
}

interface Expression {
  korean: string;
  meaning: string;
  pronunciation: string;
  category: string;
  level: string;
  authentic: boolean;
  usage_context: string;
  drama_connection: string;
  cultural_meaning?: string;
  example_situation: string;
  food_connection?: string;
}

interface TravelDestination {
  name: string;
  location: string;
  description: string;
  rating: number;
  visitTime: string;
  admission: string;
  highlights: string[];
  tips: string[];
  nearbyAttractions: string[];
  transportation: string;
  type: string;
  drama: string;
  category: string;
  verified: boolean;
  drama_connection?: string;
  cultural_significance?: string;
  food_connection?: string;
  best_season?: string;
  local_specialties?: string[];
}

export function LangChainDemo() {
  const [drama, setDrama] = useState('');
  const [menu, setMenu] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [expressions, setExpressions] = useState<Expression[]>([]);
  const [travels, setTravels] = useState<TravelDestination[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setMenu(''); // Clear manual menu input when image is selected
    }
  };

  const handleGenerateRecipe = async () => {
    if (!drama) {
      setError('드라마 이름을 입력해주세요');
      return;
    }

    if (!menu && !selectedFile) {
      setError('메뉴 이름을 입력하거나 이미지를 업로드해주세요');
      return;
    }

    setIsLoading(true);
    setError(null);
    setRecipe(null);
    setExpressions([]);
    setTravels([]);

    try {
      if (selectedFile) {
        // Use complete generation with image
        const formData = new FormData();
        formData.append('drama', drama);
        formData.append('image', selectedFile);

        const response = await fetch('/api/langchain/complete', {
          method: 'POST',
          body: formData
        });

        const result = await response.json();
        
        if (result.success) {
          setRecipe(result.recipe);
          setExpressions(result.expressions || []);
          setTravels(result.travels || []);
          setMenu(result.menu); // Update menu with identified result
        } else {
          setError(result.error || '생성에 실패했습니다');
        }
      } else {
        // Use recipe generation only
        const response = await fetch('/api/langchain/recipe', {
          method: 'POST',
          body: JSON.stringify({ drama, menu }),
          headers: { 'Content-Type': 'application/json' }
        });

        const result = await response.json();

        if (result.success) {
          setRecipe(result.recipe);
        } else {
          setError(result.error || '레시피 생성에 실패했습니다');
        }
      }
    } catch (err) {
      console.error('Generation error:', err);
      setError('생성 중 오류가 발생했습니다');
    } finally {
      setIsLoading(false);
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-100 text-green-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'hard': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getDifficultyText = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return '쉬움';
      case 'medium': return '보통';
      case 'hard': return '어려움';
      default: return difficulty;
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-purple-600" />
            LangChain 한식 레시피 생성기
          </CardTitle>
          <p className="text-gray-600">
            드라마 이름과 메뉴(또는 이미지)를 입력하면 LangChain을 사용해서 정통 한식 레시피, 한국어 표현, 여행지 정보를 생성합니다.
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">드라마 이름</label>
            <Input
              placeholder="예: 오징어게임, 킹덤, 사랑의 불시착"
              value={drama}
              onChange={(e) => setDrama(e.target.value)}
              data-testid="input-drama"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">메뉴 이름</label>
              <Input
                placeholder="예: 김치찌개, 불고기, 비빔밥"
                value={menu}
                onChange={(e) => setMenu(e.target.value)}
                disabled={!!selectedFile}
                data-testid="input-menu"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">또는 음식 이미지 업로드</label>
              <div className="relative">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                  id="image-upload"
                  data-testid="input-image"
                />
                <label
                  htmlFor="image-upload"
                  className="flex items-center justify-center w-full h-10 px-3 border border-gray-300 rounded-md cursor-pointer hover:bg-gray-50"
                >
                  <Upload className="h-4 w-4 mr-2" />
                  {selectedFile ? selectedFile.name : '이미지 선택'}
                </label>
              </div>
            </div>
          </div>

          <Button 
            onClick={handleGenerateRecipe}
            disabled={isLoading || (!drama || (!menu && !selectedFile))}
            className="w-full"
            data-testid="button-generate"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                LangChain으로 생성 중...
              </>
            ) : (
              <>
                <ChefHat className="h-4 w-4 mr-2" />
                한식 콘텐츠 생성하기
              </>
            )}
          </Button>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4" data-testid="error-message">
              <p className="text-red-800">{error}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {recipe && (
        <Card data-testid="recipe-result">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div>
                <CardTitle className="text-2xl text-purple-700" data-testid="recipe-name">
                  {recipe.name}
                </CardTitle>
                <p className="text-gray-600 mt-1">{recipe.description}</p>
              </div>
              <div className="flex flex-col gap-2">
                <Badge className={getDifficultyColor(recipe.difficulty)} data-testid="recipe-difficulty">
                  {getDifficultyText(recipe.difficulty)}
                </Badge>
                <Badge variant="outline" data-testid="recipe-time">{recipe.time}</Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {recipe.drama_connection && (
              <div className="bg-purple-50 rounded-lg p-4">
                <h4 className="font-semibold text-purple-800 mb-2">드라마 연관성</h4>
                <p className="text-purple-700" data-testid="drama-connection">{recipe.drama_connection}</p>
              </div>
            )}

            <div>
              <h4 className="font-semibold mb-3">재료</h4>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                {recipe.ingredients.map((ingredient, index) => (
                  <div 
                    key={index} 
                    className="bg-gray-50 rounded-lg p-2 text-sm"
                    data-testid={`ingredient-${index}`}
                  >
                    {ingredient}
                  </div>
                ))}
              </div>
            </div>

            {recipe.instructions && (
              <div>
                <h4 className="font-semibold mb-3">조리법</h4>
                <div className="space-y-3">
                  {recipe.instructions.map((instruction, index) => (
                    <div 
                      key={index} 
                      className="flex gap-3"
                      data-testid={`instruction-${index}`}
                    >
                      <Badge variant="outline" className="min-w-8 h-6">{index + 1}</Badge>
                      <p className="text-gray-700">{instruction}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {recipe.cultural_significance && (
              <div className="bg-yellow-50 rounded-lg p-4">
                <h4 className="font-semibold text-yellow-800 mb-2">문화적 의미</h4>
                <p className="text-yellow-700" data-testid="cultural-significance">{recipe.cultural_significance}</p>
              </div>
            )}

            {recipe.cooking_tips && recipe.cooking_tips.length > 0 && (
              <div className="bg-green-50 rounded-lg p-4">
                <h4 className="font-semibold text-green-800 mb-3">요리 팁</h4>
                <div className="space-y-2">
                  {recipe.cooking_tips.map((tip, index) => (
                    <div key={index} className="flex items-start gap-2">
                      <span className="text-green-600">💡</span>
                      <p className="text-green-700 text-sm" data-testid={`cooking-tip-${index}`}>{tip}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {recipe.serving_suggestions && (
              <div className="bg-blue-50 rounded-lg p-4">
                <h4 className="font-semibold text-blue-800 mb-2">함께 먹으면 좋은 음식</h4>
                <p className="text-blue-700" data-testid="serving-suggestions">{recipe.serving_suggestions}</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {expressions.length > 0 && (
        <Card data-testid="expressions-result">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="h-6 w-6" />
              관련 한국어 표현
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4">
              {expressions.map((expr, index) => (
                <Card key={index} className="border-l-4 border-l-blue-500" data-testid={`expression-${index}`}>
                  <CardContent className="pt-4">
                    <div className="space-y-2">
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="text-xl font-bold text-blue-700" data-testid={`korean-${index}`}>
                            {expr.korean}
                          </div>
                          <div className="text-gray-600" data-testid={`meaning-${index}`}>{expr.meaning}</div>
                          <div className="text-sm text-gray-500 font-mono" data-testid={`pronunciation-${index}`}>
                            [{expr.pronunciation}]
                          </div>
                        </div>
                        <Badge className="bg-blue-100 text-blue-800" data-testid={`level-${index}`}>
                          {expr.level}
                        </Badge>
                      </div>
                      <div className="text-sm text-gray-600" data-testid={`context-${index}`}>
                        <strong>사용 상황:</strong> {expr.usage_context}
                      </div>
                      <div className="text-sm text-gray-600" data-testid={`drama-connection-${index}`}>
                        <strong>드라마 연관성:</strong> {expr.drama_connection}
                      </div>
                      {expr.cultural_meaning && (
                        <div className="text-sm text-gray-600" data-testid={`cultural-meaning-${index}`}>
                          <strong>문화적 의미:</strong> {expr.cultural_meaning}
                        </div>
                      )}
                      {expr.food_connection && (
                        <div className="text-sm text-gray-600" data-testid={`food-connection-${index}`}>
                          <strong>음식과의 연결:</strong> {expr.food_connection}
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {travels.length > 0 && (
        <Card data-testid="travels-result">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-6 w-6" />
              관련 여행지
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-6">
              {travels.map((travel, index) => (
                <Card key={index} className="border-l-4 border-l-green-500" data-testid={`travel-${index}`}>
                  <CardContent className="pt-4">
                    <div className="space-y-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="text-xl font-bold text-green-700" data-testid={`travel-name-${index}`}>
                            {travel.name}
                          </div>
                          <div className="text-gray-600" data-testid={`travel-location-${index}`}>
                            📍 {travel.location}
                          </div>
                          <div className="text-sm text-gray-700 mt-2" data-testid={`travel-description-${index}`}>
                            {travel.description}
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-2">
                          <div className="flex items-center gap-1">
                            <Star className="h-4 w-4 text-yellow-500 fill-current" />
                            <span className="text-sm font-medium" data-testid={`travel-rating-${index}`}>{travel.rating}</span>
                          </div>
                          <Badge variant="outline" data-testid={`travel-time-${index}`}>{travel.visitTime}</Badge>
                        </div>
                      </div>

                      {travel.drama_connection && (
                        <div className="bg-green-50 rounded-lg p-3">
                          <h5 className="font-semibold text-green-800 text-sm mb-1">드라마 연관성</h5>
                          <p className="text-green-700 text-sm" data-testid={`travel-drama-connection-${index}`}>
                            {travel.drama_connection}
                          </p>
                        </div>
                      )}

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <h5 className="font-semibold text-sm mb-2">주요 볼거리</h5>
                          <div className="space-y-1">
                            {travel.highlights.map((highlight, hIndex) => (
                              <div key={hIndex} className="text-sm text-gray-600 flex items-center gap-2">
                                <span className="text-green-600">✨</span>
                                <span data-testid={`travel-highlight-${index}-${hIndex}`}>{highlight}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div>
                          <h5 className="font-semibold text-sm mb-2">여행 팁</h5>
                          <div className="space-y-1">
                            {travel.tips.map((tip, tIndex) => (
                              <div key={tIndex} className="text-sm text-gray-600 flex items-start gap-2">
                                <span className="text-blue-600">💡</span>
                                <span data-testid={`travel-tip-${index}-${tIndex}`}>{tip}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                        <div>
                          <h5 className="font-semibold mb-1">교통편</h5>
                          <p className="text-gray-600" data-testid={`travel-transportation-${index}`}>{travel.transportation}</p>
                        </div>
                        <div>
                          <h5 className="font-semibold mb-1">입장료</h5>
                          <p className="text-gray-600" data-testid={`travel-admission-${index}`}>{travel.admission}</p>
                        </div>
                        {travel.best_season && (
                          <div>
                            <h5 className="font-semibold mb-1">최적 계절</h5>
                            <p className="text-gray-600" data-testid={`travel-season-${index}`}>{travel.best_season}</p>
                          </div>
                        )}
                      </div>

                      {travel.food_connection && (
                        <div className="bg-orange-50 rounded-lg p-3">
                          <h5 className="font-semibold text-orange-800 text-sm mb-1">음식과의 연결</h5>
                          <p className="text-orange-700 text-sm" data-testid={`travel-food-connection-${index}`}>
                            {travel.food_connection}
                          </p>
                        </div>
                      )}

                      {travel.local_specialties && travel.local_specialties.length > 0 && (
                        <div>
                          <h5 className="font-semibold text-sm mb-2">지역 특산품</h5>
                          <div className="flex flex-wrap gap-2">
                            {travel.local_specialties.map((specialty, sIndex) => (
                              <Badge key={sIndex} variant="secondary" data-testid={`travel-specialty-${index}-${sIndex}`}>
                                {specialty}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}