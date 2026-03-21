import { NextResponse } from "next/server";
import { addMember } from "@/lib/gym";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, phone, timezone, reminderHour } = body;

    // Validation
    if (!name || !phone || !timezone || reminderHour === undefined) {
      return NextResponse.json(
        { error: "Missing required fields: name, phone, timezone, reminderHour" },
        { status: 400 }
      );
    }

    // Clean phone number — must be E.164
    const cleaned = phone.replace(/[^0-9+]/g, "");
    if (!cleaned.startsWith("+") || cleaned.length < 11) {
      return NextResponse.json(
        { error: "Phone must be in E.164 format with country code (e.g. +447700900000)" },
        { status: 400 }
      );
    }

    const hour = parseInt(reminderHour, 10);
    if (isNaN(hour) || hour < 0 || hour > 23) {
      return NextResponse.json(
        { error: "reminderHour must be 0-23" },
        { status: 400 }
      );
    }

    const member = await addMember({
      name: name.trim(),
      phone: cleaned,
      timezone,
      reminderHour: hour,
    });

    return NextResponse.json({ success: true, member }, { status: 201 });
  } catch (error: any) {
    if (error.message === "This number is already signed up") {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }
    console.error("Subscribe error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
