const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const LIMITS = {
  name: 100,
  email: 254,
  phone: 40,
  select: 150,
  description: 2000,
};

function cleanString(value) {
  return typeof value === "string" ? value.trim() : "";
}

function validateLength(value, min, max, fieldName) {
  if (value.length < min || value.length > max) {
    return `${fieldName} must be between ${min} and ${max} characters`;
  }
  return null;
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method Not Allowed" });
  }

  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!token || !chatId) {
    return res.status(500).json({ error: "Telegram integration is not configured" });
  }

  let body = req.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ error: "Invalid JSON payload" });
    }
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return res.status(400).json({ error: "Invalid request body" });
  }

  // Honeypot anti-spam check: silently accept bot submissions without forwarding
  if (cleanString(body.website).length > 0) {
    return res.status(200).json({ ok: true });
  }

  const source = cleanString(body.source) || "connect";
  const email = cleanString(body.email);

  if (!EMAIL_RE.test(email) || email.length > LIMITS.email) {
    return res.status(400).json({ error: "Valid email is required" });
  }

  let text = "";

  if (source === "newsletter") {
    text = `📩 Newsletter Subscription\n\nEmail: ${email}`;
  } else if (source === "happen") {
    const firstname = cleanString(body.firstname);
    const secondname = cleanString(body.secondname);
    const description = cleanString(body.description);

    const err =
      validateLength(firstname, 1, LIMITS.name, "firstname") ||
      validateLength(secondname, 1, LIMITS.name, "secondname") ||
      validateLength(description, 1, LIMITS.description, "description");
    if (err) {
      return res.status(400).json({ error: err });
    }

    text = [
      "🏡 New Inquiry (Happen)",
      `FirstName: ${firstname}`,
      `LastName: ${secondname}`,
      `Email: ${email}`,
      `Description: ${description}`,
    ].join("\n");
  } else if (source === "connect") {
    const firstname = cleanString(body.firstname);
    const secondname = cleanString(body.secondname);
    const phone = cleanString(body.phone);
    const inquiry = cleanString(body.inquiry);
    const hear = cleanString(body.hear);
    const description = cleanString(body.description);

    const err =
      validateLength(firstname, 1, LIMITS.name, "firstname") ||
      validateLength(secondname, 1, LIMITS.name, "secondname") ||
      validateLength(phone, 1, LIMITS.phone, "phone") ||
      validateLength(inquiry, 1, LIMITS.select, "inquiry") ||
      validateLength(hear, 1, LIMITS.select, "hear") ||
      validateLength(description, 1, LIMITS.description, "description");
    if (err) {
      return res.status(400).json({ error: err });
    }

    text = [
      "🏡 New Contact Request",
      `FirstName: ${firstname}`,
      `LastName: ${secondname}`,
      `Email: ${email}`,
      `Phone: ${phone}`,
      `Inquiry: ${inquiry}`,
      `Heard From: ${hear}`,
      `Message: ${description}`,
    ].join("\n");
  } else {
    return res.status(400).json({ error: "Unknown form source" });
  }

  try {
    const tgRes = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text,
      }),
    });

    if (!tgRes.ok) {
      return res.status(502).json({ error: "Failed to deliver message to Telegram" });
    }

    return res.status(200).json({ ok: true });
  } catch {
    return res.status(502).json({ error: "Telegram request failed" });
  }
}
