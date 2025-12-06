import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import OpenAI from "openai";

dotenv.config();
const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Serve FRONTEND (because backend/ and frontend/ are separate)
app.use(express.static("../frontend"));

// OpenAI client
const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

/* ----------------------------------------------------------
   CHAT ROUTE - MULTILINGUAL, SECTOR FOCUSED, AUTO-DETECT
-----------------------------------------------------------*/
app.post("/api/chat", async (req, res) => {
  try {
    const { prompt, language, sector } = req.body || {};

    if (!prompt || prompt.trim() === "") {
      return res.json({ answer: "Please enter a valid question." });
    }

    // Base system instructions
    let systemContent = `
You are VisionX, a multilingual assistant for Indian rural communities.
Keep answers simple, clear, and practical.
Avoid overly technical explanations unless asked.
`.trim();

    /* ----------------------------
       LANGUAGE CONTEXT
    -----------------------------*/
    if (!language || language === "auto") {
      systemContent += `
LANGUAGE RULES (AUTO):
- Detect the user's language automatically.
- ALWAYS reply fully in the detected language.
- Do NOT switch languages unless the user asks.
`.trim();
    } else {
      systemContent += `
LANGUAGE RULES (FIXED):
- Always reply in this language: ${language}.
- Ignore the user's question language.
`.trim();
    }

    /* ----------------------------
       SECTOR CONTEXT
    -----------------------------*/
    if (sector && sector !== "auto") {
      systemContent += `
DOMAIN / SECTOR FOCUS:
- The selected sector is: ${sector}.
- If farming: talk about crops, soil, pests, weather, fertilizer.
- If schemes: explain eligibility, documents, benefits.
- If health: give simple guidance (NO diagnosis, NO medicine).
- If education: help with study, notes, career guidance.
- Even if the question is unrelated, gently connect to ${sector} when useful.
`.trim();
    }

    /* ----------------------------
       OPENAI REQUEST
    -----------------------------*/
    const response = await client.chat.completions.create({
      model: "gpt-4.1",
      messages: [
        { role: "system", content: systemContent },
        { role: "user", content: prompt },
      ],
    });

    const answer = response.choices?.[0]?.message?.content || "No response.";

    res.json({ answer });
  } catch (error) {
    console.error("❌ Chat error:", error);
    res.status(500).json({
      answer: "Server error. Please try again.",
    });
  }
});

/* ----------------------------------------------------------
   START SERVER
-----------------------------------------------------------*/
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 VisionX backend running on http://localhost:${PORT}`);
});
