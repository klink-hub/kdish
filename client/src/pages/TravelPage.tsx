import { useEffect, useState } from 'react';
import { Navigation } from '@/components/Navigation';
import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MapPin, ArrowLeft, Navigation as NavigationIcon, Star } from 'lucide-react';
import { useLocation } from 'wouter';

export default function TravelPage() {
  const { t } = useLanguage();
  const [, setLocation] = useLocation();
  const [locations, setLocations] = useState<any[]>([]);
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
              <MapPin className="text-green-600 w-8 h-8 mr-3" />
              여행지 및 촬영지
            </CardTitle>
          </CardHeader>
          <CardContent>
            {locations.length > 0 ? (
              <div className="space-y-6">
                {locations.map((location, index) => (
                  <div key={index} className="bg-gradient-to-r from-green-50 to-emerald-50 p-6 rounded-lg border border-green-200">
                    <div className="space-y-4">
                      <div>
                        <h3 className="text-2xl font-bold text-gray-900 mb-2">{location.name}</h3>
                        {location.address && (
                          <div className="flex items-center space-x-2 mb-3">
                            <NavigationIcon className="w-4 h-4 text-green-600" />
                            <span className="text-green-600 font-medium">{location.address}</span>
                          </div>
                        )}
                      </div>
                      
                      <div className="bg-white p-4 rounded-lg border">
                        <h4 className="font-semibold text-gray-800 mb-2">설명</h4>
                        <p className="text-gray-700">{location.description}</p>
                      </div>
                      
                      {location.sceneDescription && (
                        <div className="bg-white p-4 rounded-lg border">
                          <h4 className="font-semibold text-gray-800 mb-2">드라마 속 장면</h4>
                          <p className="text-gray-700">{location.sceneDescription}</p>
                        </div>
                      )}
                      
                      {location.visitInfo && (
                        <div className="bg-white p-4 rounded-lg border">
                          <h4 className="font-semibold text-gray-800 mb-2">방문 정보</h4>
                          <p className="text-gray-700">{location.visitInfo}</p>
                        </div>
                      )}
                      
                      {location.nearbyAttractions && location.nearbyAttractions.length > 0 && (
                        <div className="bg-white p-4 rounded-lg border">
                          <h4 className="font-semibold text-gray-800 mb-2">주변 관광지</h4>
                          <ul className="list-disc list-inside space-y-1">
                            {location.nearbyAttractions.map((attraction: string, idx: number) => (
                              <li key={idx} className="text-gray-700">{attraction}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      
                      <div className="flex items-center space-x-4">
                        {location.rating && (
                          <div className="flex items-center space-x-1">
                            <Star className="w-4 h-4 text-yellow-500 fill-current" />
                            <span className="text-sm font-medium">{location.rating}/5</span>
                          </div>
                        )}
                        {location.category && (
                          <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                            {location.category}
                          </span>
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
                <p>검색 결과에서 여행지를 선택하면 상세한 정보를 확인할 수 있습니다.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}