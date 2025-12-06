const express = require("express");
const { generateAnswer } = require("../openaiClient");

const router = express.Router();

router.post("/", async (req, res) => {
  const { domain = "general", language = "hi", query } = req.body || {};

  if (!query || !query.trim()) {
    return res.status(400).json({ error: "Query is required." });
  }

    const languageNames = {
    hi: "Hindi",
    en: "English",
    mr: "Marathi",
    te: "Telugu",
    ta: "Tamil",
    kn: "Kannada",
    bn: "Bengali",
    gu: "Gujarati",
  };

  const languageName = languageNames[language] || language;

  const prompt = `Domain: ${domain}
Language: ${languageName}
User question: ${query}
Answer clearly in ${languageName} using simple words suitable for a rural Indian user. If the user wrote in another language, reply in ${languageName}.`;

  const answer = await generateAnswer(prompt);

  if (!answer) {
    return res
      .status(500)
      .json({ error: "Failed to get response from AI (Groq)." });
  }

  return res.json({ answer });
});

module.exports = router;
