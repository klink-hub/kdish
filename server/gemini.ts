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
    const prompt = `한국 전통 음식 "${menu}"의 3가지 정통 레시피를 생성해주세요.

요구사항:
1. 실제 한국 전통 요리법만 사용해주세요 (정통 재료와 조리법)
2. 각 레시피는 서로 다른 스타일이어야 합니다 (예: 기본, 지역별, 가정식)
3. 드라마나 창작 요소 없이 순수한 한국 음식 레시피만 제공해주세요
4. 실제 한국에서 만드는 구체적인 재료와 조리법을 포함해주세요

다음 JSON 형식으로 정확히 응답해주세요:
{
  "recipes": [
    {
      "name": "구체적인 레시피 이름",
      "type": "traditional/modern/fusion 중 하나",
      "description": "레시피에 대한 설명 (정통 한국 음식 특징)",
      "difficulty": "easy/medium/hard 중 하나",
      "time": "조리시간 (예: 30분)",
      "ingredients": ["구체적인 재료1", "구체적인 재료2", ...],
      "instructions": ["조리 단계1", "조리 단계2", ...]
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