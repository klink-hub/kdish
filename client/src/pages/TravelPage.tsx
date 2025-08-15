import { useEffect, useState } from 'react';
import { Navigation } from '@/components/Navigation';
import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MapPin, ArrowLeft, Navigation as NavigationIcon, Star, Home } from 'lucide-react';
import { useLocation } from 'wouter';

export default function TravelPage() {
  const { t } = useLanguage();
  const [, setLocation] = useLocation();
  const [locations, setLocations] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [backParams, setBackParams] = useState<{
    drama: string;
    menu: string;
    hasResults: boolean;
  } | null>(null);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const drama = urlParams.get('drama');
    const menu = urlParams.get('menu');
    const hasResults = urlParams.get('hasResults') === 'true';
    const itemData = urlParams.get('itemData');
    
    if (itemData) {
      const item = JSON.parse(decodeURIComponent(itemData));
      setLocations([item]);
    } else if (drama && menu) {
      // Load travel destinations from LangChain if no specific item data
      loadTravelDestinations(decodeURIComponent(drama), decodeURIComponent(menu));
    }
    
    if (drama && menu) {
      setBackParams({
        drama: decodeURIComponent(drama),
        menu: decodeURIComponent(menu),
        hasResults
      });
    }
  }, []);

  const loadTravelDestinations = async (drama: string, menu: string) => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/langchain/travel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ drama, menu })
      });
      
      const result = await response.json();
      if (result.success && result.destinations) {
        setLocations(result.destinations);
      }
    } catch (error) {
      console.error('Failed to load travel destinations:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackToSearch = () => {
    if (backParams) {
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

  return (
    <div className="min-h-screen bg-white">
      <Navigation />
      
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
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
        
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center text-2xl">
              <MapPin className="text-green-600 w-8 h-8 mr-3" />
              여행지 및 촬영지
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto"></div>
                <p className="mt-4 text-gray-500">LangChain으로 여행지 정보를 생성하는 중...</p>
              </div>
            ) : locations.length > 0 ? (
              <div className="space-y-6">
                {locations.map((location, index) => (
                  <div key={index} className="bg-gradient-to-r from-green-50 to-emerald-50 p-6 rounded-lg border border-green-200">
                    <div className="space-y-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="text-2xl font-bold text-gray-900 mb-2">{location.name}</h3>
                          {location.location && (
                            <div className="flex items-center space-x-2 mb-3">
                              <NavigationIcon className="w-4 h-4 text-green-600" />
                              <span className="text-green-600 font-medium">{location.location}</span>
                            </div>
                          )}
                        </div>
                        {location.rating && (
                          <div className="flex items-center space-x-1">
                            <Star className="w-5 h-5 text-yellow-500 fill-current" />
                            <span className="text-lg font-medium">{location.rating}</span>
                          </div>
                        )}
                      </div>
                      
                      <div className="bg-white p-4 rounded-lg border">
                        <h4 className="font-semibold text-gray-800 mb-2">여행지 설명</h4>
                        <p className="text-gray-700 leading-relaxed">{location.description}</p>
                      </div>
                      
                      {location.drama_connection && (
                        <div className="bg-green-100 p-4 rounded-lg border border-green-200">
                          <h4 className="font-semibold text-green-800 mb-2">드라마 연관성</h4>
                          <p className="text-green-700">{location.drama_connection}</p>
                        </div>
                      )}
                      
                      {location.food_connection && (
                        <div className="bg-orange-100 p-4 rounded-lg border border-orange-200">
                          <h4 className="font-semibold text-orange-800 mb-2">음식과의 연결</h4>
                          <p className="text-orange-700">{location.food_connection}</p>
                        </div>
                      )}
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {location.highlights && location.highlights.length > 0 && (
                          <div className="bg-white p-4 rounded-lg border">
                            <h4 className="font-semibold text-gray-800 mb-3">주요 볼거리</h4>
                            <ul className="space-y-2">
                              {location.highlights.map((highlight: string, idx: number) => (
                                <li key={idx} className="flex items-start text-gray-700">
                                  <span className="text-green-600 mr-2">✨</span>
                                  {highlight}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                        
                        {location.tips && location.tips.length > 0 && (
                          <div className="bg-white p-4 rounded-lg border">
                            <h4 className="font-semibold text-gray-800 mb-3">여행 팁</h4>
                            <ul className="space-y-2">
                              {location.tips.map((tip: string, idx: number) => (
                                <li key={idx} className="flex items-start text-gray-700">
                                  <span className="text-blue-600 mr-2">💡</span>
                                  {tip}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {location.transportation && (
                          <div className="bg-white p-3 rounded-lg border">
                            <h5 className="font-medium text-gray-800 mb-1">교통편</h5>
                            <p className="text-sm text-gray-600">{location.transportation}</p>
                          </div>
                        )}
                        {location.admission && (
                          <div className="bg-white p-3 rounded-lg border">
                            <h5 className="font-medium text-gray-800 mb-1">입장료</h5>
                            <p className="text-sm text-gray-600">{location.admission}</p>
                          </div>
                        )}
                        {location.visitTime && (
                          <div className="bg-white p-3 rounded-lg border">
                            <h5 className="font-medium text-gray-800 mb-1">방문 시간</h5>
                            <p className="text-sm text-gray-600">{location.visitTime}</p>
                          </div>
                        )}
                      </div>
                      
                      {location.local_specialties && location.local_specialties.length > 0 && (
                        <div className="bg-white p-4 rounded-lg border">
                          <h4 className="font-semibold text-gray-800 mb-3">지역 특산품</h4>
                          <div className="flex flex-wrap gap-2">
                            {location.local_specialties.map((specialty: string, idx: number) => (
                              <span key={idx} className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm">
                                {specialty}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          {location.category && (
                            <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                              {location.category}
                            </span>
                          )}
                          {location.type && (
                            <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                              {location.type}
                            </span>
                          )}
                        </div>
                        {location.best_season && (
                          <div className="text-sm text-gray-600">
                            <span className="font-medium">최적 계절:</span> {location.best_season}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-gray-500">
                <MapPin className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                <h3 className="text-lg font-medium mb-2">여행지 정보가 없습니다</h3>
                <p>검색 결과에서 여행지를 선택하거나 드라마와 메뉴를 입력해서 LangChain으로 여행지를 생성하세요.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}