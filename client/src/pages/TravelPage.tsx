import { useEffect, useState } from 'react';
import { Navigation } from '@/components/Navigation';
import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MapPin, Camera, Clock, Star, Car } from 'lucide-react';

export default function TravelPage() {
  const { t } = useLanguage();
  const [searchTerm, setSearchTerm] = useState<string>('');

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const search = urlParams.get('search');
    if (search) {
      setSearchTerm(decodeURIComponent(search));
    }
  }, []);

  const getTravelData = (travelName: string) => {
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
      },
      '부산': {
        name: '부산',
        location: '부산광역시',
        description: '대한민국 제2의 도시이자 최대 항구도시로, 해변과 산, 온천이 어우러진 매력적인 관광지입니다.',
        rating: 4.8,
        visitTime: '2-3일',
        admission: '무료 (일부 관광지 유료)',
        highlights: ['해운대 해수욕장', '감천문화마을', '자갈치 시장', '태종대'],
        tips: [
          '해운대는 여름철 매우 붐비니 미리 숙소를 예약하세요.',
          '자갈치 시장에서 신선한 해산물을 맛보세요.',
          '부산의 야경은 황령산 전망대에서 보는 것이 최고입니다.'
        ],
        nearbyAttractions: ['광안리 해수욕장', '동백섬', '센텀시티'],
        transportation: 'KTX, SRT, 비행기 이용 가능'
      },
      '제주도': {
        name: '제주도',
        location: '제주특별자치도',
        description: '한국 최남단의 섬으로, 아름다운 자연경관과 독특한 문화로 유명한 대표 관광지입니다.',
        rating: 4.9,
        visitTime: '3-4일',
        admission: '무료 (일부 관광지 유료)',
        highlights: ['한라산', '성산일출봉', '우도', '천지연폭포'],
        tips: [
          '렌터카 이용이 가장 편리합니다.',
          '흑돼지와 해산물 요리를 꼭 맛보세요.',
          '날씨 변화가 심하니 여벌 옷을 준비하세요.'
        ],
        nearbyAttractions: ['협재 해수욕장', '만장굴', '정방폭포'],
        transportation: '비행기 이용 (제주국제공항)'
      },
      '남산타워': {
        name: '남산타워 (N서울타워)',
        location: '서울특별시 용산구',
        description: '서울의 상징적인 랜드마크로, 서울 전경을 한눈에 볼 수 있는 전망대입니다.',
        rating: 4.4,
        visitTime: '1-2시간',
        admission: '전망대 성인 16,000원',
        highlights: ['서울 전망', '사랑의 자물쇠', '테디베어박물관', '레스토랑'],
        tips: [
          '일몰 시간에 방문하면 낮과 밤 경치를 모두 볼 수 있습니다.',
          '케이블카를 이용하면 편리합니다.',
          '연인들의 데이트 코스로 인기가 많습니다.'
        ],
        nearbyAttractions: ['남산공원', '명동', '동대문'],
        transportation: '지하철 4호선 명동역에서 남산 순환버스 이용'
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
