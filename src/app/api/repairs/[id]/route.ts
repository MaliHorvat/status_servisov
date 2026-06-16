import { NextRequest, NextResponse } from "next/server";
import { createSupabaseAdmin } from "@/lib/supabase";
import { REPAIR_STATUSES, type RepairStatus } from "@/lib/constants";
import type { UpdateRepairInput } from "@/lib/types";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const body: UpdateRepairInput = await request.json();
    const supabase = createSupabaseAdmin();

    const { data: existing, error: fetchError } = await supabase
      .from("repairs")
      .select("*")
      .eq("id", id)
      .single();

    if (fetchError || !existing) {
      return NextResponse.json(
        { error: "Popravilo ni bilo najdeno" },
        { status: 404 }
      );
    }

    const updates: Record<string, unknown> = {};

    if (body.status !== undefined) {
      if (!REPAIR_STATUSES.includes(body.status as RepairStatus)) {
        return NextResponse.json(
          { error: "Neveljaven status" },
          { status: 400 }
        );
      }
      updates.status = body.status;
    }

    if (body.price !== undefined) {
      const price = Number(body.price);
      if (Number.isNaN(price) || price < 0) {
        return NextResponse.json(
          { error: "Neveljavna cena" },
          { status: 400 }
        );
      }
      updates.price = price;
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json(
        { error: "Ni podatkov za posodobitev" },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from("repairs")
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const statusChanged =
      body.status !== undefined && body.status !== existing.status;
    const becameReady =
      statusChanged && body.status === "Pripravljeno za prevzem";

    if (becameReady) {
      const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

      await fetch(`${appUrl}/api/send-sms`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: request.headers.get("cookie") || "",
        },
        body: JSON.stringify({
          type: "ready",
          phone: data.customer_phone,
          item_name: data.item_name,
          price: data.price,
        }),
      });
    }

    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ error: "Neveljavna zahteva" }, { status: 400 });
  }
}
