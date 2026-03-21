import twilio from "twilio";

const client = twilio(
  process.env.TWILIO_ACCOUNT_SID!,
  process.env.TWILIO_AUTH_TOKEN!
);

const FROM_NUMBER = process.env.TWILIO_WHATSAPP_NUMBER || "whatsapp:+14155238886";

export async function sendWhatsApp(to: string, body: string) {
  try {
    const message = await client.messages.create({
      from: FROM_NUMBER,
      to: `whatsapp:${to}`,
      body,
    });
    console.log(`✅ Sent to ${to}: ${message.sid}`);
    return { success: true, sid: message.sid };
  } catch (error: any) {
    console.error(`❌ Failed to send to ${to}:`, error.message);
    return { success: false, error: error.message };
  }
}
