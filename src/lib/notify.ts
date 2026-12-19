import { formatINR, normalizePhone } from "./utils";

export type NotifyResult = {
  channel: string;
  to: string;
  body: string;
  status: "SENT" | "LOGGED" | "FAILED";
  providerId: string | null;
};

const TWILIO_API = "https://api.twilio.com/2010-04-01/Accounts";

function twilioConfigured() {
  const sid = process.env.TWILIO_SID;
  const token = process.env.TWILIO_TOKEN;
  const from = process.env.TWILIO_FROM;
  return Boolean(sid && token && from && !sid.startsWith("your_"));
}

/**
 * Sends the "thank you for joining + payment received" message.
 * - With Twilio keys: sends via WhatsApp (or SMS when TWILIO_FROM has no
 *   "whatsapp:" prefix and the recipient is given as a plain number).
 * - Without keys: logs the message to the server console (dev mock).
 */
export async function sendWelcomeMessage(params: {
  name: string;
  phone: string;
  amount: number;
  planName: string;
  expiryDate: Date;
}): Promise<NotifyResult> {
  const { name, phone, amount, planName, expiryDate } = params;
  const expiry = expiryDate.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  const body = `Thank you for joining Warzish Fitness Club, ${name}! Payment of ${formatINR(amount)} received. Your ${planName} membership is active until ${expiry}.`;

  const to = normalizePhone(phone);

  if (!twilioConfigured()) {
    console.log(`\n[notify:dev] WhatsApp/SMS NOT sent (Twilio not configured).\n  to: ${to}\n  body: ${body}\n`);
    return { channel: "whatsapp", to, body, status: "LOGGED", providerId: null };
  }

  try {
    const sid = process.env.TWILIO_SID!;
    const token = process.env.TWILIO_TOKEN!;
    const rawFrom = process.env.TWILIO_FROM!;
    const isWhatsApp = rawFrom.startsWith("whatsapp:") || !/^\+?\d+$/.test(rawFrom);
    const from = rawFrom.startsWith("whatsapp:") || !isWhatsApp ? rawFrom : `whatsapp:${rawFrom}`;
    const recipient = !isWhatsApp && !from.startsWith("whatsapp:") ? to : `whatsapp:${to}`;
    const finalFrom = from.startsWith("whatsapp:") ? from : `whatsapp:${from}`;

    const res = await fetch(`${TWILIO_API}/${sid}/Messages.json`, {
      method: "POST",
      headers: {
        Authorization: "Basic " + Buffer.from(`${sid}:${token}`).toString("base64"),
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({ To: recipient, From: finalFrom, Body: body }).toString(),
    });

    const data = (await res.json().catch(() => ({}))) as { sid?: string; message?: string };
    if (!res.ok) {
      console.error("[notify] Twilio error:", res.status, data?.message ?? data);
      return { channel: "whatsapp", to, body, status: "FAILED", providerId: null };
    }
    console.log(`[notify] WhatsApp message sent to ${to} (${data.sid})`);
    return { channel: "whatsapp", to, body, status: "SENT", providerId: data.sid ?? null };
  } catch (err) {
    console.error("[notify] Twilio request failed:", err);
    return { channel: "whatsapp", to, body, status: "FAILED", providerId: null };
  }
}
