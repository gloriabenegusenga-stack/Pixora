/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Increase JSON payload limits to support base64 images uploads
app.use(express.json({ limit: "20mb" }));
app.use(express.urlencoded({ limit: "20mb", extended: true }));

// Initialize the Gemini API client safely
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// API Routes
app.get("/api/health", (req, res) => {
  res.json({ status: "healthy", timestamp: new Date().toISOString() });
});

// AI Chat endpoint
app.post("/api/gemini/chat", async (req, res) => {
  try {
    const { messages } = req.body;
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "Messages array is required" });
    }

    // Format the history for the Gemini API call
    // Map of Pixora Message objects to Gemini API content blocks
    const contents = messages.map((m: any) => {
      const isUser = m.senderId === "currentUser";
      const parts: any[] = [];

      // If there is an attached image (base64)
      if (m.image && m.image.startsWith("data:image")) {
        const matches = m.image.match(/^data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+);base64,(.+)$/);
        if (matches && matches.length === 3) {
          parts.push({
            inlineData: {
              mimeType: matches[1],
              data: matches[2],
            },
          });
        }
      }

      parts.push({ text: m.text });

      return {
        role: isUser ? "user" : "model",
        parts,
      };
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents,
      config: {
        systemInstruction: `You are Pixora AI, a friendly, ultra-cool, and witty AI assistant built directly into the Pixora social media application.
You help users write creative captions, critique their photo aesthetics, suggest story ideas, write jokes, outline food recipes, or just have a fun conversation.
Keep your response engaging, concise, and friendly. Use emojis where appropriate. Always answer in beautifully formatted markdown.`,
      },
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Gemini Chat API Error:", error);
    res.status(500).json({ error: error.message || "Internal GenAI server error" });
  }
});

// Post Caption Generator endpoint
app.post("/api/gemini/generate-caption", async (req, res) => {
  try {
    const { image, topic } = req.body;
    const parts: any[] = [];

    if (image && image.startsWith("data:image")) {
      const matches = image.match(/^data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+);base64,(.+)$/);
      if (matches && matches.length === 3) {
        parts.push({
          inlineData: {
            mimeType: matches[1],
            data: matches[2],
          },
        });
      }
    }

    const promptText = `Generate 3 distinct, creative, and highly engaging social media captions with hashtags based on the provided ${image ? "photo" : "context"}.
${topic ? `Focus on this theme/topic: "${topic}"` : ""}
Provide each caption as a clear option. Return a clean JSON array with 3 objects containing the keys "caption" and "shortReason" (briefly explaining why this caption matches).
Strictly return only valid JSON parsing format. No wrapping markdown backticks like \`\`\`json \`\`\`! Just valid raw JSON representing the array.`;

    parts.push({ text: promptText });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: parts,
      config: {
        responseMimeType: "application/json",
      },
    });

    const textOutput = response.text || "[]";
    try {
      const parsed = JSON.parse(textOutput.trim());
      res.json({ captions: parsed });
    } catch (parseErr) {
      // Fallback if model returned markdown blocks
      const cleanJson = textOutput
        .replace(/```json/gi, "")
        .replace(/```/g, "")
        .trim();
      res.json({ captions: JSON.parse(cleanJson) });
    }
  } catch (error: any) {
    console.error("Caption Generator Error:", error);
    res.status(500).json({ error: error.message || "Failed to generate captions" });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Pixora Server] running on http://localhost:${PORT}`);
  });
}

startServer();
