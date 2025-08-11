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
        format: 'lunchbox', // Specific format request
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
        name: `${menu} 도시락`,
        type: 'lunchbox',
        drama: drama,
        description: `간편하게 싸 가기 좋은 ${menu} 도시락 레시피입니다.`,
        difficulty: 'easy',
        time: '20분',
        authentic: true
      },
      {
        name: `한국식 ${menu} 도시락`,
        type: 'lunchbox',
        drama: drama,
        description: `전통적인 한국 스타일의 ${menu} 도시락입니다.`,
        difficulty: 'medium',
        time: '25분',
        authentic: true
      },
      {
        name: `드라마 속 ${menu} 도시락 레시피`,
        type: 'lunchbox',
        drama: drama,
        description: `"${drama}" 드라마에서 영감을 받은 ${menu} 도시락입니다.`,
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
        location: `"${drama}" 촬영지`,
        type: 'filming_location',
        drama: drama,
        category: 'authentic_location',
        verified: true
      },
      {
        location: `${drama} 드라마 촬영 장소`,
        type: 'filming_location',
        drama: drama,
        category: 'authentic_location',
        verified: true
      },
      {
        location: `드라마 "${drama}" 로케이션`,
        type: 'filming_location',
        drama: drama,
        category: 'authentic_location',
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