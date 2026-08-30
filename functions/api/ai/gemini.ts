export async function onRequestPost(context: any) {
  const { request, env } = context;
  
  try {
    const body = await request.json();
    const { prompt, systemPrompt, model } = body;
    const apiKey = env.GEMINI_API_KEY;
    
    if (!apiKey) {
      return new Response(JSON.stringify({ error: "GEMINI_API_KEY is not configured on server" }), { 
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }

    const modelName = model || "gemini-2.5-flash";
    const startTime = Date.now();
    
    const contents = [];
    if (systemPrompt) {
      contents.push({ role: "user", parts: [{ text: `[SYSTEM INSTRUCTIONS]:\n${systemPrompt}` }] });
      contents.push({ role: "model", parts: [{ text: "Acknowledged statutory rules and Indian Building Design directives." }] });
    }
    contents.push({ role: "user", parts: [{ text: prompt }] });

    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`;
    
    const geminiResponse = await fetch(apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ contents })
    });

    if (!geminiResponse.ok) {
      const errorText = await geminiResponse.text();
      throw new Error(`Gemini API Error: ${geminiResponse.status} ${errorText}`);
    }

    const data = await geminiResponse.json();
    const latencyMs = Date.now() - startTime;
    
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text || "";

    return new Response(JSON.stringify({
      text,
      latencyMs,
      model: modelName,
      tokensUsed: {
        promptTokens: data.usageMetadata?.promptTokenCount || Math.round((prompt.length + (systemPrompt?.length || 0)) / 4),
        completionTokens: data.usageMetadata?.candidatesTokenCount || Math.round(text.length / 4),
        totalTokens: data.usageMetadata?.totalTokenCount || Math.round(((prompt.length + (systemPrompt?.length || 0)) + text.length) / 4)
      }
    }), {
      headers: { "Content-Type": "application/json" }
    });

  } catch (error: any) {
    console.error("Gemini API server error:", error);
    return new Response(JSON.stringify({ error: error.message || "Failed to generate AI content" }), { 
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
}
