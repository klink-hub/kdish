import { useEffect, useState } from 'react';
import { Navigation } from '@/components/Navigation';
import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MapPin, Camera, Clock, Star, Car, ArrowLeft } from 'lucide-react';
import { useLocation } from 'wouter';

export default function TravelPage() {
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

  const getTravelData = (travelName: string) => {
    // Check if it's a drama filming location search
    if (travelName.includes('촬영지') || travelName.includes('촬영 장소') || travelName.includes('로케이션')) {
      const dramaName = travelName.replace('"', '').replace('" 촬영지', '').replace(' 드라마 촬영 장소', '').replace('드라마 "', '').replace('" 로케이션', '');
      return {
        name: `${dramaName} 드라마 촬영지`,
        location: '서울 및 전국 각지',
        description: `"${dramaName}" 드라마에서 촬영된 실제 장소들을 소개합니다. 드라마의 명장면을 직접 체험할 수 있는 특별한 여행 코스입니다.`,
        rating: 4.7,
        visitTime: '하루 종일',
        admission: '장소별 상이',
        highlights: [
          '드라마 주요 장면 촬영지',
          '등장인물들의 데이트 장소',
          '인상적인 배경이 된 카페',
          '드라마 포스터 촬영 장소'
        ],
        tips: [
          '드라마를 미리 시청하고 방문하면 더욱 의미있는 여행이 됩니다.',
          '촬영지 지도를 미리 확인하여 효율적인 동선을 계획하세요.',
          '현지에서 드라마 OST를 들으며 분위기를 만끽해보세요.',
          '사진 촬영 시 다른 방문객들을 배려해 주세요.'
        ],
        nearbyAttractions: [
          '주변 관광 명소',
          '드라마 테마 카페',
          '전통 시장',
          '문화 체험 공간'
        ],
        transportation: '지하철 및 버스 이용 (장소별 상이)'
      };
    }

    // Default travel data
    const travels: Record<string, any> = {
      '경복궁': {
        name: '경복궁',
        location: '서울특별시 종로구',
        description: '조선 시대의 첫 번째 법궁으로, 한국의 대표적인 궁궐 중 하나입니다.',
        rating: 4.6,
        visitTime: '2-3시간',
        admission: '성인 3,000원',
        highlights: ['근정전', '경회루', '수정전', '국립고궁박물관'],
        tips: [
          '수문장 교대식은 매일 10시, 14시, 15시에 진행됩니다.',
          '한복을 입고 가면 무료 입장이 가능합니다.',
          '가이드 투어를 신청하면 더 자세한 설명을 들을 수 있습니다.'
        ],
        nearbyAttractions: ['청와대 사랑채', '인사동', '북촌 한옥마을'],
        transportation: '지하철 3호선 경복궁역 5번 출구'
      }
    };

    return travels[travelName] || {
      name: travelName,
      location: '위치 정보',
      description: `${travelName}에 대한 자세한 여행 정보입니다.`,
      rating: 4.5,
      visitTime: '1-2시간',
      admission: '입장료 정보',
      highlights: ['주요 명소들'],
      tips: ['여행 팁을 제공합니다.'],
      nearbyAttractions: ['주변 관광지'],
      transportation: '교통 정보'
    };
  };

  const travel = searchTerm ? getTravelData(searchTerm) : null;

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
              <MapPin className="text-red-600 w-8 h-8 mr-3" />
              {searchTerm ? travel?.name : t('cards.travel.title')}
            </CardTitle>
            {searchTerm && (
              <Badge variant="secondary" className="w-fit mt-2">
                검색 결과에서 선택된 여행지
              </Badge>
            )}
          </CardHeader>
          <CardContent>
            {travel ? (
              <div className="space-y-6">
                <div className="bg-red-50 p-6 rounded-lg">
                  <div className="flex justify-between items-start">
                    <div>
                      <h2 className="text-2xl font-bold text-red-600 mb-2">{travel.name}</h2>
                      <p className="text-gray-600 flex items-center mb-2">
                        <MapPin className="w-4 h-4 mr-2" />
                        {travel.location}
                      </p>
                      <p className="text-gray-700">{travel.description}</p>
                    </div>
                    <div className="flex items-center bg-white px-3 py-1 rounded-full">
                      <Star className="w-4 h-4 text-yellow-500 mr-1" />
                      <span className="font-medium">{travel.rating}</span>
                    </div>
                  </div>
                </div>
                
                <div className="grid md:grid-cols-3 gap-4">
                  <div className="flex items-center text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
                    <Clock className="w-4 h-4 mr-2" />
                    <div>
                      <p className="font-medium">방문 시간</p>
                      <p>{travel.visitTime}</p>
                    </div>
                  </div>
                  <div className="flex items-center text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
                    <Camera className="w-4 h-4 mr-2" />
                    <div>
                      <p className="font-medium">입장료</p>
                      <p>{travel.admission}</p>
                    </div>
                  </div>
                  <div className="flex items-center text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
                    <Car className="w-4 h-4 mr-2" />
                    <div>
                      <p className="font-medium">교통</p>
                      <p className="text-xs">{travel.transportation}</p>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h3 className="text-lg font-semibold mb-3 text-red-600">주요 볼거리</h3>
                  <div className="grid md:grid-cols-2 gap-2">
                    {travel.highlights.map((highlight: string, index: number) => (
                      <div key={index} className="flex items-center bg-white border border-gray-200 p-3 rounded-lg">
                        <span className="w-2 h-2 bg-red-400 rounded-full mr-3"></span>
                        {highlight}
                      </div>
                    ))}
                  </div>
                </div>
                
                <div>
                  <h3 className="text-lg font-semibold mb-3 text-red-600">여행 팁</h3>
                  <div className="space-y-2">
                    {travel.tips.map((tip: string, index: number) => (
                      <div key={index} className="flex bg-blue-50 border-l-4 border-blue-400 p-3 rounded-r-lg">
                        <span className="flex-shrink-0 w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-medium mr-3">
                          💡
                        </span>
                        <span className="text-gray-700">{tip}</span>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div>
                  <h3 className="text-lg font-semibold mb-3 text-red-600">주변 관광지</h3>
                  <div className="flex flex-wrap gap-2">
                    {travel.nearbyAttractions.map((attraction: string, index: number) => (
                      <Badge key={index} variant="outline" className="text-sm">
                        {attraction}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div>
                <p className="text-gray-600 mb-6">
                  {t('cards.travel.description')}
                </p>
                
                <div className="text-center py-12 text-gray-500">
                  <p>검색 결과에서 여행지를 선택하면 상세한 정보와 여행 팁을 확인할 수 있습니다.</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
