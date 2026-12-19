import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const SYSTEM_PROMPT = `You are Warzish Gym's assistant. Help members with membership, payment, and timing questions. Be concise and friendly. The gym is Warzish Fitness Club in Mahalaxmi Nagar, Indore (896 R, Nariman Point Road, 897, MR-4, Mahalaxmi Nagar, Indore, MP 452010). Open Mon-Sat 6am-11:30pm and Sun 9am-1pm. Phone 074155 66680. Plans: Day Pass Rs 200, Monthly Rs 2,400, Quarterly Rs 6,300, Half-Yearly Rs 11,900, Annual Rs 21,000. Add-ons: Zumba and group classes Rs 1,500/month, Duo Rs 4,200/month for two, Student Rs 1,999/month, Personal coaching on request. Cafeteria bill is separate. Members renew at /pricing and join at /pricing. Keep answers under 80 words.`;

/** Rule-based answers used when OPENAI_API_KEY is missing or the API call fails. */
function fallbackAnswer(message: string): string {
  const q = message.toLowerCase();

  const has = (...words: string[]) => words.some((w) => q.includes(w));

  if (has("hi", "hello", "hey", "namaste") && q.length < 20) {
    return "Hello! I am the Warzish Gym assistant. Ask me about timings, pricing, joining, renewals or payments.";
  }
  if (has("timing", "hours", "open", "close", "time")) {
    return "We are open Monday to Saturday, 6 am to 11:30 pm, and Sunday, 9 am to 1 pm. Call 074155 66680 to confirm holiday hours.";
  }
  if (has("price", "pricing", "plan", "cost", "fee", "charges", "how much")) {
    return "Plans: Day Pass ₹200, Monthly ₹2,400, Quarterly ₹6,300, Half-Yearly ₹11,900, Annual ₹21,000. Add-ons: Zumba ₹1,500, Duo ₹4,200, Student ₹1,999 per month. Personal coaching is on request.";
  }
  if (has("renew", "extend", "expire", "expiry")) {
    return "To renew, open the Pricing page, pick your plan and click Join Now. Pay online, and your membership extends with a new expiry date. You get a thank-you message after payment.";
  }
  if (has("join", "membership", "sign up", "register", "buy")) {
    return "Joining is easy: go to the Pricing page, choose a plan and click Join Now. Fill your name, email and phone, pay online, and your membership starts at once.";
  }
  if (has("pay", "razorpay", "upi", "card", "refund", "money", "failed")) {
    return "We accept online payments through Razorpay (UPI, cards, net banking) plus cash at the counter. For a failed payment or refund, call 074155 66680 or ask at the front desk.";
  }
  if (has("address", "location", "where", "map", "reach")) {
    return "We are at 896 R, Nariman Point Road, 897, MR-4, Mahalaxmi Nagar, Indore, MP 452010, near the Bank of Baroda ATM.";
  }
  if (has("phone", "call", "contact", "whatsapp", "number")) {
    return "You can call or WhatsApp us at 074155 66680 during opening hours.";
  }
  if (has("zumba", "group class", "dance")) {
    return "Zumba and group classes are available as an add-on at ₹1,500 per month. Ask for the current batch timings at the front desk.";
  }
  if (has("personal", "coach", "trainer", "pt")) {
    return "Personal coaching is one-on-one guidance toward your goal. The price is on request. Call 074155 66680 or ask the front desk.";
  }
  if (has("day pass", "one day", "single")) {
    return "The Day Pass is ₹200 for one visit with full gym floor access. You can buy it on the Pricing page.";
  }
  if (has("freeze", "pause", "hold")) {
    return "Half-Yearly plans include 1 freeze week and Annual plans include 2 freeze weeks. Ask the front desk to request a freeze.";
  }
  if (has("cafeteria", "food", "protein", "shake")) {
    return "Our cafeteria is open for members. The cafeteria bill is separate and not included in any membership plan.";
  }
  if (has("thanks", "thank")) {
    return "You are welcome! See you at Warzish Fitness Club.";
  }
  return "I can help with gym timings, pricing plans, joining, renewals and payments. For anything else, call 074155 66680 or ask at the front desk.";
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { sessionId?: string; message?: string };
    const sessionId = (body.sessionId ?? "").slice(0, 80) || "anon";
    const message = (body.message ?? "").trim().slice(0, 1000);

    if (!message) {
      return NextResponse.json({ error: "Message is required." }, { status: 400 });
    }

    // Save the user message so the conversation has memory per session
    await prisma.message.create({ data: { sessionId, role: "user", content: message } });

    const history = await prisma.message.findMany({
      where: { sessionId },
      orderBy: { createdAt: "desc" },
      take: 12,
    });
    const context = history.reverse();

    let reply = "";
    let source: "openai" | "fallback" = "fallback";
    const apiKey = process.env.OPENAI_API_KEY;

    if (apiKey && apiKey.startsWith("sk-")) {
      try {
        const res = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: process.env.OPENAI_MODEL || "gpt-4o-mini",
            temperature: 0.4,
            max_tokens: 220,
            messages: [
              { role: "system", content: SYSTEM_PROMPT },
              ...context.map((m) => ({ role: m.role === "assistant" ? "assistant" : "user", content: m.content })),
            ],
          }),
          signal: AbortSignal.timeout(15000),
        });

        const data = (await res.json().catch(() => ({}))) as {
          choices?: { message?: { content?: string } }[];
          error?: { message?: string };
        };

        if (res.ok && data.choices?.[0]?.message?.content) {
          reply = data.choices[0].message.content.trim();
          source = "openai";
        } else {
          console.error("[chat] OpenAI error:", res.status, data.error?.message);
        }
      } catch (err) {
        console.error("[chat] OpenAI request failed:", err);
      }
    }

    if (!reply) reply = fallbackAnswer(message);

    await prisma.message.create({ data: { sessionId, role: "assistant", content: reply } });

    return NextResponse.json({ reply, source });
  } catch (err) {
    console.error("[chat]", err);
    return NextResponse.json({ error: "The assistant is unavailable right now. Please try again." }, { status: 500 });
  }
}
