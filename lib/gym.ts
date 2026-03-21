// ─────────────────────────────────────────────────────
// Storage layer — Upstash Redis (production) or /tmp JSON (local dev)
// ─────────────────────────────────────────────────────

export interface Member {
  id: string;
  name: string;
  phone: string;         // E.164: +447700900000
  timezone: string;       // IANA: Europe/London
  reminderHour: number;   // 0-23 in their local timezone
  active: boolean;
  joinedAt: string;       // ISO date
}

// ── Messages ────────────────────────────────────────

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
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const diff = now.getTime() - start.getTime();
  const dayOfYear = Math.floor(diff / (1000 * 60 * 60 * 24));
  return MESSAGES[dayOfYear % MESSAGES.length];
}

export function getPersonalMessage(name: string): string {
  return `${name}, ${getTodaysMessage()}`;
}

// ── Storage abstraction ─────────────────────────────

const REDIS_KEY = "gymbot:members";

function useRedis(): boolean {
  return !!(process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN);
}

// --- Redis storage ---
async function getRedis() {
  const { Redis } = await import("@upstash/redis");
  return new Redis({
    url: process.env.UPSTASH_REDIS_REST_URL!,
    token: process.env.UPSTASH_REDIS_REST_TOKEN!,
  });
}

async function getMembersRedis(): Promise<Member[]> {
  const redis = await getRedis();
  const data = await redis.get<Member[]>(REDIS_KEY);
  return data || [];
}

async function saveMembersRedis(members: Member[]): Promise<void> {
  const redis = await getRedis();
  await redis.set(REDIS_KEY, members);
}

// --- File storage (local dev fallback) ---
import { readFile, writeFile, mkdir } from "fs/promises";
import path from "path";

const DATA_DIR = "/tmp/gymbot-data";
const MEMBERS_FILE = path.join(DATA_DIR, "members.json");

async function ensureDir() {
  try { await mkdir(DATA_DIR, { recursive: true }); } catch {}
}

async function getMembersFile(): Promise<Member[]> {
  await ensureDir();
  try {
    const data = await readFile(MEMBERS_FILE, "utf-8");
    return JSON.parse(data);
  } catch {
    return [];
  }
}

async function saveMembersFile(members: Member[]): Promise<void> {
  await ensureDir();
  await writeFile(MEMBERS_FILE, JSON.stringify(members, null, 2));
}

// ── Public API ──────────────────────────────────────

export async function getMembers(): Promise<Member[]> {
  return useRedis() ? getMembersRedis() : getMembersFile();
}

export async function saveMembers(members: Member[]): Promise<void> {
  return useRedis() ? saveMembersRedis(members) : saveMembersFile(members);
}

export async function addMember(
  member: Omit<Member, "id" | "joinedAt" | "active">
): Promise<Member> {
  const members = await getMembers();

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
