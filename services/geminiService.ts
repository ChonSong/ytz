import { GoogleGenAI } from "@google/genai";
import { DieState, CategoryType, Scores, Language } from '../types';
import { CATEGORIES_UPPER, CATEGORIES_LOWER } from '../constants';

export const getGeminiAdvice = async (
  dice: DieState[],
  rollCount: number,
  openCategories: CategoryType[],
  playerName: string,
  language: Language
): Promise<string> => {
  if (!process.env.API_KEY) {
    return "API Key is missing. Please check configuration.";
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const diceValues = dice.map(d => d.value).join(', ');
  const openCatsString = openCategories.join(', ');
  
  const langInstruction = language === 'zh' ? 'Respond in Chinese (Traditional).' : 'Respond in English.';

  const prompt = `
    You are an expert Yahtzee coach. ${langInstruction}
    It is ${playerName}'s turn.
    Current Dice: [${diceValues}].
    Roll Number: ${rollCount} of 3.
    Available Categories on Scorecard: ${openCatsString}.
    
    Briefly analyze the situation (1-2 sentences max). 
    Tell the player explicitly what to do:
    1. If they should roll again, tell them exactly which dice to keep (e.g., "Keep the 5s").
    2. If they should score, tell them which category to pick.
    
    Be encouraging but strategic.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        temperature: 0.7,
        maxOutputTokens: 100,
      }
    });

    return response.text || (language === 'zh' ? "继续加油！" : "Keep playing your best game!");
  } catch (error) {
    console.error("Gemini API Error:", error);
    return language === 'zh' ? "我暂时无法分析骰子，请相信你的直觉！" : "I'm having trouble reading the dice right now. Trust your gut!";
  }
};
