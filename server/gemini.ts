import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface KoreanRecipe {
  name: string;
  type: string;
  drama: string;
  description: string;
  difficulty: string;
  time: string;
  authentic: boolean;
  ingredients: string[];
  instructions?: string[];
}

export async function generateKoreanRecipes(menu: string, drama: string): Promise<KoreanRecipe[]> {
  try {
    const prompt = `반드시 "${menu}" 음식만의 레시피를 만들어주세요. 다른 음식은 절대 안됩니다.

중요 지시사항:
- 오직 "${menu}" 음식의 레시피만 생성
- "${menu}"이 실제 음식이 아니라면, "${menu}"라는 이름을 가진 창작 한국 음식으로 만들어주세요
- 김치찌개, 비빔밥, 계란말이 등 기존 음식명은 사용 금지
- 레시피 이름에 반드시 "${menu}"가 포함되어야 함

${menu} 전용 재료 가이드:
1. ${menu}의 주요 식재료 (메인 재료)
2. ${menu}에만 특화된 양념과 조리법
3. ${menu}의 독특한 맛을 만드는 특별한 재료들
4. ${menu} 요리에 필수적인 부재료들

절대 규칙:
- "${menu}" 이외의 음식명으로 레시피 생성 금지
- 일반적인 한국 음식 대신 "${menu}" 중심의 레시피만 생성
- 레시피명에 "${menu}"가 반드시 포함되어야 함

다음 JSON 형식으로 정확히 응답해주세요:
{
  "recipes": [
    {
      "name": "구체적인 레시피 이름",
      "type": "basic/variation/simple 중 하나",
      "description": "실제 한국 가정에서 만드는 방식에 대한 설명",
      "difficulty": "easy/medium/hard 중 하나",
      "time": "조리시간 (예: 30분)",
      "ingredients": ["구체적인 재료와 분량 (1인분 기준)", "재료2", ...],
      "instructions": ["단계별 조리법1", "단계별 조리법2", ...]
    }
  ]
}`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            recipes: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  name: { type: "string" },
                  type: { type: "string" },
                  description: { type: "string" },
                  difficulty: { type: "string" },
                  time: { type: "string" },
                  ingredients: {
                    type: "array",
                    items: { type: "string" }
                  },
                  instructions: {
                    type: "array",
                    items: { type: "string" }
                  }
                },
                required: ["name", "type", "description", "difficulty", "time", "ingredients"]
              }
            }
          },
          required: ["recipes"]
        }
      },
      contents: prompt,
    });

    const rawJson = response.text;
    console.log(`🤖 Gemini API response for "${menu}":`, rawJson);

    if (rawJson) {
      const data = JSON.parse(rawJson);
      const recipes: KoreanRecipe[] = data.recipes.map((recipe: any) => ({
        name: recipe.name,
        type: recipe.type,
        drama: drama,
        description: recipe.description,
        difficulty: recipe.difficulty,
        time: recipe.time,
        authentic: true,
        ingredients: recipe.ingredients,
        instructions: recipe.instructions || []
      }));

      console.log(`✅ Generated ${recipes.length} AI recipes for "${menu}"`);
      return recipes;
    } else {
      throw new Error("Empty response from Gemini");
    }
  } catch (error) {
    console.error(`❌ Gemini API error for "${menu}":`, error);
    throw error;
  }
}

export async function generateKoreanExpressions(drama: string): Promise<any[]> {
  try {
    const prompt = `한국 드라마 "${drama}"에서 나올 법한 한국어 표현 3개를 생성해주세요.

요구사항:
1. 실제 한국어에서 사용되는 자연스러운 표현
2. 드라마의 장르와 분위기에 맞는 표현
3. 한국 문화와 관련된 표현
4. 초급, 중급, 고급 수준으로 다양하게

다음 JSON 형식으로 응답해주세요:
{
  "expressions": [
    {
      "korean": "한국어 표현",
      "english": "영어 번역",
      "explanation": "표현의 의미와 사용법 설명",
      "level": "beginner/intermediate/advanced",
      "context": "사용 상황 설명"
    }
  ]
}`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            expressions: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  korean: { type: "string" },
                  english: { type: "string" },
                  explanation: { type: "string" },
                  level: { type: "string" },
                  context: { type: "string" }
                },
                required: ["korean", "english", "explanation", "level", "context"]
              }
            }
          },
          required: ["expressions"]
        }
      },
      contents: prompt,
    });

    const rawJson = response.text;
    console.log(`🤖 Gemini expressions for "${drama}":`, rawJson);

    if (rawJson) {
      const data = JSON.parse(rawJson);
      return data.expressions.map((expr: any) => ({
        expression: expr.korean,
        english: expr.english,
        category: "drama-specific",
        level: expr.level,
        authentic: true,
        usage_context: expr.context,
        explanation: expr.explanation
      }));
    }

    return [];
  } catch (error) {
    console.error(`❌ Gemini expressions error for "${drama}":`, error);
    return [];
  }
}

export async function identifyKoreanFood(imageBuffer: Buffer, mimeType: string): Promise<string> {
  try {
    const contents = [
      {
        inlineData: {
          data: imageBuffer.toString("base64"),
          mimeType: mimeType,
        },
      },
      `이 이미지에 있는 한국 음식을 정확히 식별해주세요.

다음 중 하나의 메뉴 이름으로만 응답해주세요:
- 김밥
- 냉면  
- 비빔밥
- 김치찌개
- 라면
- 떡볶이
- 불고기
- 치킨
- 삼겹살

만약 위 메뉴 중 해당하는 것이 없다면, 가장 비슷한 한국 음식의 정확한 이름을 한 단어로 응답해주세요.

응답 형식: 메뉴이름만 (예: "김밥", "냉면")`,
    ];

    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      contents: contents,
    });

    const result = response.text?.trim() || "";
    console.log(`🍽️ Image analysis result: "${result}"`);
    return result;
  } catch (error) {
    console.error("❌ Error identifying Korean food:", error);
    throw error;
  }
}

export interface KoreanLearningExpression {
    korean: string;
    meaning: string;
    pronunciation: string;
    level: 'beginner' | 'intermediate' | 'advanced';
    category: string;
    usage_context: string;
    example_situation: string;
}

export async function generateKoreanLearningExpressions(
    topic: string,
    level: 'beginner' | 'intermediate' | 'advanced' = 'intermediate'
): Promise<KoreanLearningExpression[]> {
    try {
        const systemPrompt = `당신은 한국어 교육 전문가입니다. 
주어진 주제와 레벨에 맞는 실용적인 한국어 표현들을 생성해주세요.
각 표현은 실제 한국인이 일상에서 자주 사용하는 자연스러운 문장이어야 합니다.

레벨별 가이드라인:
- beginner: 기본 문법, 짧고 간단한 문장, 일상 인사
- intermediate: 감정 표현, 상황 설명, 의견 표현
- advanced: 관용 표현, 복잡한 문법, 문화적 뉘앙스

응답은 반드시 JSON 배열 형태로 제공하며, 각 항목은 다음 구조를 가져야 합니다:
{
  "korean": "한국어 표현",
  "meaning": "영어 의미",
  "pronunciation": "발음 (로마자)",
  "level": "난이도",
  "category": "카테고리",
  "usage_context": "사용 상황",
  "example_situation": "사용 예시 상황"
}`;

        const userPrompt = `주제: "${topic}"
레벨: ${level}
한국어 학습에 도움이 되는 실용적인 표현 8개를 생성해주세요.
각 표현은 다양한 상황에서 사용할 수 있어야 하며, 발음과 사용 맥락을 포함해주세요.`;

        const response = await ai.models.generateContent({
            model: "gemini-2.5-pro",
            config: {
                systemInstruction: systemPrompt,
                responseMimeType: "application/json",
                responseSchema: {
                    type: "array",
                    items: {
                        type: "object",
                        properties: {
                            korean: { type: "string" },
                            meaning: { type: "string" },
                            pronunciation: { type: "string" },
                            level: { type: "string" },
                            category: { type: "string" },
                            usage_context: { type: "string" },
                            example_situation: { type: "string" }
                        },
                        required: ["korean", "meaning", "pronunciation", "level", "category", "usage_context", "example_situation"]
                    }
                },
            },
            contents: userPrompt,
        });

        const rawJson = response.text;
        console.log(`🔤 Generated Korean expressions for topic: ${topic}, level: ${level}`);

        if (rawJson) {
            const expressions: KoreanLearningExpression[] = JSON.parse(rawJson);
            return expressions;
        } else {
            throw new Error("Empty response from Gemini API");
        }
    } catch (error) {
        console.error(`Failed to generate Korean expressions: ${error}`);
        throw new Error(`Failed to generate Korean expressions: ${error}`);
    }
}