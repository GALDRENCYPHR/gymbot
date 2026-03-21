import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "GO TO THE GYM — Daily WhatsApp Accountability",
  description:
    "Sign up for daily WhatsApp messages that force you to get to the gym. No mercy. No days off.",
  openGraph: {
    title: "GO TO THE F*CKING GYM",
    description: "Daily WhatsApp gym reminders. No excuses.",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin=""
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Bebas+Neue&display=swap"
          rel="stylesheet"
        />
      </head>
      <body style={{ margin: 0, padding: 0 }}>{children}</body>
    </html>
  );
}
