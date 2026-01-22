import { GoogleGenAI, Chat } from "@google/genai";
import { 
  IDENTITY_SYSTEM_PROMPT, 
  MANIFESTO_SYSTEM_PROMPT, 
  COUNSEL_SYSTEM_PROMPT, 
  DEEPENING_SYSTEM_PROMPT,
  MANIFESTO_AMENDMENT_PROMPT,
  ONBOARDING_QUESTIONS 
} from '../constants';
import { UserProfile, JournalEntry, ChatMessage } from '../types';

const MODEL_FAST = 'gemini-2.5-flash';

const getAI = () => {
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export const geminiService = {
  /**
   * Generates the initial Identity Profile.
   */
  async generateIdentityProfile(
    input: Record<string, string> | string, 
    mode: 'questions' | 'manifesto'
  ): Promise<{ identityStatement: string; becomingStatement: string; coreValues: string[]; manifesto: string }> {
    
    const ai = getAI();
    let prompt = '';
    let systemInstruction = '';

    if (mode === 'questions') {
      const answers = input as Record<string, string>;
      const formattedInput = ONBOARDING_QUESTIONS.map(q => {
        return `Category: ${q.category}\nQuestion: ${q.text}\nAnswer: "${answers[q.id] || ''}"`;
      }).join('\n\n');

      prompt = `
        Synthesize these answers into a Core Identity Profile:
        ${formattedInput}
      `;
      systemInstruction = IDENTITY_SYSTEM_PROMPT;
    } else {
      const manifestoText = input as string;
      prompt = `
        Synthesize this text into a Core Identity Profile:
        "${manifestoText}"
      `;
      systemInstruction = MANIFESTO_SYSTEM_PROMPT;
    }

    try {
      const response = await ai.models.generateContent({
        model: MODEL_FAST,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          systemInstruction: systemInstruction,
        },
      });

      const text = response.text || "{}";
      const json = JSON.parse(text);
      
      // Ensure manifesto exists if the model hallucinated omitting it
      if (!json.manifesto) {
        json.manifesto = mode === 'manifesto' ? input : "I am a seeker of truth, walking the path of clarity.";
      }
      return json;
    } catch (error) {
      console.error(error);
      return {
        identityStatement: "I am an observer defining my own truth.",
        becomingStatement: "I am moving towards a life of integrity.",
        coreValues: ["Truth", "Freedom", "Courage"],
        manifesto: "I believe in the power of truth. I hold that freedom is found in facing the shadow."
      };
    }
  },

  /**
   * Expands a raw insight into "Refined" text.
   */
  async deepenInsight(rawText: string, userProfile: UserProfile): Promise<string> {
    const ai = getAI();
    const prompt = `
      User Identity: ${userProfile.identityStatement}
      
      Raw Input: "${rawText}"
      
      Refine this thought into a principle.
    `;

    try {
      const response = await ai.models.generateContent({
        model: MODEL_FAST,
        contents: prompt,
        config: {
          systemInstruction: DEEPENING_SYSTEM_PROMPT,
        }
      });
      return response.text || rawText;
    } catch (e) {
      return rawText;
    }
  },

  /**
   * Reflects on a micro-moment emotion check-in.
   */
  async reflectOnMicroMoment(emotions: string[], note: string): Promise<string> {
    const ai = getAI();
    const prompt = `
      Emotions Present: ${emotions.join(', ')}
      User Note: "${note}"
      
      Provide a brief (1-2 sentences) reflection to validate and clarify this moment.
      Focus on presence and acceptance.
    `;

    try {
      const response = await ai.models.generateContent({
        model: MODEL_FAST,
        contents: prompt,
        config: {
          systemInstruction: DEEPENING_SYSTEM_PROMPT, 
        }
      });
      return response.text || "Observe this feeling.";
    } catch (e) {
      console.error(e);
      return "Observe this feeling.";
    }
  },

  /**
   * Updates the manifesto based on a new insight.
   */
  async amendManifesto(currentManifesto: string, newInsight: string): Promise<string> {
    const ai = getAI();
    const prompt = `
      Current Philosophy:
      ${currentManifesto}

      New Truth to Integrate:
      ${newInsight}
    `;

    try {
      const response = await ai.models.generateContent({
        model: MODEL_FAST,
        contents: prompt,
        config: {
          systemInstruction: MANIFESTO_AMENDMENT_PROMPT,
        }
      });
      return response.text || currentManifesto;
    } catch (e) {
      return currentManifesto;
    }
  },

  /**
   * Chat with the embodied philosophy (yours or another's).
   */
  async getCounselChatResponse(
    hostProfile: UserProfile, 
    guestProfile: UserProfile | null,
    messages: ChatMessage[]
  ): Promise<string> {
    
    const ai = getAI();
    // We determine who we are talking to.
    // If guestProfile exists, we are summoning THAT spirit.
    // Otherwise, we talk to the hostProfile.
    const activeProfile = guestProfile || hostProfile;

    const contextPrompt = `
      THE PERSONA YOU ARE EMBODYING:
      Identity: "${activeProfile.identityStatement}"
      Becoming: "${activeProfile.becomingStatement}"
      Core Values: ${activeProfile.coreValues.join(', ')}
      
      PHILOSOPHY (THE SOURCE OF TRUTH):
      "${activeProfile.manifesto}"
    `;

    const chatSession: Chat = ai.chats.create({
      model: MODEL_FAST,
      config: {
        systemInstruction: `${COUNSEL_SYSTEM_PROMPT}\n\n${contextPrompt}`,
      },
      history: messages.map(msg => ({
        role: msg.role,
        parts: [{ text: msg.text }]
      }))
    });

    try {
      const result = await chatSession.sendMessage({ message: "Answer from the core." }); 
      
      return result.text || "I am listening.";
    } catch (error) {
      // Fallback for stateless call if chat fails
      const response = await ai.models.generateContent({
        model: MODEL_FAST,
        contents: `User: ${messages[messages.length - 1].text}`,
        config: { systemInstruction: `${COUNSEL_SYSTEM_PROMPT}\n\n${contextPrompt}` }
      });
      return response.text || "Return to clarity.";
    }
  },
};