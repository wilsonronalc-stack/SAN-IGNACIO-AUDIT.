import { GoogleGenerativeAI } from "@google/generative-ai";

const apiKey = (import.meta as any).env.VITE_GEMINI_API_KEY || '';

// Log warning if API key is missing (dev only)
if (!apiKey) {
    console.warn("VITE_GEMINI_API_KEY is missing. Please check your .env.local file and restart the development server.");
}

const genAI = new GoogleGenerativeAI(apiKey);

export const sendChatMessage = async (message: string, history: { role: string, parts: { text: string }[] }[]): Promise<string> => {
    try {
        // Check if key looks valid
        if (!apiKey.startsWith("AIza")) {
            console.warn("La API Key no parece válida (no empieza con AIza)");
        }

        if (!apiKey) {
            throw new Error("API Key no configurada. Por favor reinicia la terminal/servidor.");
        }

        // User requested "plus" equivalent -> gemini-1.5-pro is the more capable model
        // If this fails, we can fall back to 'gemini-pro' (1.0)
        let model = genAI.getGenerativeModel({ model: "gemini-1.5-pro" });

        // Gemini requires history to start with a 'user' role.
        // We filter out any initial 'model' greeting messages if they exist at the start.
        const cleanHistory = history.filter((msg, index) => {
            // Keep everything that is not a leading 'model' message
            if (index === 0 && msg.role === 'model') return false;
            return true;
        });

        const chat = model.startChat({
            history: cleanHistory,
            generationConfig: {
                maxOutputTokens: 1000,
            },
            // Removed systemInstruction to rule out compatibility issues for now
        });

        const result = await chat.sendMessage(message);
        const response = await result.response;
        return response.text();
    } catch (error: any) {
        console.error("Gemini Chat Error:", error);

        let errorMessage = "Lo siento, hubo un error al procesar tu solicitud.";

        if (error.message?.includes("API key")) {
            errorMessage = "Error de configuración: API Key inválida o no encontrada. Asegúrate de reiniciar el servidor (npm run dev).";
        } else if (error.message?.includes("fetch")) {
            errorMessage = "Error de conexión. Por favor verifica tu internet.";
        } else {
            errorMessage = `Error: ${error.message || "Desconocido"}`;
        }

        return errorMessage;
    }
};

export const analyzeImage = async (base64Image: string, prompt: string): Promise<string> => {
    try {
        if (!apiKey) {
            throw new Error("API Key no configurada.");
        }

        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

        // base64Image comes as "data:image/jpeg;base64,....." we need to strip the header
        const base64Data = base64Image.split(',')[1];
        if (!base64Data) throw new Error("Formato de imagen inválido");

        const mimeType = base64Image.substring(base64Image.indexOf(':') + 1, base64Image.indexOf(';'));

        const imagePart = {
            inlineData: {
                data: base64Data,
                mimeType: mimeType
            }
        };

        const result = await model.generateContent([prompt || "Analiza este documento o imagen buscando detalles financieros clave.", imagePart]);
        const response = await result.response;
        return response.text();
    } catch (error: any) {
        console.error("Image Analysis Error:", error);
        return `Error analizando imagen: ${error.message}`;
    }
};