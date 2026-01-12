
import { GoogleGenAI, Type } from "@google/genai";
import { FamilyMember } from "../types";

/**
 * Interface for family member data returned by the AI.
 */
export interface ParsedFamilyMember extends Partial<FamilyMember> {
  parentNames?: string[];
  spouseName?: string;
  traits?: string[];
}

export const parseFamilyText = async (text: string, existingMembers: FamilyMember[] = []): Promise<ParsedFamilyMember[]> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const contextStr = existingMembers.length > 0 
    ? `Current Tree Context (Names/IDs): ${existingMembers.map(m => `${m.name} (${m.gender}, id:${m.id})`).join(', ')}.`
    : "The tree is currently empty.";

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Task: Analyze text to extract family members for a "Self-Discovery" genealogy app. 
    Focus on extracting NAMES, RELATIONSHIPS, and PERSONALITY TRAITS/QUIRKS.

    ${contextStr}

    CRITICAL RULES:
    1. **Identify Everyone**: Extract name, gender.
    2. **Trait Extraction (Important)**: Look for adjectives, hobbies, habits, or quirks (e.g., "loves sweets", "introvert", "stubborn", "night owl"). Return them as short tags in the 'traits' array.
    3. **Implicit Relationships**: 
       - If "A is B's son", return A with parentNames=["B"].
       - If "A is B's wife", return A with spouseName="B" AND B with spouseName="A".
    4. **Context Matching**: If a name in the text matches a name in "Current Tree Context" exactly, use that existing name.
    5. **Output Structure**: Return a flat array of objects.

    Text to process: "${text}"`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            gender: { type: Type.STRING, enum: ["male", "female", "other"] },
            birthDate: { type: Type.STRING },
            bio: { type: Type.STRING, description: "Full backstory or description" },
            traits: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING }, 
              description: "Short personality tags, e.g. ['Funny', 'Baker', 'Stubborn']" 
            },
            parentNames: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: "Names of parents identified in text"
            },
            spouseName: { type: Type.STRING, description: "Name of spouse identified in text" }
          },
          required: ["name"]
        }
      }
    }
  });

  const jsonStr = response.text?.trim();
  if (!jsonStr) return [];

  try {
    return JSON.parse(jsonStr);
  } catch (e) {
    console.error("AI Response Parsing Error:", e);
    return [];
  }
};

/**
 * Generates a sentimental or "RPG-lore" style story for a Time Capsule item.
 */
export const generateMemoryStory = async (caption: string, taggedMemberNames: string[], taggedMemberTraits: string[]): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Task: Write a short, sentimental, and slightly mysterious "Memory Log" for a sci-fi/RPG genealogy app called "Origin".
    
    Context:
    - User Caption: "${caption}"
    - People involved: ${taggedMemberNames.join(', ')}
    - Their Traits: ${taggedMemberTraits.join(', ')}

    Style:
    - Tone: Poetic, reflective, like decoding a message from the past.
    - Length: Under 60 words.
    - Mention specific traits if relevant to the caption.
    - Do NOT use "Here is a story". Just output the story directly.
    
    Example Output:
    "The signal is faint, but the warmth is undeniable. Ancestor [Name]'s love for [Trait] echoes through time, captured in this single frozen moment."`,
  });

  return response.text || "Data corrupted. Memory reconstruction failed.";
};
