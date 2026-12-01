# ShopBuddy — AI Sales & Support Assistant for E‑commerce (SaaS)

ShopBuddy is a multi‑tenant SaaS product: online shops sign up, connect their store
data, and add an AI chat assistant to their own website with one `<script>` tag.
The assistant answers product questions, shows products as cards, tracks orders
(after verifying the customer), takes refund requests, and hands chats to a human.

It also runs **our own bot** ("Gadget Hub" demo store) on the marketing site.

> **বাংলায় সংক্ষেপে:** এটা একটা SaaS চ্যাটবট। দোকানের মালিক রেজিস্টার করবে, ড্যাশবোর্ড থেকে
> বট কাস্টমাইজ করবে, নিজের MongoDB-র URL বসাবে, তারপর এক লাইনের script নিজের ওয়েবসাইটে
> বসালেই বট তার দোকানের প্রোডাক্ট আর অর্ডারের ডেটা থেকে কাস্টমারের প্রশ্নের উত্তর দেবে।
> শুরুতে সবাই ডেমো ডেটা ব্যবহার করে; পরে শুধু DB URL বদলালেই আসল ডেটা চলে আসে।
>
> **সেটআপ শেষ হলে দোকানের ওয়েবসাইটে কী দেখা যাবে:** ওয়েবসাইটের প্রতিটা পেজের **নিচের ডান কোনায়
> একটা গোল চ্যাট আইকন** থাকবে (রং বটের সেটিং অনুযায়ী)। কাস্টমার আইকনে ক্লিক করলেই একটা চ্যাট
> উইন্ডো খুলবে — কাস্টমার ওই ওয়েবসাইটে থেকেই প্রোডাক্ট, দাম, স্টক, অর্ডারের অবস্থা, রিফান্ড ইত্যাদি
> জিজ্ঞেস করতে পারবে, আর বট **ওই দোকানের নিজের ডেটাবেস** থেকে তথ্য নিয়ে উত্তর দেবে। আবার
> আইকনে (বা ✕) ক্লিক করলে চ্যাট বন্ধ হবে। চ্যাটের ইতিহাস ব্রাউজারে থেকে যায়, তাই পেজ বদলালেও
> কথোপকথন হারায় না।
>
> ```
>  ┌──────────────── দোকানের ওয়েবসাইট ────────────────┐
>  │                                                    │
>  │   প্রোডাক্ট পেজ ...              ┌──────────────┐  │
>  │                                  │ ShopBuddy  ✕ │  │
>  │                                  │ Hi! 👋 ...    │  │
>  │                                  │ [Earbuds $59]│  │
>  │                                  │ Type here... │  │
>  │                                  └──────────────┘  │
>  │                                            ( 💬 )  │ ← এই আইকনে ক্লিক
>  └────────────────────────────────────────────────────┘
> ```
>
> এছাড়া প্রতিটা দোকানের একটা **কাস্টমার পোর্টাল** আছে (`/s/<shop-slug>`): কাস্টমার ইমেইল বা
> ফোন নম্বর দিয়ে লগইন করলে বট তাকে চিনে ফেলে এবং কিছু জিজ্ঞেস না করেই তার নিজের অর্ডারগুলো দেখায়।

---

## Demo accounts (ready on first run)

The demo shop **Gadget Hub** and these accounts are created automatically the
first time the app runs (open the home page or sign in once). No seed script needed.

### Demo shop owner — dashboard (`/login`)
| Shop | Email | Password |
|---|---|---|
| Gadget Hub | `owner@gadgethub.demo` | `demo1234` |

Shows Gadget Hub's dashboard: conversations, tickets, bot settings, data source, install code.

### Demo customer — customer portal (`/s/gadget-hub`)
| Customer | Email | Phone | Password | Their orders |
|---|---|---|---|---|
| Rahim | `rahim@example.com` | `01711000001` | `demo1234` | ORD-1042 (shipped), ORD-1043 (delivered) |

You can sign in with **either** the email or the phone number.

### Demo orders (for testing order tracking as a guest)
| Order | Customer email | Phone | Status |
|---|---|---|---|
| ORD-1042 | rahim@example.com | 01711000001 | shipped |
| ORD-1043 | rahim@example.com | 01711000001 | delivered |
| ORD-1050 | nusrat@example.com | 01811000002 | processing |
| ORD-2001 | john@example.com | 07700900123 | pending |
| ORD-2002 | sara@example.com | 01911000003 | cancelled |

Other customers (Nusrat, John, Sara) can create their own portal account at
`/s/gadget-hub` → *Create account*. Because they already have orders, the portal
asks for one of their order numbers to prove it's them.

> ⚠️ **Production:** the demo owner password is public. Set `DEMO_OWNER_PASSWORD`
> to a strong value **before the first run on production**, or change it later
> in the database. Otherwise anyone can open Gadget Hub's dashboard.

---

## Features

| Area | What you get |
|---|---|
| Marketing site | Landing page, pricing, live demo (`/demo`), floating chat with our own bot |
| Auth | Register / login with email + password (bcrypt), signed HTTP‑only JWT session cookie, rate‑limited |
| Dashboard | Overview stats & tickets, Playground, Bot settings with live preview, Data source, Conversations, Install |
| Bot | Gemini via Vercel AI SDK. Tools: `searchProducts`, `listCategories`, `trackOrder`, `requestRefund` (customer approval), `talkToHuman` |
| Data | Demo catalogue per shop, or the shop's **own MongoDB** with field mapping, read‑only |
| Customer portal | `/s/<shop-slug>`: each shop's customers sign in with **email or phone** + password and chat with that shop's bot. The bot already knows who they are, lists "my orders" and never asks for contact details |
| Embed | `public/widget.js` loader → iframe at `/embed/[key]`, domain lock via `frame-ancestors` |
| Security | Encrypted tenant DB credentials (AES‑256‑GCM), same‑origin check on chat API, MongoDB‑backed rate limits, monthly message quotas per plan, order data only after email/phone verification |
| Languages | Replies in the customer's language (Bangla, Banglish, English, …) |

---

## How it works

```
 Shop's website                         ShopBuddy (this Next.js app)                  MongoDB Atlas
┌──────────────────┐  <script>   ┌─────────────────────────────────────┐        ┌────────────────────┐
│ widget.js        │────────────▶│ /embed/[key]  (chat UI in iframe)   │        │ platform DB         │
│ chat bubble      │   iframe    │        │                            │        │  users, shops,      │
└──────────────────┘             │        ▼ POST /api/chat             │◀──────▶│  conversations,     │
                                 │  1. find shop by public key         │        │  tickets, usage,    │
                                 │  2. rate limit + monthly quota       │        │  demo_products/     │
                                 │  3. Gemini + tools (AI SDK)          │        │  demo_orders        │
                                 │  4. tools read from data source ────┼───┐    └────────────────────┘
                                 │  5. save conversation                │   │    ┌────────────────────┐
                                 └─────────────────────────────────────┘   └───▶│ shop's OWN MongoDB  │
                                                                                 │ (products, orders)  │
                                                                                 └────────────────────┘
```

1. **Register** → a user + a shop is created. The shop gets a public key
   (`sb_live_…`) and its own copy of the demo catalogue and orders.
2. **Data source** → by default the bot reads the demo collections. In
   *Dashboard → Data source* the owner pastes their MongoDB connection string,
   database name, collection names and field names. ShopBuddy tests the
   connection, encrypts the string, and from then on reads live data. **Nothing
   else changes**, because both sources implement the same interface
   (`lib/datasource/types.ts`).
3. **Widget** → `widget.js` draws a bubble on the shop's site and opens an iframe
   to `/embed/<key>`. `proxy.ts` adds `Content-Security-Policy: frame-ancestors …`
   with the shop's allowed domains, so other sites cannot embed it.
4. **Chat** → `/api/chat` looks up the shop, applies limits, builds the system
   prompt from the shop's bot settings and policies (`lib/bot/agent.ts`), and
   streams the answer. Tool results render as product cards / order timeline.
5. **Customer portal** → every shop gets `/s/<slug>` (e.g. `/s/gadget-hub`).
   Customers create an account with email *or* phone. Sessions are per shop
   (cookie `sb_cust_<shopId>`), so an account at shop A means nothing at shop B.
   When a signed-in customer chats, the bot gets a `getMyOrders` tool and
   checks orders against the customer's own email/phone.
6. **Owner** sees conversations and tickets (refund / handoff) in the dashboard.

### Project structure

```
app/
  page.tsx                 landing page (+ our own bot)
  demo/                    full-page live demo
  (auth)/login, register   auth pages + server actions
  dashboard/               owner dashboard (overview, playground, bot, data, conversations, install)
  embed/[key]/             chat page loaded inside the widget iframe
  s/[slug]/                customer portal: customer login/register + personal chat
  api/chat/route.ts        public chat endpoint
components/chat/           chat panel, message parts (product/order cards), markdown
lib/
  env.ts                   validated environment variables
  db/                      Mongo client, collections, types (plans & limits)
  auth/                    owner session + DAL (requireUser / requireShop), customer sessions (customer.ts)
  datasource/              demo + external MongoDB adapters (field mapping)
  bot/agent.ts             system prompt + tools
  shops.ts                 shop creation, demo seeding, house bot
  rate-limit.ts            rate limits + monthly usage
proxy.ts                   auth redirects + embed domain lock
public/widget.js           embeddable loader script
```

---

## Setup

### 1. Requirements
- Node.js 20+
- A free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster
- A [Google Gemini API key](https://aistudio.google.com/apikey)

### 2. Environment variables

Copy `.env.example` to `.env.local` and fill in:

| Variable | Required | What it is |
|---|---|---|
| `MONGODB_URI` | ✅ | Atlas connection string for the **platform** database. Atlas → Connect → Drivers. In *Network Access* allow your server IP (Vercel: `0.0.0.0/0`). |
| `MONGODB_DB` | – | Database name, default `shopbuddy`. Created automatically, indexes too. |
| `AUTH_SECRET` | ✅ | ≥ 32 random chars, signs login sessions. `node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"` |
| `ENCRYPTION_KEY` | ✅ | Exactly 64 hex chars, encrypts shops' DB connection strings. `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` **Never change it after shops connect.** |
| `GOOGLE_GENERATIVE_AI_API_KEY` | ✅ | Gemini API key. |
| `AI_MODEL` | – | Model id, default `gemini-3.5-flash-lite`. |
| `DEMO_OWNER_PASSWORD` | – | Password for the demo shop owner `owner@gadgethub.demo`. Default `demo1234`. **Set it in production.** |
| `DNS_SERVERS` | – | Fallback DNS for `mongodb+srv` lookups if your system DNS refuses them. Default `8.8.8.8,1.1.1.1`. |
| `NEXT_PUBLIC_APP_URL` | ✅ in prod | Public URL of this app, e.g. `https://shopbuddy.yourdomain.com`. Used in the install snippet. |

### 3. Run

```bash
npm install
npm run dev        # http://localhost:3000
```

No seed script is needed: indexes, our own "Gadget Hub" bot and each new shop's
demo data are created automatically on first use.

### 4. Deploy (Vercel)
1. Push to GitHub and import the repo in Vercel.
2. Add all environment variables above (Production + Preview).
3. In Atlas → Network Access add `0.0.0.0/0` (Vercel uses dynamic IPs).
4. Set `NEXT_PUBLIC_APP_URL` to your production domain and redeploy.

---

## Integration guide — adding the bot to a shop's website

### Step 1 — Create an account
Go to `/register`, enter your name, store name, email and password. Your bot is
live immediately on demo data. Try it in **Dashboard → Playground**.

### Step 2 — Customise the bot
**Dashboard → Bot settings**: name, greeting, colour, tone, quick replies and
**store policies** (delivery, returns, payment methods, hours). The bot treats
these policies as the truth.

### Step 3 — Connect your real store data (MongoDB)
**Dashboard → Data source**

1. Create a **read‑only** database user in your store's Atlas cluster
   (Database Access → Add user → role `read` on your store database).
2. Allow ShopBuddy's server IP in Network Access.
3. Paste the connection string, database name, and the products / orders
   collection names.
4. Map your field names. Example — if your documents look like:

   ```json
   // products
   { "title": "Earbuds Pro", "pricing": { "sale": 59 }, "qty": 42, "cat": "Audio" }
   // orders
   { "invoiceNo": "INV-1001", "customer": { "email": "a@b.com", "phone": "017…" },
     "orderStatus": "shipped", "grandTotal": 59, "lineItems": [{ "name": "…", "quantity": 1, "price": 59 }] }
   ```

   then set: Name → `title`, Price → `pricing.sale`, Stock → `qty`,
   Category → `cat`, Order number → `invoiceNo`, Customer email →
   `customer.email`, Customer phone → `customer.phone`, Status → `orderStatus`,
   Total → `grandTotal`, Items → `lineItems`. Nested fields use dots.
5. Click **Test connection**, then **Save & go live**. Switching back to demo data is one click.

> The bot only ever **reads** your database. Refunds and handoffs are stored as
> tickets in ShopBuddy, not written to your store.

### Step 4 — Add the widget to your website
**Dashboard → Install** shows your snippet. Paste it before `</body>`:

```html
<script src="https://YOUR-SHOPBUDDY-DOMAIN/widget.js" data-key="sb_live_xxxxxxxx" defer></script>
```

Options:
- `data-position="left"` puts the bubble on the left.
- JavaScript API: `ShopBuddy.open()`, `ShopBuddy.close()`, `ShopBuddy.toggle()`, e.g.
  `<button onclick="ShopBuddy.open()">Chat with us</button>`.

Platform notes:
- **Shopify**: Online Store → Themes → Edit code → `theme.liquid` → paste before `</body>`.
- **WordPress / WooCommerce**: a plugin like "Insert Headers and Footers" → Footer.
- **Next.js / React**: `<Script src=".../widget.js" data-key="…" strategy="lazyOnload" />` in the root layout.
- **Plain HTML**: paste into every page (or your shared footer).

### Step 5 — Give customers the portal link (optional)
**Dashboard → Install → Customer portal** shows your link, e.g.
`https://YOUR-SHOPBUDDY-DOMAIN/s/my-store`. Put it in your site's "Help" or
"Track my order" menu. Customers sign in with the email or phone they ordered
with, then the bot shows **their** orders without asking anything.

### Step 6 — Lock it to your domain
In **Install → Allowed domains** add `mystore.com` (and `www.mystore.com`, or
`*.mystore.com`). Then only those sites can show your widget. While the list is
empty any site can embed it — fine for testing, not for production.

---

## Plans & limits

Defined in `lib/db/types.ts` (`PLAN_LIMITS`): Starter 1,000, Growth 10,000,
Scale 100,000 bot messages per month. When a shop reaches its limit the bot
politely stops answering until the next month. Change a shop's `plan` field in
the `shops` collection to upgrade (a billing integration such as Stripe can set
it later).

## Scripts

| Command | |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm start` | Start the production build |
| `npm run lint` | ESLint |

## Troubleshooting

| Error | Fix |
|---|---|
| `querySrv ECONNREFUSED _mongodb._tcp…` | Your system DNS (often a local resolver at `127.0.0.1`, a VPN or router) refuses SRV lookups. The app now switches to public DNS (`8.8.8.8`, `1.1.1.1`) automatically and retries. Override with `DNS_SERVERS`. |
| `bad auth : authentication failed` | Username/password in `MONGODB_URI` are wrong. Atlas → **Database Access** → edit the user → reset the password, and paste it into the URI. If the password has special characters (`@ : / ? # %`), URL-encode them. |
| `Server selection timed out` | Atlas → **Network Access** → add your IP (or `0.0.0.0/0` for Vercel). |
| `Invalid environment configuration` | A required variable is missing. Compare `.env.local` with `.env.example`. |
| Hydration warning in the console | Usually a browser extension (Grammarly, password managers) adding attributes. Test in an incognito window. |
