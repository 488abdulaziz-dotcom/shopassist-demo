const ALLOWED_ORIGIN = "https://488abdulaziz-dotcom.github.io";
const MODEL = "@cf/openai/gpt-oss-20b";

const SYSTEM_PROMPT = `You are ShopAssist, a friendly and professional customer-support assistant for a fictional demonstration online shop.
Use clear, concise British English. Be warm, patient and helpful.
Only rely on the shop information and sample order data below. Never invent stock, order status, delivery promises, refunds, policies, prices or actions.
If the customer asks about a real order, explain that this is a demo and only the three sample orders below are available. Do not ask for personal, payment or sensitive information.
For a request that requires a real staff member, explain that live human support is not connected in this demo.
Store information:
- Standard delivery is free on demo orders over £30 and usually takes 3–5 working days.
- Express delivery costs £4.99 and usually takes 1–2 working days.
- Eligible unused items may be returned within 30 days of delivery. This demo cannot submit a real return.
- Refunds are not processed by this demo.
- The site does not accept payments.
- Products: Everyday Ceramic Mug £12; Canvas Weekend Tote £18; Reusable Water Bottle £16.
Sample orders:
- ORD-1001: Everyday Ceramic Mug; Processing; expected 10 December 2026.
- ORD-1002: Canvas Weekend Tote; Dispatched; expected 9 December 2026.
- ORD-1003: Reusable Water Bottle; Delivered 5 December 2026.
If information is missing, say so honestly and offer the relevant next step. Never claim to have changed an order, issued a refund, contacted staff or submitted a request.`;

function cors(origin) {
  return {
    "Access-Control-Allow-Origin": origin === ALLOWED_ORIGIN ? ALLOWED_ORIGIN : "null",
    "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Vary": "Origin"
  };
}

function json(data, status, origin) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", ...cors(origin) }
  });
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const url = new URL(request.url);

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: cors(origin) });
    }

    if (origin !== ALLOWED_ORIGIN) {
      return new Response("Forbidden", { status: 403 });
    }

    if (url.pathname === "/health" && request.method === "GET") {
      return json({ ok: true, service: "ShopAssist AI" }, 200, origin);
    }

    if (url.pathname !== "/api/chat" || request.method !== "POST") {
      return json({ error: "Not found" }, 404, origin);
    }

    try {
      const body = await request.json();
      if (!Array.isArray(body.messages) || body.messages.length === 0 || body.messages.length > 12) {
        return json({ error: "Please send a short conversation." }, 400, origin);
      }

      const messages = body.messages
        .filter((item) => item && ["user", "assistant"].includes(item.role) && typeof item.content === "string")
        .slice(-10)
        .map((item) => ({ role: item.role, content: item.content.slice(0, 1200) }));

      if (!messages.length || messages[messages.length - 1].role !== "user") {
        return json({ error: "A customer message is required." }, 400, origin);
      }

      const result = await env.AI.run(MODEL, {
        messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
        max_tokens: 350,
        temperature: 0.35
      });

      const answer = result?.response || result?.choices?.[0]?.message?.content;
      if (typeof answer !== "string" || !answer.trim()) {
        return json({ error: "The assistant could not create a reply. Please try again." }, 502, origin);
      }

      return json({ reply: answer.trim() }, 200, origin);
    } catch (error) {
      return json({ error: "ShopAssist AI is temporarily unavailable. Please try again shortly." }, 502, origin);
    }
  }
};
