import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

export interface PlantInfo {
  name: string;
  scientificName: string;
  description: string;
  careInstructions: {
    watering: string;
    sunlight: string;
    soil: string;
    temperature: string;
    fertilizing: string;
  };
  funFact: string;
}

export const identifyPlant = async (base64Image: string): Promise<PlantInfo> => {
  const response = await ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: [
      {
        parts: [
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: base64Image,
            },
          },
          {
            text: "Identify this plant and provide detailed care instructions in JSON format. Include the common name, scientific name, a brief description, care instructions (watering, sunlight, soil, temperature, fertilizing), and a fun fact.",
          },
        ],
      },
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          scientificName: { type: Type.STRING },
          description: { type: Type.STRING },
          careInstructions: {
            type: Type.OBJECT,
            properties: {
              watering: { type: Type.STRING },
              sunlight: { type: Type.STRING },
              soil: { type: Type.STRING },
              temperature: { type: Type.STRING },
              fertilizing: { type: Type.STRING },
            },
            required: ["watering", "sunlight", "soil", "temperature", "fertilizing"],
          },
          funFact: { type: Type.STRING },
        },
        required: ["name", "scientificName", "description", "careInstructions", "funFact"],
      },
    },
  });

  return JSON.parse(response.text);
};

export const startChat = (systemInstruction: string) => {
  return ai.chats.create({
    model: "gemini-3-flash-preview",
    config: {
      systemInstruction,
    },
  });
};
