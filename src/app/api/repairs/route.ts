import { NextRequest, NextResponse } from "next/server";
import { createSupabaseAdmin } from "@/lib/supabase";
import { generatePublicId } from "@/lib/public-id";
import type { CreateRepairInput } from "@/lib/types";

export async function GET() {
  const supabase = createSupabaseAdmin();

  const { data, error } = await supabase
    .from("repairs")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}

export async function POST(request: NextRequest) {
  try {
    const body: CreateRepairInput = await request.json();
    const { customer_name, customer_phone, item_name } = body;

    if (!customer_name?.trim() || !customer_phone?.trim() || !item_name?.trim()) {
      return NextResponse.json(
        { error: "Vsa polja so obvezna" },
        { status: 400 }
      );
    }

    const public_id = generatePublicId();
    const supabase = createSupabaseAdmin();

    const { data, error } = await supabase
      .from("repairs")
      .insert({
        public_id,
        customer_name: customer_name.trim(),
        customer_phone: customer_phone.trim(),
        item_name: item_name.trim(),
        status: "Sprejeto",
        price: 0,
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

    await fetch(`${appUrl}/api/send-sms`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: request.headers.get("cookie") || "",
      },
      body: JSON.stringify({
        type: "accepted",
        phone: data.customer_phone,
        item_name: data.item_name,
        public_id: data.public_id,
      }),
    });

    return NextResponse.json(data, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Neveljavna zahteva" }, { status: 400 });
  }
}
