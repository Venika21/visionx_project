const dotenv = require("dotenv");

dotenv.config();

const GROQ_API_KEY = process.env.GROQ_API_KEY;

if (!GROQ_API_KEY) {
  console.warn("⚠️ GROQ_API_KEY not set in .env file");
}

// This function calls Groq's Llama 3.1 model
async function generateAnswer(prompt) {
  try {
    const response = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${GROQ_API_KEY}`,
        },
        body: JSON.stringify({
          model: "llama-3.1-8b-instant",
          messages: [
            {
              role: "system",
              content:
                "You are a helpful assistant for rural Indian users. Use very simple language.",
            },
            { role: "user", content: prompt },
          ],
        }),
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      console.error("Groq API error:", errorData);
      throw new Error("Groq API returned an error");
    }

    const data = await response.json();
    const answer = data.choices?.[0]?.message?.content || "No answer.";

    return answer;
  } catch (err) {
    console.error("Groq fetch error:", err);
    return null;
  }
}

module.exports = { generateAnswer };
