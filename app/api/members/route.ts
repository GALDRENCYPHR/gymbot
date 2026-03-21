import { NextResponse } from "next/server";
import { getMembers, removeMember, saveMembers } from "@/lib/gym";

// GET — list all members (password protected)
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const password = searchParams.get("password");

  if (password !== process.env.ADMIN_PASSWORD) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const members = await getMembers();
  return NextResponse.json({ members });
}

// DELETE — remove a member
export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const password = searchParams.get("password");
  const id = searchParams.get("id");

  if (password !== process.env.ADMIN_PASSWORD) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!id) {
    return NextResponse.json({ error: "Missing member id" }, { status: 400 });
  }

  await removeMember(id);
  return NextResponse.json({ success: true });
}

// PATCH — toggle active status
export async function PATCH(request: Request) {
  const { searchParams } = new URL(request.url);
  const password = searchParams.get("password");

  if (password !== process.env.ADMIN_PASSWORD) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { id } = body;

  if (!id) {
    return NextResponse.json({ error: "Missing member id" }, { status: 400 });
  }

  const members = await getMembers();
  const updated = members.map((m) =>
    m.id === id ? { ...m, active: !m.active } : m
  );
  await saveMembers(updated);

  const member = updated.find((m) => m.id === id);
  return NextResponse.json({ success: true, member });
}
