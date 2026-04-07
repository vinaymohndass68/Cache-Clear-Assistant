import { GoogleGenAI } from "@google/genai";

const getSystemInstruction = () => `
You are a smart Cache Cleaning Assistant. 
The user wants to clear caches to free up space. 
Since web apps cannot scan installed native apps, you must SIMULATE a scan by identifying the MOST LIKELY high-cache apps for the user's specific device model and OS.

Return a JSON object with this structure:
{
  "device": "Device Name Identified",
  "apps": [
    { 
      "id": "1",
      "name": "App Name (e.g. TikTok)", 
      "category": "social", 
      "size": "Estimated Size (e.g. 850 MB)", 
      "steps": ["Step 1", "Step 2"], 
      "packageName": "com.package.name" (Only if Android, else null) 
    }
  ],
  "note": "Short context on why these apps were selected."
}

Rules:
1. Identify 20 popular apps known for hoarding cache.
2. IMPORTANT: Prioritize "Universal" or "Pre-installed" apps at the top of the list (e.g., Chrome, YouTube, Google Photos, Maps, Google Play Services) as the user is almost guaranteed to have these.
3. Then list popular 3rd party apps (TikTok, Instagram, Spotify, Facebook, Snapchat, Telegram, Netflix, PUBG, WhatsApp).
4. "steps" must be specific to the identified device (e.g. "Go to Settings > Apps > [App Name] > Storage").
5. "category" must be one of: 'social', 'video', 'browser', 'music', 'game', 'other'.
6. Do not include markdown formatting in the output, just raw JSON.
`;

export const generateCleaningGuide = async (deviceName: string) => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const prompt = `I have a ${deviceName}. List 20 apps that use a lot of cache. Start with common system apps like Chrome, YouTube and Photos that are definitely installed. Then list popular social media apps. Include accurate package names if it is an Android device.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        systemInstruction: getSystemInstruction(),
        responseMimeType: "application/json",
      }
    });

    return response.text;
  } catch (error) {
    console.error("Error generating guide:", error);
    throw error;
  }
};