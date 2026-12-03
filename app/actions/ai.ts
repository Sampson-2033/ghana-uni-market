"use server";

export async function askAI(prompt: string) {
  if (!process.env.OPENROUTER_API_KEY) {
    return "AI is not configured yet. Please add the OPENROUTER_API_KEY to your .env.local file.";
  }

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://ghanaunimarket.com",
        "X-Title": "Ghana UNI Market",
      },
      body: JSON.stringify({
        model: "openrouter/free", // <-- Use the router instead of a specific model
        messages: [
          {
            role: "system",
            content: "You are the Ghana UNI Market AI Assistant. You help university students in Ghana buy and sell items safely on campus. Keep your answers short, friendly, and helpful. If they ask about safe trading, remind them to meet in public places on campus and inspect items before paying."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        temperature: 0.7,
        max_tokens: 250,
      }),
    });

    const data = await response.json();
    
    if (data.error) {
      console.error("OpenRouter Error:", data.error);
      return "Sorry, the AI is currently offline. " + data.error.message;
    }

    return data.choices[0]?.message?.content || "Sorry, I couldn't process that request.";
  } catch (error) {
    console.error("AI Error:", error);
    return "Sorry, the AI assistant is currently offline. Please try again later.";
  }
}