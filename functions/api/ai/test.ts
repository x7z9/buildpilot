export async function onRequestPost(context: any) {
  const { request, env } = context;
  try {
    const body = await request.json();
    return new Response(JSON.stringify({ 
      status: "ok", 
      provider: body?.provider || "gemini", 
      hasApiKey: !!env.GEMINI_API_KEY 
    }), {
      headers: { "Content-Type": "application/json" }
    });
  } catch (error) {
    return new Response(JSON.stringify({ status: "error" }), { status: 400 });
  }
}
