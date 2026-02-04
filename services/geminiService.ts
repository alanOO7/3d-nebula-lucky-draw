
import { GoogleGenAI } from "@google/genai";

export const generateWinningMessage = async (allocations: {name: string, prize: string}[], roundTitle: string): Promise<string> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
    
    // Optimizing prompt size to avoid 429 Resource Exhausted errors for large lists
    const MAX_NAMES = 20;
    let winnersStr = '';
    
    if (allocations.length > MAX_NAMES) {
        const sample = allocations.slice(0, MAX_NAMES).map(a => `${a.name}`).join('、');
        winnersStr = `${sample} 等共${allocations.length}位获奖者`;
    } else {
        winnersStr = allocations.map(a => `${a.name}(${a.prize})`).join('、');
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `为年会抽奖中奖者们生成一段简短的中奖致辞。
      奖项类别：${roundTitle}
      获奖详情：${winnersStr}
      要求：语气非常欢快、充满惊喜、字数在40字以内。`,
      config: {
        temperature: 0.8,
        topP: 0.95,
      },
    });
    return response.text || `恭喜各位获得 ${roundTitle} 大奖！`;
  } catch (error) {
    // Suppress console error in production if needed, or keep for debugging. 
    // Since this is likely a quota issue on free tiers, we return fallback gracefully.
    console.warn("Gemini API call failed (likely quota limit):", error);
    return `星光闪耀，恭喜各位幸运儿摘得大奖！`;
  }
};
