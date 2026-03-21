# 🏋️ GO TO THE F*CKING GYM

Daily WhatsApp accountability bot. Sign up, get yelled at, go to the gym. No mercy.

Built with Next.js, Twilio WhatsApp API, and Vercel Cron Jobs.

---

## How It Works

1. **Users sign up** via the web app with their WhatsApp number, timezone, and preferred reminder time
2. **Vercel Cron** runs every hour, checks who needs a message at that hour in their timezone
3. **Twilio** sends a motivational (aggressive) WhatsApp message to each active member
4. **Admin panel** lets you manage members, pause/remove them

---

## Quick Start

### 1. Clone and install

```bash
git clone https://github.com/YOUR_USERNAME/gym-accountability-bot.git
cd gym-accountability-bot
npm install
```

### 2. Set up Twilio (free tier works)

1. Create a [Twilio account](https://www.twilio.com/try-twilio)
2. Go to **Messaging > Try it out > Send a WhatsApp message**
3. Follow the sandbox setup — you'll get a sandbox number like `+14155238886`
4. **Important:** Each user must send the join code to the sandbox number first (e.g. "join <your-sandbox-word>") before they can receive messages. This is a Twilio sandbox limitation.
5. Copy your **Account SID** and **Auth Token** from the [Twilio Console](https://console.twilio.com)

### 3. Configure environment variables

```bash
cp .env.example .env.local
```

Fill in your `.env.local`:

```
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=your_auth_token_here
TWILIO_WHATSAPP_NUMBER=whatsapp:+14155238886
CRON_SECRET=generate_a_random_string_here
ADMIN_PASSWORD=pick_a_password
UPSTASH_REDIS_REST_URL=https://your-instance.upstash.io
UPSTASH_REDIS_REST_TOKEN=your_token_here
```

Generate a cron secret:
```bash
openssl rand -hex 32
```

### 4. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 5. Test the cron locally

```bash
curl -H "Authorization: Bearer YOUR_CRON_SECRET" http://localhost:3000/api/cron
```

---

## Deploy to Vercel

### 1. Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit — gym accountability bot"
git remote add origin https://github.com/YOUR_USERNAME/gym-accountability-bot.git
git push -u origin main
```

### 2. Deploy

1. Go to [vercel.com/new](https://vercel.com/new) and import your repo
2. Add your environment variables in the Vercel dashboard:
   - `TWILIO_ACCOUNT_SID`
   - `TWILIO_AUTH_TOKEN`
   - `TWILIO_WHATSAPP_NUMBER`
   - `CRON_SECRET`
   - `ADMIN_PASSWORD`
   - `UPSTASH_REDIS_REST_URL`
   - `UPSTASH_REDIS_REST_TOKEN`
3. Deploy!

### 3. Cron job

The `vercel.json` already configures a cron job that runs every hour (`0 * * * *`). Vercel automatically sends the `CRON_SECRET` as the authorization header.

> **Note:** Vercel Cron is available on the Hobby plan (free) with up to 2 cron jobs and daily invocations.

---

## Storage

This project uses **Upstash Redis** for persistent storage (recommended) with a **`/tmp` file fallback** for local development.

### Set up Upstash (free, 2 minutes)

1. Go to [console.upstash.com](https://console.upstash.com) and create a free account
2. Create a new Redis database (pick the region closest to your Vercel deployment)
3. Copy the **REST URL** and **REST Token** from the database details page
4. Add them as `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` in your env

That's it. The app auto-detects: if those env vars exist, it uses Redis. If not, it falls back to `/tmp` (fine for `npm run dev` locally, but ephemeral on Vercel).

---

## Twilio Sandbox vs Production

**Sandbox (free, for testing):**
- Each recipient must text the sandbox join code first
- Messages come from Twilio's shared sandbox number
- Good for you + a few friends

**Production WhatsApp sender (paid):**
- Apply for a [Twilio WhatsApp Business Profile](https://www.twilio.com/docs/whatsapp/tutorial/connect-number-business-profile)
- Users receive messages without joining a sandbox
- Your own branded sender number
- Costs ~$0.005-0.05 per message depending on region

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/subscribe` | Sign up a new member |
| POST | `/api/unsubscribe` | Remove a member by phone |
| GET | `/api/members?password=X` | List all members (admin) |
| PATCH | `/api/members?password=X` | Toggle member active status |
| DELETE | `/api/members?password=X&id=Y` | Remove a member |
| GET | `/api/cron` | Trigger message sending (auth required) |

---

## Project Structure

```
├── app/
│   ├── layout.tsx          # Root layout with fonts
│   ├── page.tsx            # Main sign-up page + admin panel
│   └── api/
│       ├── subscribe/      # POST — new member sign-up
│       ├── unsubscribe/    # POST — remove member
│       ├── members/        # GET/PATCH/DELETE — admin CRUD
│       └── cron/           # GET — hourly message sender
├── lib/
│   ├── gym.ts              # Data models, storage, messages
│   └── twilio.ts           # Twilio WhatsApp client
├── vercel.json             # Cron configuration
├── .env.example            # Environment variable template
└── README.md
```

---

## License

MIT — Built with zero mercy by GaldAR Studio.
