// Aggressive gym motivation messages — rotated daily
export const MESSAGES: string[] = [
  "🏋️ GET UP. GET TO THE GYM. NO EXCUSES.",
  "🔥 Your future self is watching. Don't disappoint them.",
  "💀 Rest days are for the weak. Today is NOT a rest day.",
  "⚡ The iron doesn't care about your feelings. MOVE.",
  "👊 Every rep you skip is a rep someone else is doing.",
  "🏋️ Pain is temporary. Being out of shape is forever.",
  "🚨 The gym is open. Your excuses are closed.",
  "💪 Nobody cares. Work harder.",
  "🔥 You signed up for this. Now get up and GO.",
  "⚡ Champions train. Losers complain. Which one are you?",
  "💀 Your muscles won't build themselves. GET MOVING.",
  "👊 The only workout you regret is the one you didn't do.",
  "🏋️ Discipline > Motivation. Get to the gym NOW.",
  "🔥 You're one workout away from a better mood.",
  "⚡ Stop reading this and start lifting.",
];

export function getTodaysMessage(): string {
  // Use day-of-year to rotate messages predictably
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const diff = now.getTime() - start.getTime();
  const dayOfYear = Math.floor(diff / (1000 * 60 * 60 * 24));
  return MESSAGES[dayOfYear % MESSAGES.length];
}

export function getPersonalMessage(name: string): string {
  const msg = getTodaysMessage();
  return `${name}, ${msg}`;
}

export interface Member {
  id: string;
  name: string;
  phone: string;         // E.164 format: +447700900000
  timezone: string;       // IANA timezone: Europe/London
  reminderHour: number;   // 0-23 in their local timezone
  active: boolean;
  joinedAt: string;       // ISO date string
}

// Simple file-based storage using Vercel KV alternative (JSON in /tmp for demo,
// but you should swap to Vercel KV, Upstash Redis, or a database for production)
import { readFile, writeFile, mkdir } from "fs/promises";
import path from "path";

const DATA_DIR = "/tmp/gymbot-data";
const MEMBERS_FILE = path.join(DATA_DIR, "members.json");

async function ensureDataDir() {
  try {
    await mkdir(DATA_DIR, { recursive: true });
  } catch {}
}

export async function getMembers(): Promise<Member[]> {
  await ensureDataDir();
  try {
    const data = await readFile(MEMBERS_FILE, "utf-8");
    return JSON.parse(data);
  } catch {
    return [];
  }
}

export async function saveMembers(members: Member[]): Promise<void> {
  await ensureDataDir();
  await writeFile(MEMBERS_FILE, JSON.stringify(members, null, 2));
}

export async function addMember(member: Omit<Member, "id" | "joinedAt" | "active">): Promise<Member> {
  const members = await getMembers();
  
  // Check for duplicates
  if (members.find((m) => m.phone === member.phone)) {
    throw new Error("This number is already signed up");
  }

  const newMember: Member = {
    ...member,
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    active: true,
    joinedAt: new Date().toISOString(),
  };

  members.push(newMember);
  await saveMembers(members);
  return newMember;
}

export async function removeMember(id: string): Promise<void> {
  const members = await getMembers();
  await saveMembers(members.filter((m) => m.id !== id));
}
