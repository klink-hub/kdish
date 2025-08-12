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
      // Check if this is a predefined Korean recipe first for faster response
      console.log(`🔍 Fast path check: Looking for predefined recipes for "${menu}"`);
      const predefinedRecipes = this.getKoreanRecipes(menu, drama);
      console.log(`🔍 Fast path result:`, predefinedRecipes?.length || 0, 'recipes found');
      console.log(`🔍 Debug - Menu exact match: "${menu}", Available keys:`, Object.keys(this.getRecipeDatabase()).slice(0, 10));
      
      if (predefinedRecipes && predefinedRecipes.length > 0) {
        console.log(`⚡ Fast path activated: Found ${predefinedRecipes.length} predefined recipes for "${menu}", skipping AI calls`);
        // For predefined recipes, use simpler expressions to avoid slow Gemini calls
        const result = {
          recipes: predefinedRecipes,
          expressions: this.generateOptimizedExpressions(drama),
          travels: this.generateOptimizedTravelData(drama)
        };
        
        searchCache.setWithCustomTTL(cacheKey, result, 1800);
        return result;
      }

      // For new menus, use full AI generation
      console.log(`🤖 Full AI path: Generating all content for new menu "${menu}"`);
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
      return await this.getFallbackSearchResults(drama, menu);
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

      // This point should only be reached for NEW menus not in predefined database
      console.log(`🤖 AI Recipe Generation: Creating new recipes for "${menu}" (not in predefined database)`);
      
      // Try AI generation for new menu items (pure Korean recipes, no drama connection)
      try {
        const aiRecipes = await this.generateAIRecipes(menu, ""); // Pass empty drama to get pure recipes
        if (aiRecipes.length > 0) {
          console.log(`✅ Generated ${aiRecipes.length} pure Korean recipes for: "${menu}"`);
          return aiRecipes;
        }
      } catch (error) {
        console.log(`⚠️ AI generation failed for "${menu}", using fallback`);
      }

      // Final fallback for unknown menus
      return this.generateOptimizedRecipes(menu, drama);
    } catch (error) {
      return this.generateOptimizedRecipes(menu, drama);
    }
  }

  // Search drama expressions using Gemini API
  private async searchDramaExpressions(drama: string): Promise<any[]> {
    const cacheKey = generateCacheKey.expressions(drama);
    
    try {
      // Try Gemini AI only once for authentic expressions
      const { generateKoreanExpressions } = await import('./gemini');
      console.log(`🤖 Calling Gemini API for expressions in "${drama}"`);
      
      const aiExpressions = await generateKoreanExpressions(drama);
      if (aiExpressions && aiExpressions.length > 0) {
        console.log(`✅ Gemini generated ${aiExpressions.length} expressions for "${drama}"`);
        return aiExpressions;
      }
      
      // Only fallback if AI completely fails
      console.log(`⚠️ No AI expressions generated, using fallback for "${drama}"`);
      return this.generateOptimizedExpressions(drama);
    } catch (error) {
      console.error(`❌ Gemini expressions failed for "${drama}":`, error);
      console.log(`⚠️ Using fallback expressions for "${drama}"`);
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

  // Direct Korean recipe lookup
  private getKoreanRecipes(menu: string, drama: string): any[] {
    const recipeDatabase: Record<string, any[]> = {
      '라면': [
        {
          name: '신라면 끓이기',
          type: 'instant',
          drama: drama,
          description: '한국의 대표 인스턴트 라면인 신라면을 맛있게 끓이는 방법입니다.',
          difficulty: 'easy',
          time: '5분',
          authentic: true,
          ingredients: ['신라면 1개', '물 550ml', '파 1대', '계란 1개']
        },
        {
          name: '치즈라면',
          type: 'fusion',
          drama: drama,
          description: '라면에 치즈를 넣어 더욱 부드럽고 맛있게 만든 한국식 치즈라면입니다.',
          difficulty: 'easy',
          time: '7분',
          authentic: true,
          ingredients: ['라면 1개', '슬라이스 치즈 2장', '김치', '파']
        },
        {
          name: '드라마 속 라면',
          type: 'drama-inspired',
          drama: drama,
          description: `"${drama}" 드라마에서 주인공들이 먹었던 그 라면을 재현해보세요.`,
          difficulty: 'easy',
          time: '6분',
          authentic: true,
          ingredients: ['라면 1개', '계란', '김', '참기름']
        }
      ],
      '떡볶이': [
        {
          name: '전통 떡볶이',
          type: 'traditional',
          drama: drama,
          description: '고추장 베이스의 전통적인 한국 떡볶이 레시피입니다.',
          difficulty: 'medium',
          time: '25분',
          authentic: true,
          ingredients: ['떡 300g', '고추장 3큰술', '설탕 1큰술', '어묵', '양파', '대파']
        },
        {
          name: '로제 떡볶이',
          type: 'modern',
          drama: drama,
          description: '크림과 토마토소스가 들어간 부드러운 로제 떡볶이입니다.',
          difficulty: 'medium',
          time: '20분',
          authentic: true,
          ingredients: ['떡 300g', '토마토소스', '생크림', '양파', '마늘', '베이컨']
        },
        {
          name: '치즈 떡볶이',
          type: 'popular',
          drama: drama,
          description: '모짜렐라 치즈가 듬뿍 들어간 인기 떡볶이 레시피입니다.',
          difficulty: 'easy',
          time: '15분',
          authentic: true,
          ingredients: ['떡 300g', '고추장', '모짜렐라 치즈', '어묵', '파']
        }
      ],
      '김치찌개': [
        {
          name: '돼지고기 김치찌개',
          type: 'traditional',
          drama: drama,
          description: '돼지고기와 잘 익은 김치로 만든 진짜 한국 김치찌개입니다.',
          difficulty: 'medium',
          time: '30분',
          authentic: true,
          ingredients: ['돼지고기 200g', '김치 300g', '두부', '양파', '마늘', '고춧가루']
        },
        {
          name: '참치 김치찌개',
          type: 'popular',
          drama: drama,
          description: '참치캔을 넣어 더욱 감칠맛 나는 김치찌개입니다.',
          difficulty: 'easy',
          time: '20분',
          authentic: true,
          ingredients: ['참치캔 1개', '김치 250g', '두부', '대파', '마늘']
        },
        {
          name: '해물 김치찌개',
          type: 'seafood',
          drama: drama,
          description: '새우, 오징어 등 해물이 들어간 시원한 김치찌개입니다.',
          difficulty: 'medium',
          time: '35분',
          authentic: true,
          ingredients: ['김치 300g', '새우', '오징어', '조개', '두부', '미나리']
        }
      ],
      '비빔밥': [
        {
          name: '전주 비빔밥',
          type: 'traditional',
          drama: drama,
          description: '전주 지역 전통 방식의 정통 비빔밥입니다.',
          difficulty: 'hard',
          time: '45분',
          authentic: true,
          ingredients: ['밥', '고사리', '도라지', '시금치', '당근', '콩나물', '고추장', '참기름']
        },
        {
          name: '야채 비빔밥',
          type: 'healthy',
          drama: drama,
          description: '신선한 야채들로 만든 건강한 비빔밥입니다.',
          difficulty: 'medium',
          time: '25분',
          authentic: true,
          ingredients: ['현미밥', '상추', '오이', '당근', '양배추', '참기름', '간장']
        },
        {
          name: '돌솥 비빔밥',
          type: 'restaurant-style',
          drama: drama,
          description: '뜨거운 돌솥에 지은 고소한 누룽지 비빔밥입니다.',
          difficulty: 'medium',
          time: '40분',
          authentic: true,
          ingredients: ['밥', '각종 나물', '계란후라이', '고추장', '참기름', '김']
        }
      ],
      '불고기': [
        {
          name: '서울식 불고기',
          type: 'traditional',
          drama: drama,
          description: '달콤한 양념에 재운 전통 서울식 불고기입니다.',
          difficulty: 'medium',
          time: '40분',
          authentic: true,
          ingredients: ['소고기 300g', '양파', '배', '간장', '설탕', '마늘', '참기름']
        },
        {
          name: '언양식 불고기',
          type: 'regional',
          drama: drama,
          description: '울산 언양 지역의 특색있는 불고기 요리법입니다.',
          difficulty: 'medium',
          time: '35분',
          authentic: true,
          ingredients: ['소고기', '간장', '마늘', '양파', '당근', '버섯']
        },
        {
          name: '닭불고기',
          type: 'chicken',
          drama: drama,
          description: '닭고기로 만든 부드럽고 담백한 불고기입니다.',
          difficulty: 'easy',
          time: '25분',
          authentic: true,
          ingredients: ['닭고기', '간장', '고추장', '마늘', '생강', '양파']
        }
      ],
      '김밥': [
        {
          name: '기본김밥',
          type: 'basic',
          drama: drama,
          description: '김, 계란말이, 당근채, 단무지로 만든 정통 기본 김밥입니다.',
          difficulty: 'easy',
          time: '20분',
          authentic: true,
          ingredients: ['김', '계란말이', '당근채', '단무지']
        },
        {
          name: '참치김밥',
          type: 'popular',
          drama: drama,
          description: '기본 김밥에 참치와 마요네즈를 넣은 김밥입니다.',
          difficulty: 'easy',
          time: '25분',
          authentic: true,
          ingredients: ['김', '계란말이', '당근채', '단무지', '참치', '마요네즈']
        },
        {
          name: '야채김밥',
          type: 'healthy',
          drama: drama,
          description: '기본 김밥에 시금치와 우엉을 추가한 야채 김밥입니다.',
          difficulty: 'easy',
          time: '25분',
          authentic: true,
          ingredients: ['김', '계란말이', '당근채', '단무지', '시금치', '우엉']
        }
      ],
      '치킨': [
        {
          name: '양념치킨',
          type: 'popular',
          drama: drama,
          description: '달콤매콤한 양념이 일품인 한국식 양념치킨입니다.',
          difficulty: 'medium',
          time: '45분',
          authentic: true,
          ingredients: ['닭', '고추장', '간장', '설탕', '마늘', '생강', '물엿']
        },
        {
          name: '후라이드치킨',
          type: 'classic',
          drama: drama,
          description: '바삭하고 고소한 전통 후라이드치킨입니다.',
          difficulty: 'medium',
          time: '40분',
          authentic: true,
          ingredients: ['닭', '밀가루', '전분', '소금', '후추', '기름']
        },
        {
          name: '간장치킨',
          type: 'soy',
          drama: drama,
          description: '간장 베이스의 달콤한 간장치킨입니다.',
          difficulty: 'medium',
          time: '50분',
          authentic: true,
          ingredients: ['닭', '간장', '설탕', '마늘', '생강', '대파', '깨']
        }
      ],
      '삼겹살': [
        {
          name: '구운 삼겹살',
          type: 'grilled',
          drama: drama,
          description: '한국인이 가장 사랑하는 구운 삼겹살입니다.',
          difficulty: 'easy',
          time: '20분',
          authentic: true,
          ingredients: ['삼겹살', '소금', '후추', '상추', '쌈장', '마늘']
        },
        {
          name: '김치삼겹살',
          type: 'kimchi',
          drama: drama,
          description: '김치와 함께 볶은 김치삼겹살입니다.',
          difficulty: 'easy',
          time: '25분',
          authentic: true,
          ingredients: ['삼겹살', '김치', '양파', '대파', '고춧가루', '참기름']
        },
        {
          name: '제육볶음',
          type: 'spicy',
          drama: drama,
          description: '매콤달콤한 제육볶음입니다.',
          difficulty: 'medium',
          time: '30분',
          authentic: true,
          ingredients: ['돼지고기', '고추장', '간장', '설탕', '양파', '대파', '마늘']
        }
      ],
      '냉면': [
        {
          name: '물냉면',
          type: 'traditional',
          drama: drama,
          description: '시원한 육수와 쫄깃한 메밀면의 정통 물냉면입니다.',
          difficulty: 'medium',
          time: '40분',
          authentic: true,
          ingredients: ['냉면 사리', '냉면 육수', '오이', '배', '삶은 달걀', '소고기 편육', '식초', '겨자']
        },
        {
          name: '비빔냉면',
          type: 'spicy',
          drama: drama,
          description: '매콤달콤한 양념에 비빈 비빔냉면입니다.',
          difficulty: 'medium',
          time: '30분',
          authentic: true,
          ingredients: ['냉면 사리', '고추장', '식초', '설탕', '오이', '배', '삶은 달걀', '참기름']
        },
        {
          name: '함흥냉면',
          type: 'regional',
          drama: drama,
          description: '감자 전분으로 만든 쫄깃한 함흥 냉면입니다.',
          difficulty: 'medium',
          time: '35분',
          authentic: true,
          ingredients: ['함흥냉면 사리', '회', '오이', '배', '무', '고추장', '식초', '마늘']
        }
      ],
      // 개별 메뉴 키워드 추가 (사용자가 구체적인 이름으로 검색할 때)
      '함흥냉면': [
        {
          name: '함흥냉면',
          type: 'regional',
          drama: drama,
          description: '감자 전분으로 만든 쫄깃한 함흥 냉면입니다.',
          difficulty: 'medium',
          time: '35분',
          authentic: true,
          ingredients: ['함흥냉면 사리', '회', '오이', '배', '무', '고추장', '식초', '마늘']
        }
      ],
      '물냉면': [
        {
          name: '물냉면',
          type: 'traditional',
          drama: drama,
          description: '시원한 육수와 쫄깃한 메밀면의 정통 물냉면입니다.',
          difficulty: 'medium',
          time: '40분',
          authentic: true,
          ingredients: ['냉면 사리', '냉면 육수', '오이', '배', '삶은 달걀', '소고기 편육', '식초', '겨자']
        }
      ],
      '비빔냉면': [
        {
          name: '비빔냉면',
          type: 'spicy',
          drama: drama,
          description: '매콤달콤한 양념에 비빈 비빔냉면입니다.',
          difficulty: 'medium',
          time: '30분',
          authentic: true,
          ingredients: ['냉면 사리', '고추장', '식초', '설탕', '오이', '배', '삶은 달걀', '참기름']
        }
      ],
      '기본김밥': [
        {
          name: '기본김밥',
          type: 'basic',
          drama: drama,
          description: '김, 계란말이, 당근채, 단무지로 만든 정통 기본 김밥입니다.',
          difficulty: 'easy',
          time: '20분',
          authentic: true,
          ingredients: ['김', '계란말이', '당근채', '단무지']
        }
      ],
      '참치김밥': [
        {
          name: '참치김밥',
          type: 'popular',
          drama: drama,
          description: '기본 김밥에 참치와 마요네즈를 넣은 김밥입니다.',
          difficulty: 'easy',
          time: '25분',
          authentic: true,
          ingredients: ['김', '계란말이', '당근채', '단무지', '참치', '마요네즈']
        }
      ],
      '야채김밥': [
        {
          name: '야채김밥',
          type: 'healthy',
          drama: drama,
          description: '기본 김밥에 시금치와 우엉을 추가한 야채 김밥입니다.',
          difficulty: 'easy',
          time: '25분',
          authentic: true,
          ingredients: ['김', '계란말이', '당근채', '단무지', '시금치', '우엉']
        }
      ]
    };

    // Return predefined Korean recipes directly
    return recipeDatabase[menu] || [];
  }

  // Helper method to get recipe database keys for debugging
  private getRecipeDatabase(): Record<string, any[]> {
    return {
      '라면': [],
      '떡볶이': [],
      '김치찌개': [],
      '비빔밥': [],
      '불고기': [],
      '김밥': [],
      '치킨': [],
      '삼겹살': [],
      '냉면': [],
      '함흥냉면': [],
      '물냉면': [],
      '비빔냉면': [],
      '기본김밥': [],
      '참치김밥': [],
      '야채김밥': []
    };
  }

  // Optimized local data generation (fallback)
  private async generateOptimizedRecipes(menu: string, drama: string): Promise<any[]> {
    console.log(`🍳 Generating optimized recipes for menu: "${menu}", drama: "${drama}"`);
    
    // 1. 먼저 저장된 AI 레시피 확인
    try {
      const { storage } = await import('./storage');
      const savedRecipes = await storage.getAIRecipesByMenu(menu);
      
      if (savedRecipes.length > 0) {
        console.log(`✅ Found ${savedRecipes.length} saved AI recipes for "${menu}"`);
        return savedRecipes.map(recipe => ({
          name: recipe.recipeName,
          type: recipe.type,
          description: recipe.description,
          difficulty: recipe.difficulty,
          time: recipe.time,
          ingredients: recipe.ingredients,
          authentic: recipe.authentic
        }));
      }
    } catch (error) {
      console.log(`⚠️ Failed to check saved recipes: ${error}`);
    }
    
    // 3. 저장된 AI 레시피도 없으면 새로 AI 생성
    console.log(`🤖 Generating AI recipes for new menu: "${menu}"`);
    const aiRecipes = await this.generateAIRecipes(menu, drama);
    if (aiRecipes && aiRecipes.length > 0) {
      console.log(`✅ Successfully generated ${aiRecipes.length} AI recipes for "${menu}"`);
      
      // AI 생성 레시피를 데이터베이스에 저장
      try {
        console.log(`💾 Attempting to save ${aiRecipes.length} AI recipes for "${menu}"`);
        const { storage } = await import('./storage');
        const recipesToSave = aiRecipes.map(recipe => ({
          menuName: menu,
          recipeName: recipe.name,
          type: recipe.type,
          description: recipe.description,
          difficulty: recipe.difficulty,
          time: recipe.time,
          ingredients: recipe.ingredients,
          authentic: recipe.authentic || true
        }));
        
        console.log(`💾 Saving recipes:`, recipesToSave);
        const savedRecipes = await storage.saveAIRecipes(recipesToSave);
        console.log(`✅ Successfully saved ${savedRecipes.length} AI recipes to database for "${menu}"`);
      } catch (error) {
        console.error(`❌ Failed to save AI recipes to database:`, error);
      }
      
      return aiRecipes;
    }

    // 최후 기본 템플릿 (AI 생성도 실패한 경우)
    console.log(`⚠️ Using fallback default template for "${menu}"`);
    return [
      {
        name: `${menu} 기본 레시피`,
        type: 'traditional',
        drama: drama,
        description: `정통 한국식 ${menu} 만드는 방법입니다.`,
        difficulty: 'medium',
        time: '30분',
        authentic: true,
        ingredients: [`${menu} 주재료`, `${menu} 전용 양념`, `${menu} 특화 부재료`]
      },
      {
        name: `간편한 ${menu}`,
        type: 'easy',
        drama: drama,
        description: `집에서 쉽게 만들 수 있는 ${menu} 레시피입니다.`,
        difficulty: 'easy',
        time: '20분',
        authentic: true,
        ingredients: [`${menu} 간편 재료`, `${menu} 기본 양념`]
      },
      {
        name: `특별한 ${menu}`,
        type: 'special',
        drama: drama,
        description: `"${drama}" 드라마에서 영감을 받은 특별한 ${menu} 레시피입니다.`,
        difficulty: 'medium',
        time: '35분',
        authentic: true,
        ingredients: [`${menu} 특별한 재료`, `${menu} 드라마 스타일 양념`]
      }
    ];
  }

  // AI-powered dynamic recipe generation using Gemini API
  private async generateAIRecipes(menu: string, drama: string): Promise<any[]> {
    try {
      // Import Gemini functions dynamically
      const { generateKoreanRecipes } = await import('./gemini');
      
      console.log(`🤖 Calling Gemini API for "${menu}" in "${drama}"`);
      const aiRecipes = await generateKoreanRecipes(menu, drama);
      
      if (aiRecipes && aiRecipes.length > 0) {
        console.log(`✅ Gemini generated ${aiRecipes.length} recipes for "${menu}"`);
        return aiRecipes;
      }
    } catch (error) {
      console.error(`❌ Gemini API failed for "${menu}":`, error);
    }

    // Fallback to template if Gemini fails
    console.log(`⚠️ Using fallback template for "${menu}"`);
    const recipes = [
      {
        name: `${menu} 클래식 버전`,
        type: 'classic',
        drama: drama,
        description: `드라마 "${drama}"에서 영감을 받은 전통적인 ${menu} 레시피입니다.`,
        difficulty: this.getRandomDifficulty(),
        time: this.getRandomCookingTime(),
        authentic: true,
        ingredients: this.generateDynamicIngredients(menu)
      },
      {
        name: `${menu} 모던 스타일`,
        type: 'modern',
        drama: drama,
        description: `현대적으로 재해석된 ${menu} 요리법으로, 집에서 쉽게 만들 수 있습니다.`,
        difficulty: this.getRandomDifficulty(),
        time: this.getRandomCookingTime(),
        authentic: true,
        ingredients: this.generateDynamicIngredients(menu)
      },
      {
        name: `${menu} 특별 레시피`,
        type: 'special',
        drama: drama,
        description: `"${drama}" 드라마 팬들을 위한 특별한 ${menu} 레시피입니다.`,
        difficulty: this.getRandomDifficulty(),
        time: this.getRandomCookingTime(),
        authentic: true,
        ingredients: this.generateDynamicIngredients(menu)
      }
    ];

    return recipes;
  }

  private getRandomDifficulty(): string {
    const difficulties = ['easy', 'medium', 'hard'];
    return difficulties[Math.floor(Math.random() * difficulties.length)];
  }

  private getRandomCookingTime(): string {
    const times = ['15분', '20분', '25분', '30분', '35분', '40분', '45분'];
    return times[Math.floor(Math.random() * times.length)];
  }

  private generateDynamicIngredients(menu: string): string[] {
    const baseIngredients = ['소금', '후추', '참기름', '마늘', '양파'];
    const menuSpecificIngredients: Record<string, string[]> = {
      '라면': ['라면', '계란', '파', '김치'],
      '떡볶이': ['떡', '고추장', '어묵', '대파'],
      '김치찌개': ['김치', '돼지고기', '두부', '고춧가루'],
      '비빔밥': ['밥', '시금치', '당근', '콩나물', '고추장'],
      '불고기': ['소고기', '간장', '설탕', '배', '당근'],
      '김밥': ['김', '밥', '단무지', '당근', '계란'],
      '치킨': ['닭', '간장', '고추장', '생강'],
      '삼겹살': ['삼겹살', '상추', '쌈장', '마늘'],
      '피자': ['밀가루', '토마토소스', '치즈', '토핑'],
      '햄버거': ['번', '패티', '양상추', '토마토'],
      '파스타': ['면', '토마토소스', '치즈', '바질'],
      '초밥': ['밥', '생선', '와사비', '간장'],
      '카레': ['고기', '카레가루', '감자', '당근', '양파']
    };

    const specific = menuSpecificIngredients[menu] || [menu, '기본 재료'];
    return [...specific, ...baseIngredients.slice(0, 3)];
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

  private async getFallbackSearchResults(drama: string, menu: string) {
    return {
      recipes: await this.generateOptimizedRecipes(menu, drama),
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