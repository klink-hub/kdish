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
  "description": "요리에 대한 상세 설명 (드라마와의 연관성 포함)",
  "difficulty": "난이도 (easy/medium/hard)",
  "time": "조리 시간",
  "authentic": true,
  "ingredients": ["재료1", "재료2", "재료3"],
  "instructions": ["단계1", "단계2", "단계3"],
  "drama_connection": "드라마와의 연관성 설명",
  "cultural_significance": "한국 문화적 의미"
}}

조건:
1. 정통 한국 요리법을 기반으로 작성
2. 드라마의 분위기나 스토리와 연결되는 요소 포함
3. 재료는 한국에서 쉽게 구할 수 있는 것들로 구성
4. 조리법은 실제로 따라할 수 있을 만큼 구체적으로 작성
5. JSON 형식으로만 응답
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
    "korean": "한국어 표현",
    "meaning": "영어 의미",
    "pronunciation": "발음 (로마자)",
    "category": "카테고리",
    "level": "난이도 (beginner/intermediate/advanced)",
    "authentic": true,
    "usage_context": "사용 상황",
    "drama_connection": "드라마와의 연관성",
    "example_situation": "사용 예시 상황"
  }}
]

요구사항:
1. 드라마의 상황과 분위기에 맞는 표현
2. 음식과 관련된 자연스러운 한국어 표현
3. 실제 한국인이 사용하는 표현들
4. 8개의 표현 생성
5. 다양한 난이도와 상황 포함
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
      const [recipe, expressions] = await Promise.all([
        this.generateKoreanRecipe(drama, finalMenu),
        this.generateKoreanExpressions(drama, finalMenu)
      ]);

      console.log(`✅ LangChain: Complete Korean content generation finished`);
      
      return {
        menu: finalMenu,
        recipe: recipe,
        expressions: expressions,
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