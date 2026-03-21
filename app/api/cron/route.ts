import { NextResponse } from "next/server";
import { getMembers, getPersonalMessage } from "@/lib/gym";
import { sendWhatsApp } from "@/lib/twilio";

export async function GET(request: Request) {
  // Verify cron secret (Vercel sends this automatically for cron jobs)
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const members = await getMembers();
  const activeMembers = members.filter((m) => m.active);

  if (activeMembers.length === 0) {
    return NextResponse.json({ message: "No active members", sent: 0 });
  }

  const results: { phone: string; success: boolean; error?: string }[] = [];

  for (const member of activeMembers) {
    // Get current hour in member's timezone
    const now = new Date();
    let memberHour: number;
    try {
      const formatter = new Intl.DateTimeFormat("en-US", {
        timeZone: member.timezone,
        hour: "numeric",
        hour12: false,
      });
      memberHour = parseInt(formatter.format(now), 10);
    } catch {
      // Fallback to UTC if timezone is invalid
      memberHour = now.getUTCHours();
    }

    // Only send if it's their reminder hour
    if (memberHour !== member.reminderHour) {
      continue;
    }

    const message = getPersonalMessage(member.name);
    const result = await sendWhatsApp(member.phone, message);
    results.push({
      phone: member.phone,
      success: result.success,
      error: result.success ? undefined : result.error,
    });

    // Small delay between messages to avoid rate limits
    await new Promise((resolve) => setTimeout(resolve, 500));
  }

  console.log(`📤 Cron complete: ${results.filter((r) => r.success).length}/${results.length} sent`);

  return NextResponse.json({
    message: "Cron complete",
    sent: results.filter((r) => r.success).length,
    failed: results.filter((r) => !r.success).length,
    results,
  });
}
