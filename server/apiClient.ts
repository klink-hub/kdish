import axios, { AxiosResponse } from 'axios';
import { searchCache, recipeCache, dramaCache, travelCache, generateCacheKey } from './cache';

// API Client with streaming support and caching
class APIClient {
  private baseTimeout: number = 10000; // 10 seconds

  constructor() {
    // Configure axios defaults
    axios.defaults.timeout = this.baseTimeout;
    axios.defaults.headers.common['User-Agent'] = 'Korean-Culture-App/1.0';
  }

  // Generic API call with caching and streaming support
  private async makeRequest<T>(
    url: string,
    options: {
      method?: 'GET' | 'POST';
      data?: any;
      headers?: Record<string, string>;
      cacheKey?: string;
      cacheTTL?: number;
      useStream?: boolean;
    } = {}
  ): Promise<T> {
    const {
      method = 'GET',
      data,
      headers = {},
      cacheKey,
      cacheTTL,
      useStream = false
    } = options;

    // Check cache first
    if (cacheKey && searchCache.has(cacheKey)) {
      const cachedResult = searchCache.get<T>(cacheKey);
      if (cachedResult) {
        return cachedResult;
      }
    }

    try {
      // Configure request with streaming if needed
      const config: any = {
        method,
        url,
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
          ...headers
        },
        timeout: this.baseTimeout
      };

      if (data) {
        config.data = data;
      }

      if (useStream) {
        config.responseType = 'stream';
      }

      const response: AxiosResponse<T> = await axios(config);

      // Handle streaming response
      if (useStream && response.data) {
        const streamData = await this.handleStreamResponse(response.data);
        const result = JSON.parse(streamData) as T;
        
        // Cache the result
        if (cacheKey) {
          if (cacheTTL) {
            searchCache.setWithCustomTTL(cacheKey, result, cacheTTL);
          } else {
            searchCache.set(cacheKey, result);
          }
        }
        
        return result;
      }

      // Cache non-streaming response
      if (cacheKey && response.data) {
        if (cacheTTL) {
          searchCache.setWithCustomTTL(cacheKey, response.data, cacheTTL);
        } else {
          searchCache.set(cacheKey, response.data);
        }
      }

      return response.data;
    } catch (error: any) {
      console.error(`API request failed for ${url}:`, error.message);
      throw new Error(`API request failed: ${error.message}`);
    }
  }

  // Handle streaming response
  private async handleStreamResponse(stream: any): Promise<string> {
    return new Promise((resolve, reject) => {
      let data = '';
      
      stream.on('data', (chunk: Buffer) => {
        data += chunk.toString();
      });
      
      stream.on('end', () => {
        resolve(data);
      });
      
      stream.on('error', (error: Error) => {
        reject(error);
      });
    });
  }

  // Search Korean dramas and recipes
  async searchKoreanContent(drama: string, menu: string): Promise<{
    recipes: any[];
    expressions: any[];
    travels: any[];
  }> {
    const cacheKey = generateCacheKey.search(drama, menu);
    
    // For demo purposes, we'll simulate external API calls
    // In production, replace these with actual Korean content APIs
    
    try {
      // Simulate parallel API calls for different content types
      const [recipes, expressions, travels] = await Promise.all([
        this.searchRecipes(menu, drama),
        this.searchDramaExpressions(drama),
        this.searchFilmingLocations(drama)
      ]);

      const result = { recipes, expressions, travels };
      
      // Cache the combined result
      searchCache.setWithCustomTTL(cacheKey, result, 1800); // 30 minutes TTL
      
      return result;
    } catch (error) {
      console.error('Korean content search failed:', error);
      // Return fallback local data
      return this.getFallbackSearchResults(drama, menu);
    }
  }

  // Search recipes with external API simulation
  private async searchRecipes(menu: string, drama: string): Promise<any[]> {
    const cacheKey = generateCacheKey.recipe(`${menu}-${drama}`);
    
    // Simulate API call to Korean recipe database
    // Replace with actual API: Korean Food Foundation, Seoul Tourism, etc.
    const mockApiUrl = 'https://api.example-korean-recipes.com/search';
    
    try {
      // Simulate optimized API call - request only necessary fields
      const requestData = {
        query: menu,
        context: drama,
        fields: ['name', 'description', 'ingredients', 'cookingTime', 'difficulty'],
        format: 'authentic', // Specific format request
        limit: 3
      };

      // In production, uncomment and configure real API
      /*
      const response = await this.makeRequest(mockApiUrl, {
        method: 'POST',
        data: requestData,
        cacheKey,
        cacheTTL: 3600,
        useStream: true
      });
      */

      // Fallback to optimized local generation
      return this.generateOptimizedRecipes(menu, drama);
    } catch (error) {
      return this.generateOptimizedRecipes(menu, drama);
    }
  }

  // Search drama expressions
  private async searchDramaExpressions(drama: string): Promise<any[]> {
    const cacheKey = generateCacheKey.expressions(drama);
    
    try {
      // Simulate API call to Korean language database
      // Replace with actual API: Korean Language Learning APIs, Drama subtitle APIs
      
      return this.generateOptimizedExpressions(drama);
    } catch (error) {
      return this.generateOptimizedExpressions(drama);
    }
  }

  // Search filming locations
  private async searchFilmingLocations(drama: string): Promise<any[]> {
    const cacheKey = generateCacheKey.travel(drama);
    
    try {
      // Simulate API call to Korean tourism database
      // Replace with actual API: Korea Tourism Organization API, Location databases
      
      return this.generateOptimizedTravelData(drama);
    } catch (error) {
      return this.generateOptimizedTravelData(drama);
    }
  }

  // Optimized local data generation (fallback)
  private generateOptimizedRecipes(menu: string, drama: string): any[] {
    return [
      {
        name: `${menu} 레시피`,
        type: 'traditional',
        drama: drama,
        description: `정통 한국식 ${menu} 만드는 방법입니다.`,
        difficulty: 'easy',
        time: '20분',
        authentic: true
      },
      {
        name: `한국식 ${menu}`,
        type: 'authentic',
        drama: drama,
        description: `전통적인 한국 스타일의 ${menu} 요리법입니다.`,
        difficulty: 'medium',
        time: '25분',
        authentic: true
      },
      {
        name: `드라마 속 ${menu} 만들기`,
        type: 'drama-inspired',
        drama: drama,
        description: `"${drama}" 드라마에서 영감을 받은 ${menu} 레시피입니다.`,
        difficulty: 'easy',
        time: '30분',
        authentic: true
      }
    ];
  }

  private generateOptimizedExpressions(drama: string): any[] {
    return [
      {
        expression: `"${drama}" 드라마 속 표현`,
        category: 'drama-specific',
        level: 'intermediate',
        authentic: true,
        usage_context: 'daily_conversation'
      },
      {
        expression: `${drama}에서 나온 한글 표현`,
        category: 'drama-specific',
        level: 'beginner',
        authentic: true,
        usage_context: 'drama_watching'
      },
      {
        expression: `드라마 "${drama}" 명대사`,
        category: 'drama-specific',
        level: 'advanced',
        authentic: true,
        usage_context: 'cultural_reference'
      }
    ];
  }

  private generateOptimizedTravelData(drama: string): any[] {
    return [
      {
        name: `"${drama}" 주요 촬영지`,
        location: '서울 강남구',
        description: `"${drama}" 드라마의 핵심 장면들이 촬영된 대표 장소입니다. 드라마 속 주인공들의 발걸음을 따라가보세요.`,
        rating: 4.8,
        visitTime: '2-3시간',
        admission: '무료',
        highlights: [
          '드라마 명장면 촬영 스팟',
          '주인공 데이트 장소',
          '인상적인 배경 카페',
          '드라마 포스터 촬영지'
        ],
        tips: [
          '드라마를 미리 시청하고 방문하면 더욱 의미있습니다.',
          '촬영지 지도를 미리 확인하여 효율적으로 동선을 계획하세요.',
          '현지에서 드라마 OST를 들으며 분위기를 만끽해보세요.',
          '사진 촬영 시 다른 방문객들을 배려해 주세요.'
        ],
        nearbyAttractions: ['주변 관광 명소', '드라마 테마 카페', '쇼핑몰', '레스토랑'],
        transportation: '지하철 2호선 강남역 3번 출구',
        type: 'filming_location',
        drama: drama,
        category: 'authentic_location',
        verified: true
      },
      {
        name: `${drama} 카페 & 레스토랑 촬영지`,
        location: '서울 홍대 및 강남 일대',
        description: `드라마 "${drama}"에서 등장인물들이 만남을 가졌던 카페와 레스토랑들을 소개합니다.`,
        rating: 4.5,
        visitTime: '1-2시간',
        admission: '음료/식사 주문 시',
        highlights: [
          '드라마 속 카페 인테리어',
          '주인공들의 대화 장면 재현',
          '특별한 메뉴와 음료',
          '드라마 기념품 및 포토존'
        ],
        tips: [
          '카페마다 드라마 관련 특별 메뉴가 있는지 확인해보세요.',
          '인기 장소는 대기시간이 길 수 있으니 여유있게 방문하세요.',
          '드라마 장면과 같은 자리에 앉아 사진을 찍어보세요.',
          '카페 스탬프 투어나 이벤트가 있는지 알아보세요.'
        ],
        nearbyAttractions: ['근처 쇼핑가', '문화 거리', '공원', '전통시장'],
        transportation: '지하철 이용 (지역별 상이)',
        type: 'filming_location',
        drama: drama,
        category: 'dining_location',
        verified: true
      },
      {
        name: `드라마 "${drama}" 로맨틱 스팟`,
        location: '서울 한강 및 주요 공원',
        description: `드라마에서 로맨틱한 장면들이 촬영된 아름다운 장소들을 모았습니다. 커플 여행에 최적화된 코스입니다.`,
        rating: 4.6,
        visitTime: '반나일',
        admission: '무료',
        highlights: [
          '로맨틱한 산책로',
          '야경이 아름다운 전망대',
          '커플 포토존',
          '드라마 명장면 재현 스팟'
        ],
        tips: [
          '일몰 시간에 맞춰 방문하면 더욱 로맨틱합니다.',
          '벤치나 정자에서 잠시 쉬며 드라마 장면을 떠올려보세요.',
          '야간 조명이 켜지는 시간을 확인해보세요.',
          '계절별로 다른 매력을 느낄 수 있습니다.'
        ],
        nearbyAttractions: ['강변 카페', '전망 레스토랑', '문화 공간', '야시장'],
        transportation: '지하철 및 버스 이용',
        type: 'filming_location',
        drama: drama,
        category: 'romantic_location',
        verified: true
      }
    ];
  }

  private getFallbackSearchResults(drama: string, menu: string) {
    return {
      recipes: this.generateOptimizedRecipes(menu, drama),
      expressions: this.generateOptimizedExpressions(drama),
      travels: this.generateOptimizedTravelData(drama)
    };
  }

  // Cache management methods
  getCacheStats() {
    return {
      search: searchCache.getStats(),
      recipe: recipeCache.getStats(),
      drama: dramaCache.getStats(),
      travel: travelCache.getStats()
    };
  }

  clearCache(type?: 'search' | 'recipe' | 'drama' | 'travel') {
    if (type) {
      switch (type) {
        case 'search': searchCache.clear(); break;
        case 'recipe': recipeCache.clear(); break;
        case 'drama': dramaCache.clear(); break;
        case 'travel': travelCache.clear(); break;
      }
    } else {
      searchCache.clear();
      recipeCache.clear();
      dramaCache.clear();
      travelCache.clear();
    }
  }
}

export const apiClient = new APIClient();
export default APIClient;