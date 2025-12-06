// backend/src/index.js

import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import Groq from "groq-sdk";
import path from "path";
import { fileURLToPath } from "url";

// ----------------------------------------------------
// Basic setup
// ----------------------------------------------------
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env from backend folder
dotenv.config({ path: path.join(__dirname, "../.env") });

console.log("DEBUG GROQ_API_KEY present?", !!process.env.GROQ_API_KEY);

const app = express();
app.use(cors());
app.use(express.json());

// ----------------------------------------------------
// Frontend static files + default route
// Project layout:
//   visionx_project/
//     frontend/   <-- index.html, style.css, app.js
//     backend/
//       src/index.js  (this file)
// ----------------------------------------------------
const frontendDir = path.resolve(__dirname, "../../frontend");
console.log("DEBUG frontendDir =", frontendDir);

// Serve all static files from frontend (HTML, CSS, JS, images)
app.use(express.static(frontendDir));

// Default route → main VisionX UI
app.get("/", (req, res) => {
  res.sendFile(path.join(frontendDir, "index.html"));
});

// (optional) direct index.html route
app.get("/index.html", (req, res) => {
  res.sendFile(path.join(frontendDir, "index.html"));
});

// ----------------------------------------------------
// Groq client
// ----------------------------------------------------
if (!process.env.GROQ_API_KEY) {
  console.warn("⚠️ GROQ_API_KEY is not set. /api/chat will fail until you add it to .env");
}

const groqClient = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

// ----------------------------------------------------
// /api/chat route
// ----------------------------------------------------
app.post("/api/chat", async (req, res) => {
  try {
    const { prompt, language, sector } = req.body || {};

    if (!prompt || !prompt.trim()) {
      return res.json({ answer: "Please enter a valid question." });
    }

    let systemContent = `
You are VisionX, a multilingual AI assistant for rural India.
Keep answers very simple, clear and practical.
Use friendly tone and short paragraphs.
Avoid complex medical or legal advice.
`.trim();

    // Language rules
    if (!language || language === "auto") {
      systemContent += `
LANGUAGE RULES:
- Detect user's language automatically from their latest message.
- Reply fully in that language (Hindi / English / Marathi / Kannada / Telugu / Tamil etc.).
- Do not switch language unless the user asks.
`.trim();
    } else {
      systemContent += `
LANGUAGE RULES:
- Always answer in language code: ${language}.
- Ignore the user's input language and stick to ${language}.
`.trim();
    }

    // Sector/topic focus
    if (sector && sector !== "auto") {
      systemContent += `
SECTOR FOCUS:
User selected sector: ${sector}.
- If "farming": talk about crops, soil, irrigation, pests, fertilizer, simple best-practices.
- If "health": only basic hygiene & lifestyle guidance, NO diagnosis or prescriptions.
- If "schemes": explain government schemes, eligibility, documents, how to apply.
- If "education": give study tips, exam help, career guidance.
- If the question is unrelated, still answer, but you may add one small example from ${sector}.
`.trim();
    }

    console.log("➡️  /api/chat request", { language, sector, promptSnippet: prompt.slice(0, 40) });

    // Call Groq
    const groqResponse = await groqClient.chat.completions.create({
       model: "llama-3.3-70b-versatile",
 // you can change to "llama3-8b-8192" or "mixtral-8x7b"
      messages: [
        { role: "system", content: systemContent },
        { role: "user", content: prompt },
      ],
      temperature: 0.3,
    });

    const answer =
      groqResponse.choices?.[0]?.message?.content?.trim() ||
      "I could not generate a response. Please try again.";

    res.json({ answer });
  } catch (err) {
    console.error("❌ Groq API Error:", err);
    res.status(500).json({
      // more helpful message while debugging:
      answer: "Server error: " + (err?.message || "Unknown error"),
    });
  }
});

// ----------------------------------------------------
// Start server
// ----------------------------------------------------
const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
  console.log(`VisionX backend listening on port ${PORT}`);
  console.log(`Open http://localhost:${PORT}/ in your browser`);
});
