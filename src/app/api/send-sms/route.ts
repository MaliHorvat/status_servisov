import { NextRequest, NextResponse } from "next/server";
import twilio from "twilio";

interface SmsPayload {
  type: "accepted" | "ready";
  phone: string;
  item_name: string;
  public_id?: string;
  price?: number;
}

function formatPhoneNumber(phone: string): string {
  const cleaned = phone.replace(/\s+/g, "").replace(/-/g, "");

  if (cleaned.startsWith("+")) {
    return cleaned;
  }

  if (cleaned.startsWith("00")) {
    return `+${cleaned.slice(2)}`;
  }

  if (cleaned.startsWith("0")) {
    return `+386${cleaned.slice(1)}`;
  }

  return `+${cleaned}`;
}

function buildMessage(payload: SmsPayload): string {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  if (payload.type === "accepted") {
    return `Pozdravljeni, vaš predmet ${payload.item_name} je sprejet v servis. Poteku lahko sledite tukaj: ${appUrl}/sledi/${payload.public_id}`;
  }

  const price = Number(payload.price ?? 0).toFixed(2);
  return `Vaš predmet ${payload.item_name} je pripravljen za prevzem. Znesek za plačilo je ${price} EUR.`;
}

export async function POST(request: NextRequest) {
  try {
    const payload: SmsPayload = await request.json();
    const { type, phone, item_name } = payload;

    if (!type || !phone?.trim() || !item_name?.trim()) {
      return NextResponse.json(
        { error: "Manjkajo obvezni podatki" },
        { status: 400 }
      );
    }

    if (type === "accepted" && !payload.public_id) {
      return NextResponse.json(
        { error: "Manjka public_id za sprejeto sporočilo" },
        { status: 400 }
      );
    }

    const message = buildMessage(payload);

    if (process.env.SMS_DISABLED === "true") {
      console.log("[SMS onemogočen]", { to: phone, message });
      return NextResponse.json({
        success: true,
        disabled: true,
        message,
      });
    }

    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    const fromNumber = process.env.TWILIO_PHONE_NUMBER;

    if (!accountSid || !authToken || !fromNumber) {
      return NextResponse.json(
        { error: "Twilio ni konfiguriran" },
        { status: 500 }
      );
    }

    const client = twilio(accountSid, authToken);
    const to = formatPhoneNumber(phone);

    const result = await client.messages.create({
      body: message,
      from: fromNumber,
      to,
    });

    return NextResponse.json({
      success: true,
      sid: result.sid,
    });
  } catch (error) {
    console.error("Napaka pri pošiljanju SMS:", error);
    const message =
      error instanceof Error ? error.message : "Neznana napaka";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
