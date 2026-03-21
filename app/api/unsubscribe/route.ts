import { NextResponse } from "next/server";
import { getMembers, saveMembers } from "@/lib/gym";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { phone } = body;

    if (!phone) {
      return NextResponse.json({ error: "Phone number required" }, { status: 400 });
    }

    const cleaned = phone.replace(/[^0-9+]/g, "");
    const members = await getMembers();
    const member = members.find((m) => m.phone === cleaned);

    if (!member) {
      return NextResponse.json({ error: "Number not found" }, { status: 404 });
    }

    await saveMembers(members.filter((m) => m.phone !== cleaned));
    return NextResponse.json({ success: true, message: "Unsubscribed. We're disappointed." });
  } catch (error) {
    console.error("Unsubscribe error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
