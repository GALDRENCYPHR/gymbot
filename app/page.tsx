"use client";

import { useState, useEffect } from "react";

const TIMEZONES = [
  "Europe/London",
  "Europe/Dublin",
  "Europe/Paris",
  "Europe/Berlin",
  "Europe/Moscow",
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "Africa/Lagos",
  "Asia/Dubai",
  "Asia/Kolkata",
  "Asia/Tokyo",
  "Asia/Shanghai",
  "Australia/Sydney",
  "Pacific/Auckland",
];

const HOURS = Array.from({ length: 24 }, (_, i) => ({
  value: i,
  label: `${i.toString().padStart(2, "0")}:00`,
}));

const ROTATING_MSGS = [
  "GET UP. GET TO THE GYM. NO EXCUSES.",
  "Your future self is watching. Don't disappoint them.",
  "The iron doesn't care about your feelings. MOVE.",
  "Every rep you skip is a rep someone else is doing.",
  "Nobody cares. Work harder.",
  "The gym is open. Your excuses are closed.",
  "Discipline beats motivation. Every. Single. Time.",
  "You're one workout away from a better mood.",
];

interface Member {
  id: string;
  name: string;
  phone: string;
  timezone: string;
  reminderHour: number;
  active: boolean;
  joinedAt: string;
}

export default function Home() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [timezone, setTimezone] = useState("Europe/London");
  const [reminderHour, setReminderHour] = useState(6);
  const [status, setStatus] = useState<{
    type: "success" | "error";
    msg: string;
  } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [msgIdx, setMsgIdx] = useState(0);
  const [animIn, setAnimIn] = useState(false);

  // Admin
  const [showAdmin, setShowAdmin] = useState(false);
  const [adminPw, setAdminPw] = useState("");
  const [adminAuth, setAdminAuth] = useState(false);
  const [members, setMembers] = useState<Member[]>([]);
  const [loadingMembers, setLoadingMembers] = useState(false);

  useEffect(() => {
    setTimeout(() => setAnimIn(true), 80);
    const iv = setInterval(
      () => setMsgIdx((p) => (p + 1) % ROTATING_MSGS.length),
      3200
    );
    return () => clearInterval(iv);
  }, []);

  const handleSubmit = async () => {
    if (!name.trim()) {
      setStatus({ type: "error", msg: "What's your name?" });
      return;
    }
    const cleaned = phone.replace(/[^0-9+]/g, "");
    if (!cleaned.startsWith("+") || cleaned.length < 11) {
      setStatus({
        type: "error",
        msg: "Need a valid number with country code (e.g. +447700900000)",
      });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          phone: cleaned,
          timezone,
          reminderHour,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus({ type: "error", msg: data.error || "Something went wrong" });
      } else {
        setStatus({
          type: "success",
          msg: `${name.trim()} is locked in. Daily messages at ${reminderHour.toString().padStart(2, "0")}:00. No mercy.`,
        });
        setName("");
        setPhone("");
      }
    } catch {
      setStatus({ type: "error", msg: "Network error. Try again." });
    }
    setSubmitting(false);
    setTimeout(() => setStatus(null), 5000);
  };

  const loadMembers = async () => {
    setLoadingMembers(true);
    try {
      const res = await fetch(`/api/members?password=${encodeURIComponent(adminPw)}`);
      const data = await res.json();
      if (!res.ok) {
        setAdminAuth(false);
        alert(data.error || "Unauthorized");
      } else {
        setMembers(data.members);
        setAdminAuth(true);
      }
    } catch {
      alert("Failed to load members");
    }
    setLoadingMembers(false);
  };

  const toggleMember = async (id: string) => {
    await fetch(`/api/members?password=${encodeURIComponent(adminPw)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    loadMembers();
  };

  const deleteMember = async (id: string) => {
    if (!confirm("Remove this member?")) return;
    await fetch(
      `/api/members?password=${encodeURIComponent(adminPw)}&id=${id}`,
      { method: "DELETE" }
    );
    loadMembers();
  };

  return (
    <div
      style={{
        fontFamily: "'Space Mono', monospace",
        background: "#08080A",
        color: "#EAEAEA",
        minHeight: "100vh",
        position: "relative",
      }}
    >
      {/* Noise overlay */}
      <div
        style={{
          position: "fixed",
          inset: 0,
          opacity: 0.025,
          pointerEvents: "none",
          zIndex: 1,
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
        }}
      />

      {/* Top bar */}
      <div
        style={{
          background: "#E63946",
          padding: "10px 0",
          overflow: "hidden",
          whiteSpace: "nowrap",
          position: "relative",
          zIndex: 2,
        }}
      >
        <div
          style={{
            display: "inline-block",
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: 4,
            color: "#08080A",
            animation: "marquee 20s linear infinite",
          }}
        >
          {Array(10).fill("NO DAYS OFF  ◆  ").join("")}
        </div>
      </div>

      <style>{`
        @keyframes marquee {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(24px); }
          to { opacity: 1; transform: translateY(0); }
        }
        input:focus, select:focus {
          border-color: #E63946 !important;
          outline: none;
        }
        button:hover {
          opacity: 0.88;
        }
        ::selection {
          background: #E63946;
          color: #08080A;
        }
      `}</style>

      {/* Hero */}
      <div
        style={{
          padding: "72px 24px 32px",
          textAlign: "center",
          position: "relative",
          zIndex: 2,
          opacity: animIn ? 1 : 0,
          transform: animIn ? "translateY(0)" : "translateY(28px)",
          transition: "all 0.7s cubic-bezier(0.16, 1, 0.3, 1)",
        }}
      >
        <div
          style={{
            display: "inline-block",
            border: "2px solid #E63946",
            color: "#E63946",
            fontSize: 10,
            fontWeight: 700,
            letterSpacing: 5,
            padding: "5px 18px",
            marginBottom: 20,
          }}
        >
          ACCOUNTABILITY PROTOCOL v1.0
        </div>

        <h1
          style={{
            fontFamily: "'Bebas Neue', sans-serif",
            fontSize: "clamp(48px, 10vw, 96px)",
            lineHeight: 0.9,
            margin: "0 0 20px",
            letterSpacing: -1,
          }}
        >
          GO TO THE
          <br />
          <span style={{ color: "#E63946" }}>F*CKING GYM</span>
        </h1>

        <p
          style={{
            fontSize: 14,
            color: "#777",
            maxWidth: 420,
            margin: "0 auto",
            lineHeight: 1.7,
          }}
        >
          Daily WhatsApp messages that don't let you slack.
          <br />
          Sign up. Get reminded. No mercy.
        </p>
      </div>

      {/* Rotating motivation */}
      <div
        style={{
          textAlign: "center",
          padding: "16px 24px 40px",
          position: "relative",
          zIndex: 2,
        }}
      >
        <div
          key={msgIdx}
          style={{
            fontSize: 14,
            fontWeight: 700,
            color: "#F4D35E",
            fontStyle: "italic",
            animation: "fadeUp 0.4s ease-out",
          }}
        >
          &ldquo;{ROTATING_MSGS[msgIdx]}&rdquo;
        </div>
      </div>

      {/* Sign-up form */}
      <div
        style={{
          maxWidth: 480,
          margin: "0 auto 56px",
          marginLeft: "max(24px, calc(50% - 240px))",
          marginRight: "max(24px, calc(50% - 240px))",
          border: "2px solid #2A2A2E",
          position: "relative",
          zIndex: 2,
          opacity: animIn ? 1 : 0,
          transform: animIn ? "translateY(0)" : "translateY(36px)",
          transition: "all 0.8s cubic-bezier(0.16, 1, 0.3, 1) 0.15s",
        }}
      >
        <div
          style={{
            background: "#E63946",
            color: "#08080A",
            padding: "13px 20px",
            fontSize: 13,
            fontWeight: 700,
            letterSpacing: 2,
            display: "flex",
            alignItems: "center",
            gap: 10,
          }}
        >
          <span style={{ fontSize: 18 }}>🏋️</span>
          SIGN UP FOR DAILY PAIN
        </div>

        <div style={{ padding: "24px 22px", background: "#101012" }}>
          {/* Name */}
          <div style={{ marginBottom: 18 }}>
            <label style={labelStyle}>YOUR NAME</label>
            <input
              style={inputStyle}
              placeholder="e.g. Tolu"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          {/* Phone */}
          <div style={{ marginBottom: 18 }}>
            <label style={labelStyle}>WHATSAPP NUMBER (WITH COUNTRY CODE)</label>
            <input
              style={inputStyle}
              type="tel"
              placeholder="e.g. +44 7700 900000"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>

          {/* Timezone + Hour */}
          <div style={{ display: "flex", gap: 14, marginBottom: 18 }}>
            <div style={{ flex: 1 }}>
              <label style={labelStyle}>TIMEZONE</label>
              <select
                style={inputStyle}
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
              >
                {TIMEZONES.map((tz) => (
                  <option key={tz} value={tz}>
                    {tz.replace(/_/g, " ")}
                  </option>
                ))}
              </select>
            </div>
            <div style={{ flex: 1 }}>
              <label style={labelStyle}>REMINDER TIME</label>
              <select
                style={inputStyle}
                value={reminderHour}
                onChange={(e) => setReminderHour(Number(e.target.value))}
              >
                {HOURS.map((h) => (
                  <option key={h.value} value={h.value}>
                    {h.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Status */}
          {status && (
            <div
              style={{
                padding: "11px 16px",
                background: status.type === "error" ? "#E63946" : "#2DC653",
                color: status.type === "error" ? "#fff" : "#08080A",
                fontSize: 12,
                fontWeight: 700,
                marginBottom: 14,
                textAlign: "center",
                letterSpacing: 0.5,
              }}
            >
              {status.msg}
            </div>
          )}

          {/* Submit */}
          <button
            onClick={handleSubmit}
            disabled={submitting}
            style={{
              width: "100%",
              padding: 16,
              background: submitting ? "#666" : "#E63946",
              color: "#08080A",
              border: "none",
              fontSize: 15,
              fontWeight: 700,
              fontFamily: "'Space Mono', monospace",
              letterSpacing: 3,
              cursor: submitting ? "wait" : "pointer",
              transition: "all 0.15s",
            }}
          >
            {submitting ? "SIGNING UP..." : "LOCK ME IN →"}
          </button>

          <p
            style={{
              fontSize: 10,
              color: "#555",
              textAlign: "center",
              marginTop: 14,
              lineHeight: 1.7,
            }}
          >
            One WhatsApp message per day at your chosen time.
            <br />
            Unsubscribe anytime (but we'll judge you).
          </p>
        </div>
      </div>

      {/* How it works */}
      <div
        style={{
          padding: "48px 24px",
          position: "relative",
          zIndex: 2,
        }}
      >
        <h2
          style={{
            fontSize: 12,
            fontWeight: 700,
            letterSpacing: 6,
            textAlign: "center",
            color: "#555",
            marginBottom: 36,
          }}
        >
          HOW IT WORKS
        </h2>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
            gap: 2,
            maxWidth: 720,
            margin: "0 auto",
          }}
        >
          {[
            { n: "01", t: "SIGN UP", d: "Enter your WhatsApp number" },
            { n: "02", t: "GET YELLED AT", d: "Daily message, your timezone" },
            { n: "03", t: "GO TO THE GYM", d: "Because you have no choice" },
            { n: "04", t: "REPEAT", d: "Every. Single. Day." },
          ].map((s) => (
            <div
              key={s.n}
              style={{
                background: "#101012",
                border: "1px solid #1A1A1E",
                padding: "26px 18px",
                textAlign: "center",
              }}
            >
              <div
                style={{
                  fontFamily: "'Bebas Neue', sans-serif",
                  fontSize: 36,
                  color: "#E63946",
                }}
              >
                {s.n}
              </div>
              <div
                style={{
                  fontSize: 12,
                  fontWeight: 700,
                  letterSpacing: 2,
                  marginBottom: 6,
                }}
              >
                {s.t}
              </div>
              <div style={{ fontSize: 11, color: "#666", lineHeight: 1.5 }}>
                {s.d}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Admin panel toggle */}
      <div
        style={{
          textAlign: "center",
          padding: "24px 24px 48px",
          position: "relative",
          zIndex: 2,
        }}
      >
        <button
          onClick={() => setShowAdmin(!showAdmin)}
          style={{
            background: "none",
            border: "1px solid #2A2A2E",
            color: "#555",
            padding: "10px 24px",
            fontSize: 11,
            fontWeight: 700,
            fontFamily: "'Space Mono', monospace",
            letterSpacing: 3,
            cursor: "pointer",
          }}
        >
          {showAdmin ? "HIDE ADMIN" : "ADMIN PANEL"}
        </button>
      </div>

      {showAdmin && (
        <div
          style={{
            maxWidth: 560,
            margin: "0 auto 56px",
            padding: "0 24px",
            position: "relative",
            zIndex: 2,
          }}
        >
          {!adminAuth ? (
            <div
              style={{
                border: "1px solid #2A2A2E",
                background: "#101012",
                padding: 24,
              }}
            >
              <label style={labelStyle}>ADMIN PASSWORD</label>
              <div style={{ display: "flex", gap: 10 }}>
                <input
                  style={{ ...inputStyle, flex: 1 }}
                  type="password"
                  value={adminPw}
                  onChange={(e) => setAdminPw(e.target.value)}
                  placeholder="Enter admin password"
                />
                <button
                  onClick={loadMembers}
                  disabled={loadingMembers}
                  style={{
                    background: "#E63946",
                    color: "#08080A",
                    border: "none",
                    padding: "0 20px",
                    fontSize: 12,
                    fontWeight: 700,
                    fontFamily: "'Space Mono', monospace",
                    cursor: "pointer",
                  }}
                >
                  {loadingMembers ? "..." : "GO"}
                </button>
              </div>
            </div>
          ) : (
            <div>
              <h3
                style={{
                  fontSize: 12,
                  fontWeight: 700,
                  letterSpacing: 4,
                  color: "#E63946",
                  marginBottom: 16,
                }}
              >
                REGISTERED SOLDIERS ({members.length})
              </h3>

              {members.length === 0 ? (
                <p style={{ color: "#555", fontSize: 13, fontStyle: "italic" }}>
                  No one has signed up yet. Cowards.
                </p>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                  {members.map((m) => (
                    <div
                      key={m.id}
                      style={{
                        background: "#101012",
                        border: "1px solid #1A1A1E",
                        padding: "14px 18px",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        opacity: m.active ? 1 : 0.45,
                      }}
                    >
                      <div>
                        <div style={{ fontSize: 14, fontWeight: 700 }}>
                          {m.name}
                        </div>
                        <div
                          style={{ fontSize: 11, color: "#777", marginTop: 3 }}
                        >
                          {m.phone} ·{" "}
                          {m.reminderHour.toString().padStart(2, "0")}:00 ·{" "}
                          {m.timezone.split("/")[1]?.replace(/_/g, " ")}
                        </div>
                      </div>
                      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                        <button
                          onClick={() => toggleMember(m.id)}
                          style={{
                            background: m.active ? "#2DC653" : "#555",
                            border: "none",
                            color: "#08080A",
                            padding: "5px 12px",
                            fontSize: 9,
                            fontWeight: 700,
                            fontFamily: "'Space Mono', monospace",
                            letterSpacing: 1,
                            cursor: "pointer",
                          }}
                        >
                          {m.active ? "ACTIVE" : "PAUSED"}
                        </button>
                        <button
                          onClick={() => deleteMember(m.id)}
                          style={{
                            background: "none",
                            border: "1px solid #333",
                            color: "#E63946",
                            width: 26,
                            height: 26,
                            fontSize: 13,
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <button
                onClick={() => {
                  setAdminAuth(false);
                  setAdminPw("");
                }}
                style={{
                  marginTop: 16,
                  background: "none",
                  border: "1px solid #2A2A2E",
                  color: "#555",
                  padding: "8px 18px",
                  fontSize: 10,
                  fontWeight: 700,
                  fontFamily: "'Space Mono', monospace",
                  cursor: "pointer",
                }}
              >
                LOCK ADMIN
              </button>
            </div>
          )}
        </div>
      )}

      {/* Footer */}
      <div
        style={{
          borderTop: "1px solid #1A1A1E",
          padding: "36px 24px",
          textAlign: "center",
          position: "relative",
          zIndex: 2,
        }}
      >
        <div
          style={{ fontSize: 10, fontWeight: 700, letterSpacing: 6, color: "#2A2A2E" }}
        >
          BUILT WITH ZERO MERCY
        </div>
        <div style={{ fontSize: 10, color: "#2A2A2E", marginTop: 6 }}>
          © GaldAR Studio — No rest days allowed
        </div>
      </div>
    </div>
  );
}

const labelStyle: React.CSSProperties = {
  display: "block",
  fontSize: 10,
  fontWeight: 700,
  letterSpacing: 2,
  color: "#777",
  marginBottom: 7,
  fontFamily: "'Space Mono', monospace",
};

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "12px 14px",
  background: "#18181B",
  border: "2px solid #2A2A2E",
  color: "#EAEAEA",
  fontSize: 14,
  fontFamily: "'Space Mono', monospace",
  boxSizing: "border-box",
  transition: "border-color 0.2s",
};
