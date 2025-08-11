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
      },
      'N서울타워': {
        name: 'N서울타워',
        location: '서울특별시 용산구 남산공원길',
        description: '서울의 상징적인 랜드마크로, 도심 전체를 내려다볼 수 있는 전망대입니다.',
        rating: 4.3,
        visitTime: '2-3시간',
        admission: '전망대 성인 16,000원',
        highlights: ['360도 전망대', '디지털 전망대', '사랑의 자물쇠', '야경 명소'],
        tips: [
          '일몰 시간에 맞춰 방문하면 낮과 밤 풍경을 모두 볼 수 있습니다.',
          '케이블카와 버스 두 가지 방법으로 올라갈 수 있습니다.',
          '레스토랑에서 식사하면서 야경을 감상할 수 있습니다.',
          '맑은 날에는 한강과 강남까지 한눈에 볼 수 있습니다.'
        ],
        nearbyAttractions: ['명동', '남대문시장', '남산한옥마을', '국립극장'],
        transportation: '지하철 4호선 명동역에서 남산 순환버스 이용'
      },
      '부산 해운대': {
        name: '부산 해운대 해수욕장',
        location: '부산광역시 해운대구',
        description: '한국 최고의 해수욕장으로, 아름다운 해변과 다양한 액티비티를 즐길 수 있습니다.',
        rating: 4.4,
        visitTime: '반나절-하루',
        admission: '무료',
        highlights: ['백사장', '해수욕', '수상스포츠', '해운대 마린시티'],
        tips: [
          '여름철에는 매우 붐비므로 이른 시간에 방문하세요.',
          '해변가 카페에서 바다를 보며 커피를 즐겨보세요.',
          '일출과 일몰 모두 아름다운 곳입니다.',
          '주변에 맛있는 해산물 요리 레스토랑이 많습니다.'
        ],
        nearbyAttractions: ['동백섬', '누리마루 APEC하우스', '부산 아쿠아리움', '센텀시티'],
        transportation: '지하철 2호선 해운대역 3번 출구'
      },
      '제주도 성산일출봉': {
        name: '성산일출봉',
        location: '제주특별자치도 서귀포시 성산읍',
        description: 'UNESCO 세계자연유산으로 지정된 화산 분화구로, 일출 명소로 유명합니다.',
        rating: 4.7,
        visitTime: '1-2시간',
        admission: '성인 5,000원',
        highlights: ['일출 전망', '화산 분화구', '해녀 공연', 'UNESCO 세계유산'],
        tips: [
          '일출을 보려면 새벽 5시경에 도착해야 합니다.',
          '등반로는 잘 정비되어 있어 누구나 오를 수 있습니다.',
          '해녀 공연은 날씨에 따라 취소될 수 있습니다.',
          '주차장에서 정상까지 약 30분 소요됩니다.'
        ],
        nearbyAttractions: ['우도', '성산포항', '섭지코지', '만장굴'],
        transportation: '제주공항에서 차로 1시간, 버스 101번 이용'
      },
      '경주 불국사': {
        name: '불국사',
        location: '경상북도 경주시 진현동',
        description: '신라 불교 문화의 정수를 보여주는 대표적인 사찰로, UNESCO 세계문화유산입니다.',
        rating: 4.5,
        visitTime: '1-2시간',
        admission: '성인 6,000원',
        highlights: ['다보탑', '석가탑', '청운교', '대웅전'],
        tips: [
          '석굴암과 함께 관람하면 더욱 의미있는 여행이 됩니다.',
          '가을 단풍철이 가장 아름답습니다.',
          '템플스테이 프로그램도 운영하고 있습니다.',
          '문화해설사의 설명을 들으면 더 깊이 이해할 수 있습니다.'
        ],
        nearbyAttractions: ['석굴암', '토함산', '경주 국립박물관', '첨성대'],
        transportation: 'KTX 신경주역에서 버스 10-1번 이용'
      }
    };

    // 기본 여행지 정보 생성
    const generateDefaultTravel = (name: string) => {
      const cleanName = name.replace('촬영지', '').replace('드라마', '').replace('로케이션', '').replace('"', '').trim();
      
      return {
        name: cleanName,
        location: '서울 및 수도권',
        description: `${cleanName}은/는 한국의 아름다운 관광명소로, 특별한 경험을 제공하는 곳입니다.`,
        rating: 4.2,
        visitTime: '1-2시간',
        admission: '무료 또는 유료 (현장 확인)',
        highlights: [
          '아름다운 풍경',
          '포토존',
          '문화 체험',
          '현지 맛집'
        ],
        tips: [
          '방문 전 운영시간을 확인하세요.',
          '대중교통 이용을 권장합니다.',
          '날씨에 따라 풍경이 달라지니 맑은 날 방문하세요.',
          '주변 맛집도 함께 둘러보세요.'
        ],
        nearbyAttractions: [
          '주변 관광명소',
          '전통시장',
          '카페거리',
          '문화시설'
        ],
        transportation: '지하철 및 버스 이용 가능 (세부 정보는 현장 확인)'
      };
    };

    return travels[travelName] || generateDefaultTravel(travelName);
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
