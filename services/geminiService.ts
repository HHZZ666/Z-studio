
import { GoogleGenAI, Type } from "@google/genai";
import { ComplianceAnalysis, ProjectMetadata, ImageSize } from "../types";

// Helper to create a fresh AI instance
// Always use the API key directly from process.env.API_KEY
const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Main Regulatory Analysis with Thinking Mode
 */
export const analyzeCompliance = async (metadata: ProjectMetadata): Promise<ComplianceAnalysis> => {
  const ai = getAI();
  const selectedDisciplinesStr = metadata.disciplines.join(', ');
  
  const prompt = `
    你是一位资深的哈萨克斯坦建筑设计与工程合规专家，精通哈萨克斯坦国家鉴定中心 (State Expertise) 的图纸审查标准。请针对以下项目条件，匹配哈萨克斯坦建筑法规体系 (SNiP, SP, GOST 等)。
    
    项目画像:
    - 名称: ${metadata.projectName}
    - 类型: ${metadata.projectType}
    - 规模: ${metadata.area}m², 地上${metadata.floors}层, 地下${metadata.basementFloors}层, 高度${metadata.height}m
    - 选址: ${metadata.location}
    - 用地: ${metadata.landUse}
    - 特殊性: ${metadata.specialConditions.join(', ')}

    分析任务要求:
    1. 语言: 全中文输出。
    2. 专业范围: 仅针对用户选定的以下专业进行深度分析：[${selectedDisciplinesStr}]。
    3. matchedClauses 深度要求:
       - discipline: 必须严格对应选定的专业范围，从 [${selectedDisciplinesStr}] 中选择。
       - drawingStandards: 针对每个条款，明确列出在 Expertise 报审中必须达到的深度：
         * 比例要求 (如 1:100 平面, 1:10 节点等)。
         * 关键节点设计说明与构造要求。
         * 材料的物理参数 (如防火、节能、强度指标)。
         * 跨专业接口协调标准 (如机电管线避让、幕墙埋件、装饰净高控制)。
    4. administrativeProcedures: 详细说明 APZ (规划设计任务书) 和施工许可的法律依据及文件清单。
    5. summary: 总结项目在选定专业范围内的合规性核心挑战。
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-pro-preview",
    contents: prompt,
    config: {
      thinkingConfig: { thinkingBudget: 32768 },
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summary: { type: Type.STRING },
          administrativeProcedures: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                stage: { type: Type.STRING },
                basis: { type: Type.STRING },
                description: { type: Type.STRING },
                documents: { type: Type.ARRAY, items: { type: Type.STRING } }
              },
              required: ["stage", "basis", "documents", "description"]
            }
          },
          keyControlPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
          riskWarnings: { type: Type.ARRAY, items: { type: Type.STRING } },
          designSuggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
          matchedClauses: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                source: { type: Type.STRING },
                title: { type: Type.STRING },
                originalText: { type: Type.STRING },
                discipline: { type: Type.STRING },
                level: { type: Type.STRING },
                drawingStandards: { type: Type.ARRAY, items: { type: Type.STRING } },
                aiInterpretation: {
                  type: Type.OBJECT,
                  properties: {
                    applicability: { type: Type.STRING },
                    impact: { type: Type.STRING },
                    tips: { type: Type.STRING }
                  }
                }
              },
              required: ["id", "source", "title", "originalText", "discipline", "aiInterpretation", "level"]
            }
          }
        },
        required: ["summary", "administrativeProcedures", "keyControlPoints", "riskWarnings", "designSuggestions", "matchedClauses"]
      }
    }
  });

  return JSON.parse(response.text || '{}') as ComplianceAnalysis;
};

/**
 * Image Analysis for Design Documents or Site Photos
 */
export const analyzeDesignImage = async (base64Data: string, mimeType: string, prompt: string): Promise<string> => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: {
      parts: [
        { inlineData: { data: base64Data, mimeType } },
        { text: `作为哈萨克斯坦建筑设计专家，分析此图片：${prompt}` }
      ]
    },
    config: { thinkingConfig: { thinkingBudget: 32768 } }
  });
  return response.text || "未能生成分析。";
};

/**
 * Image Generation for Design Concept
 */
export const generateConceptImage = async (prompt: string, size: ImageSize): Promise<string> => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-image-preview',
    contents: { parts: [{ text: `哈萨克斯坦风格现代建筑设计：${prompt}` }] },
    config: {
      imageConfig: {
        aspectRatio: "16:9",
        imageSize: size
      }
    }
  });

  for (const part of response.candidates[0].content.parts) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  throw new Error("未能生成图像。");
};

/**
 * Image Editing for Design Iteration
 */
export const editConceptImage = async (base64Data: string, mimeType: string, prompt: string): Promise<string> => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        { inlineData: { data: base64Data, mimeType } },
        { text: prompt }
      ]
    }
  });

  for (const part of response.candidates[0].content.parts) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  throw new Error("未能编辑图像。");
};

/**
 * Maps Grounding for Location-specific Regulations
 */
export const getNearbyLocationInsights = async (location: string): Promise<{ text: string; sources: any[] }> => {
  const ai = getAI();
  
  // Try to get actual geo coordinates if possible, otherwise rely on string
  let latLng: { latitude: number; longitude: number } | undefined;
  try {
    const pos = await new Promise<GeolocationPosition>((res, rej) => navigator.geolocation.getCurrentPosition(res, rej));
    latLng = { latitude: pos.coords.latitude, longitude: pos.coords.longitude };
  } catch (e) {
    console.warn("Geolocation not available");
  }

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: `查询哈萨克斯坦 ${location} 附近的城市规划局、建筑监管机构以及特定区域（如地震高风险区、历史保护区）的合规性要求。`,
    config: {
      tools: [{ googleMaps: {} }],
      toolConfig: {
        retrievalConfig: latLng ? { latLng } : undefined
      }
    }
  });

  return {
    text: response.text || "未能获取位置信息。",
    sources: response.candidates?.[0]?.groundingMetadata?.groundingChunks || []
  };
};
