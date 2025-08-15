import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { PromptTemplate } from "@langchain/core/prompts";
import { StringOutputParser } from "@langchain/core/output_parsers";
import { RunnableSequence } from "@langchain/core/runnables";
import * as fs from "fs";

// Initialize Google Gemini model with LangChain
const model = new ChatGoogleGenerativeAI({
  model: "gemini-2.5-pro",
  temperature: 0.3,
  apiKey: process.env.GEMINI_API_KEY,
});

// Korean Recipe Generation Chain
const koreanRecipePrompt = PromptTemplate.fromTemplate(`
당신은 한국 요리 전문가입니다. 주어진 드라마와 메뉴를 바탕으로 정통 한식 레시피를 생성해주세요.

드라마: {drama}
메뉴: {menu}

다음 형식으로 응답해주세요:
{{
  "name": "요리 이름",
  "type": "요리 종류 (traditional/modern/fusion)",
  "drama": "{drama}",
  "description": "요리에 대한 자연스럽고 따뜻한 설명 (드라마 속 장면과 연결)",
  "difficulty": "난이도 (easy/medium/hard)",
  "time": "조리 시간",
  "authentic": true,
  "ingredients": ["정확한 한국 재료명과 분량", "예: 김치 300g (잘 익은 것)", "돼지고기 200g (목살)"],
  "instructions": ["자연스러운 말투의 상세한 조리법", "팁과 주의사항 포함", "가족이 가르쳐주는 방식으로"],
  "drama_connection": "드라마 '{drama}'의 특정 장면이나 캐릭터와 연결된 스토리텔링",
  "cultural_significance": "이 요리가 한국 가정과 문화에서 갖는 의미와 언제 먹는지",
  "cooking_tips": ["할머니의 비법이나 요리 노하우", "맛을 더 좋게 하는 팁", "실패하지 않는 방법"],
  "serving_suggestions": "어떤 반찬과 함께 먹으면 좋은지, 언제 먹는 음식인지"
}}

조건:
1. 정통 한국 가정식 요리법을 기반으로 자연스럽게 작성
2. 드라마 '{drama}'의 감동적인 장면이나 캐릭터의 이야기와 연결
3. 재료는 정확한 한국어 명칭과 구체적인 분량 포함
4. 조리법은 할머니가 손녀에게 가르쳐주는 듯한 친근한 말투
5. 문화적 배경과 언제, 왜 이 음식을 먹는지 설명
6. 한국 사람이라면 누구나 공감할 수 있는 추억과 감정 포함
7. JSON 형식으로만 응답
`);

// Image Analysis Chain for Korean Food
const imageAnalysisPrompt = PromptTemplate.fromTemplate(`
이미지를 분석하여 한식 메뉴를 식별해주세요.

분석 요청:
1. 이미지에서 보이는 음식이 한식인지 확인
2. 구체적인 메뉴명 식별 (예: 김치찌개, 불고기, 비빔밥)
3. 한식이 아닌 경우 가장 유사한 한식 메뉴 추천

응답 형식: 메뉴명만 간단히 반환 (예: "김치찌개")

주의사항:
- 한국 음식명으로만 응답
- 불확실한 경우 일반적인 한식 메뉴 중에서 선택
- 영어나 다른 언어 사용 금지
`);

// Korean Expressions Generation Chain
const koreanExpressionsPrompt = PromptTemplate.fromTemplate(`
드라마 "{drama}"와 음식 "{menu}"와 관련된 실용적인 한국어 표현들을 생성해주세요.

다음 형식의 JSON 배열로 응답해주세요:
[
  {{
    "korean": "자연스러운 한국어 표현",
    "meaning": "영어 의미",
    "pronunciation": "정확한 발음 (로마자)",
    "category": "상황별 카테고리",
    "level": "난이도 (beginner/intermediate/advanced)",
    "authentic": true,
    "usage_context": "실제로 이 표현을 쓰는 자연스러운 상황",
    "drama_connection": "드라마 '{drama}'의 구체적인 장면이나 대사와 연결",
    "cultural_meaning": "이 표현이 담고 있는 한국적 정서나 문화적 뉘앙스",
    "example_situation": "일상에서 실제로 사용하는 구체적인 예시",
    "food_connection": "'{menu}' 음식과 관련된 자연스러운 연결점"
  }}
]

요구사항:
1. 드라마 '{drama}'의 감동적인 장면과 자연스럽게 연결되는 표현
2. '{menu}' 음식을 먹거나 만들 때 실제로 사용하는 한국어 표현
3. 한국 사람이라면 누구나 공감하고 자주 사용하는 자연스러운 표현
4. 각 표현에 담긴 한국적 정서와 문화적 의미 설명
5. 8개의 다양한 표현 생성 (가족, 친구, 연인 등 다양한 관계)
6. 표현 속에 담긴 따뜻함과 정을 포함
`);

// Korean Travel Destinations Generation Chain
const koreanTravelPrompt = PromptTemplate.fromTemplate(`
드라마 "{drama}"와 음식 "{menu}"와 관련된 한국 여행지 정보를 생성해주세요.

다음 형식의 JSON 배열로 응답해주세요:
[
  {{
    "name": "여행지 이름",
    "location": "구체적인 위치 (시/구/동)",
    "description": "자연스럽고 따뜻한 여행지 설명",
    "rating": 4.5,
    "visitTime": "권장 방문 시간",
    "admission": "입장료 정보",
    "highlights": ["주요 볼거리 1", "주요 볼거리 2", "주요 볼거리 3"],
    "tips": ["실용적인 여행 팁 1", "현지인 추천 팁 2", "숨겨진 명소 팁 3"],
    "nearbyAttractions": ["주변 관광지 1", "맛집 정보", "쇼핑 장소"],
    "transportation": "교통편 정보",
    "type": "여행지 유형 (filming_location/cultural_site/food_district)",
    "drama": "{drama}",
    "category": "카테고리 (authentic_location/cultural_experience/food_tour)",
    "verified": true,
    "drama_connection": "드라마 '{drama}'의 구체적인 장면이나 스토리와 연결",
    "cultural_significance": "이 장소가 한국 문화에서 갖는 의미",
    "food_connection": "'{menu}' 음식과 이 장소의 자연스러운 연결점",
    "best_season": "방문하기 가장 좋은 계절과 이유",
    "local_specialties": ["이 지역 특산품이나 유명 음식"]
  }}
]

요구사항:
1. 드라마 '{drama}'의 실제 촬영지나 드라마 분위기와 어울리는 한국 명소
2. '{menu}' 음식을 맛볼 수 있거나 관련된 문화 체험이 가능한 장소
3. 실제 존재하는 한국의 관광지, 문화 유적지, 음식 거리 등
4. 각 장소의 독특한 매력과 방문 가치 설명
5. 실용적이고 현지인만 아는 팁 포함
6. 3개의 다양한 여행지 생성 (촬영지/문화 체험/음식 투어)
7. 계절별 추천과 현실적인 교통편 정보
`);

// Create chains
const recipeChain = RunnableSequence.from([
  koreanRecipePrompt,
  model,
  new StringOutputParser(),
]);

const imageAnalysisChain = RunnableSequence.from([
  imageAnalysisPrompt,
  model,
  new StringOutputParser(),
]);

const expressionsChain = RunnableSequence.from([
  koreanExpressionsPrompt,
  model,
  new StringOutputParser(),
]);

const travelChain = RunnableSequence.from([
  koreanTravelPrompt,
  model,
  new StringOutputParser(),
]);

// Main LangChain-powered Korean Recipe Service
export class LangChainKoreanRecipeService {
  
  // Generate Korean recipe using LangChain
  async generateKoreanRecipe(drama: string, menu: string) {
    try {
      console.log(`🔗 LangChain: Generating Korean recipe for "${drama}" - "${menu}"`);
      
      const result = await recipeChain.invoke({
        drama: drama,
        menu: menu
      });

      const recipe = JSON.parse(result);
      console.log(`✅ LangChain: Generated recipe "${recipe.name}"`);
      
      return recipe;
    } catch (error) {
      console.error('❌ LangChain recipe generation failed:', error);
      throw new Error(`Failed to generate Korean recipe: ${error}`);
    }
  }

  // Analyze Korean food image using LangChain
  async analyzeKoreanFoodImage(imageBuffer: Buffer, mimeType: string): Promise<string> {
    try {
      console.log(`🔗 LangChain: Analyzing Korean food image (${mimeType})`);
      
      // Use existing Gemini function for image analysis
      const { identifyKoreanFood } = await import('./gemini');
      const identifiedMenu = await identifyKoreanFood(imageBuffer, mimeType);

      console.log(`✅ LangChain: Identified Korean food as "${identifiedMenu}"`);
      
      return identifiedMenu;
    } catch (error) {
      console.error('❌ LangChain image analysis failed:', error);
      throw new Error(`Failed to analyze Korean food image: ${error}`);
    }
  }

  // Generate Korean expressions using LangChain
  async generateKoreanExpressions(drama: string, menu: string) {
    try {
      console.log(`🔗 LangChain: Generating Korean expressions for "${drama}" - "${menu}"`);
      
      const result = await expressionsChain.invoke({
        drama: drama,
        menu: menu
      });

      const expressions = JSON.parse(result);
      console.log(`✅ LangChain: Generated ${expressions.length} Korean expressions`);
      
      return expressions;
    } catch (error) {
      console.error('❌ LangChain expressions generation failed:', error);
      throw new Error(`Failed to generate Korean expressions: ${error}`);
    }
  }

  // Generate Korean travel destinations using LangChain
  async generateKoreanTravelDestinations(drama: string, menu: string) {
    try {
      console.log(`🔗 LangChain: Generating Korean travel destinations for "${drama}" - "${menu}"`);
      
      const result = await travelChain.invoke({
        drama: drama,
        menu: menu
      });

      const destinations = JSON.parse(result);
      console.log(`✅ LangChain: Generated ${destinations.length} Korean travel destinations`);
      
      return destinations;
    } catch (error) {
      console.error('❌ LangChain travel generation failed:', error);
      throw new Error(`Failed to generate Korean travel destinations: ${error}`);
    }
  }

  // Complete Korean content generation pipeline
  async generateCompleteKoreanContent(drama: string, menu: string, imageBuffer?: Buffer, mimeType?: string) {
    try {
      console.log(`🔗 LangChain: Starting complete Korean content generation`);
      
      let finalMenu = menu;
      
      // If image is provided, analyze it first
      if (imageBuffer && mimeType) {
        finalMenu = await this.analyzeKoreanFoodImage(imageBuffer, mimeType);
        console.log(`🔗 LangChain: Updated menu from image analysis: "${finalMenu}"`);
      }

      // Generate all content in parallel
      const [recipe, expressions, travels] = await Promise.all([
        this.generateKoreanRecipe(drama, finalMenu),
        this.generateKoreanExpressions(drama, finalMenu),
        this.generateKoreanTravelDestinations(drama, finalMenu)
      ]);

      console.log(`✅ LangChain: Complete Korean content generation finished`);
      
      return {
        menu: finalMenu,
        recipe: recipe,
        expressions: expressions,
        travels: travels,
        source: 'langchain'
      };
    } catch (error) {
      console.error('❌ LangChain complete content generation failed:', error);
      throw new Error(`Failed to generate complete Korean content: ${error}`);
    }
  }
}

// Export service instance
export const langChainService = new LangChainKoreanRecipeService();