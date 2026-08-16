<div align="center">
  <img src="public/pulse-icon.svg" alt="Pulse" width="80" height="80" />
  <h1>Pulse</h1>
  <p><strong>Personal AI Email Assistant</strong></p>
  <p>
    Reads, summarizes, and acts on your inbox so you never have to read a raw email again.
  </p>

  <p>
    <img src="https://img.shields.io/badge/React-18-blue?logo=react" alt="React" />
    <img src="https://img.shields.io/badge/Vite-5-purple?logo=vite" alt="Vite" />
    <img src="https://img.shields.io/badge/Express-4-black?logo=express" alt="Express" />
    <img src="https://img.shields.io/badge/PostgreSQL-Supabase-green?logo=supabase" alt="Supabase" />
    <img src="https://img.shields.io/badge/AI-Groq-orange" alt="Groq" />
    <img src="https://img.shields.io/badge/Gmail-API-red?logo=gmail" alt="Gmail" />
    <img src="https://img.shields.io/badge/PWA-Installable-teal" alt="PWA" />
  </p>
</div>

---

## What Is Pulse?

Pulse is a personal AI-powered email assistant that connects to your Gmail accounts, processes every email with AI, and gives you:

- **Smart summaries** — 2-3 sentence digest of every email
- **Priority detection** — urgent, high, normal, low, promotional
- **Task extraction** — actionable items pulled from emails automatically
- **Daily digests** — morning briefing + evening wrap-up
- **Real-time notifications** — instant push alerts for important emails
- **Reply drafting** — AI writes your replies, you review and send
- **Daybook integration** — pushes tasks, finance, travel, contacts to your personal productivity hub

Built for a single user. Private. Self-hosted backend. No third-party access to your emails beyond the AI provider.

---

## Screenshots

<details>
<summary>📱 Dashboard</summary>

Dashboard shows today's digest, urgent emails, quick views, and nudge alerts.
</details>

<details>
<summary>📧 Inbox (Thread View)</summary>

Threaded inbox with priority badges, message counts, recipient account labels, and horizontal filter bar.
</details>

<details>
<summary>📝 Thread Detail</summary>

Full thread with expandable messages, rich text/plain text toggle, AI insight sidebar, extracted tasks/events, reply drafting, Daybook suggestions, and attachment handling.
</details>

<details>
<summary>🔍 Search & Ask Pulse</summary>

Full-text keyword search + natural language "Ask Pulse" queries powered by AI.
</details>

<details>
<summary>⚙️ Settings</summary>

Privacy modes, notification preferences, auto-sync config, AI usage dashboard, security log, session management, data retention, and backup export.
</details>

---

## Features

### Email Intelligence
| Feature | Description |
|---|---|
| Multi-account Gmail | Connect up to 10+ Gmail accounts via OAuth |
| AI Processing | Every email gets: summary, category, priority, sentiment, tasks, events, finance/travel/subscription detection |
| Thread Grouping | Emails grouped by conversation, thread-level summaries |
| Smart Classification | Auto-skip AI for promotional/social emails (rule-based fallback) |
| Email Cleaning | Strips signatures, quoted chains, footers before AI processing |
| Language Detection | Detects email language automatically |

### Actions
| Feature | Description |
|---|---|
| Send Replies | AI-drafted replies sent via Gmail API with HTML formatting |
| Mark Read/Unread | Syncs with Gmail |
| Archive | Removes from inbox, syncs to Gmail |
| Star/Unstar | Syncs with Gmail |
| Snooze | Hide until a specific time, resurfaces automatically |
| Push to Daybook | Extract tasks, events, finance, travel, contacts to Daybook |

### Digests & Notifications
| Feature | Description |
|---|---|
| Morning Briefing | AI-generated daily summary at your configured time |
| Evening Wrap-up | What happened today + what's pending |
| Weekly Digest | Week-in-review with trends and comparisons |
| Monthly Digest | Full month analysis with financial summary |
| Push Notifications | Real-time alerts for urgent emails, digests, bills, snooze resurfaces |
| Per-Priority Toggles | Control which priority levels trigger notifications |
| Do Not Disturb | Quiet hours + manual silence |

### AI Memory & Learning
| Feature | Description |
|---|---|
| Person Memory | Reads from Daybook People — AI knows your contacts |
| Topic Memory | Custom topics with keywords and priority boosting |
| Sender Rules | Auto-actions per sender (skip AI, force priority, auto-archive) |
| AI Feedback | Thumbs-down to override AI priority/category decisions |
| Pattern Insights | Sender frequency stats, auto-suggested contacts |

### Search & Discovery
| Feature | Description |
|---|---|
| Full-Text Search | Postgres tsvector across subject, body, sender, summary |
| Ask Pulse | Natural language queries ("What did I miss this week?") |
| Global Search Bar | Ctrl+K shortcut, accessible from every page |
| Smart Intent | AI extracts search terms, date ranges, sender filters |

### Security
| Feature | Description |
|---|---|
| Master Password + TOTP | Two-factor authentication via Google Authenticator |
| OAuth Encryption | AES-256-GCM encrypted Gmail tokens at rest |
| Supabase RLS | Row Level Security on all tables |
| HTML Sanitization | DOMPurify prevents XSS from malicious emails |
| Rate Limiting | All endpoints rate-limited with security logging |
| Session Management | List and revoke active sessions |
| Security Headers | CSP, X-Frame-Options, HSTS, Referrer-Policy |

### Infrastructure
| Feature | Description |
|---|---|
| Real-time Sync | Gmail Pub/Sub for instant email arrival (1-3 seconds) |
| Auto-sync Backup | Configurable polling interval as safety net |
| PWA | Installable on phone, works offline with cached data |
| Cost Control | Token tracking, auto-fallback to cheaper model, budget mode |
| Backup Export | Full JSON export of all data |
| Data Retention | Auto-delete emails older than N months |

---

## Tech Stack

```
Frontend        React 18 + Vite
Styling         Custom CSS (design tokens, dark mode, responsive)
Backend         Node.js + Express
Database        PostgreSQL via Supabase
AI Provider     Groq (Llama 3.3 / GPT OSS models)
Email           Gmail API + Google Cloud Pub/Sub
Auth            bcrypt + JWT + TOTP (speakeasy)
Encryption      AES-256-GCM (Node crypto)
Push            Web Push API (web-push library)
PWA             vite-plugin-pwa + custom service worker
Hosting         Vercel (frontend) + Railway (backend)
```

---

## Architecture

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│   Gmail (8)  │────▶│   Google     │────▶│   Railway    │
│   Accounts   │     │   Pub/Sub    │     │   Backend    │
└──────────────┘     └──────────────┘     └──────┬───────┘
                                                  │
                                          ┌───────▼───────┐
                                          │   Supabase    │
                                          │   PostgreSQL  │
                                          └───────┬───────┘
                                                  │
                              ┌────────────────────┼────────────────────┐
                              │                    │                    │
                       ┌──────▼──────┐      ┌──────▼──────┐     ┌──────▼──────┐
                       │   Pulse     │      │   Daybook   │     │   Web Push  │
                       │   (Vercel)  │      │   (Local)   │     │   (Phone)   │
                       └─────────────┘      └─────────────┘     └─────────────┘
```

---

## Getting Started

### Prerequisites

- Node.js 18+
- npm 9+
- Gmail account(s)
- Google Cloud project with Gmail API enabled
- Supabase project
- Groq API key (free tier)
- Railway account (backend hosting)
- Vercel account (frontend hosting)

### 1. Clone

```bash
git clone https://github.com/yourusername/pulse.git
cd pulse
npm install
```

### 2. Environment Variables

Create `.env` in the project root:

```env
VITE_API_URL=http://localhost:4000
VITE_APP_NAME=Pulse
VITE_VAPID_PUBLIC_KEY=your_vapid_public_key
VITE_DAYBOOK_URL=http://localhost:3000
```

Backend environment variables are managed separately in the `ledger/backend` repository. See [GUIDE.md](../GUIDE.md) for the complete reference.

### 3. Run Locally

```bash
npm run dev
```

Opens at `http://localhost:5173`.

Requires the backend running separately:

```bash
cd ../ledger/backend
npm run dev
```

### 4. Deploy

**Frontend (Vercel):**
```bash
git push  # Vercel auto-deploys from GitHub
```

**Backend (Railway):**
Deployed from the `ledger` repository with root directory set to `/backend`.

---

## Project Structure

```
pulse/
├── public/
│   ├── icons/                    # PWA icons (192, 512, maskable)
│   ├── manifest.webmanifest      # PWA manifest
│   ├── pulse-icon.svg            # Source icon
│   └── pulse-sw.js               # Service worker (push + caching)
├── src/
│   ├── components/
│   │   ├── accounts/             # Gmail account management
│   │   ├── auth/                 # AuthGate wrapper
│   │   ├── dashboard/            # Digest card, stats, nudges, queries
│   │   ├── email/                # Email detail components
│   │   │   ├── AIFeedbackButton  # Priority/category override
│   │   │   ├── AIInsightPanel    # AI analysis sidebar
│   │   │   ├── AttachmentList    # Download + NotebookLM integration
│   │   │   ├── CreateRuleModal   # Sender rule creation
│   │   │   ├── DaybookSuggestions# Finance/travel/subscription/person push
│   │   │   ├── EmailActions      # Archive/star/snooze/reply actions
│   │   │   ├── EmailBody         # Rich/plain text toggle with sanitization
│   │   │   ├── EmailHeader       # Sender, recipients, subject, badges
│   │   │   ├── ExtractedEvents   # Calendar events from email
│   │   │   ├── ExtractedTasks    # Tasks from email with push to Daybook
│   │   │   ├── SendReplyBar      # AI draft editor + send via Gmail
│   │   │   └── SnoozeMenu        # Snooze presets + custom datetime
│   │   ├── inbox/                # Thread list, filters, toolbar
│   │   ├── layout/               # AppShell, Sidebar, MobileNav, SearchBar
│   │   ├── settings/             # All settings panels
│   │   └── shared/               # Button, Toggle, Toast, Dialog, Dropdown, etc.
│   ├── hooks/
│   │   └── useCachedFetch.js     # API cache with invalidation
│   ├── lib/
│   │   ├── api.js                # API wrapper + pulseApi methods
│   │   ├── auth.js               # Auth helpers
│   │   ├── cache.js              # In-memory cache with pub/sub
│   │   ├── notifications.js      # Push subscription management
│   │   ├── pwa.js                # PWA install + update lifecycle
│   │   ├── sanitizeHtml.js       # DOMPurify email sanitization
│   │   ├── theme.js              # Dark/light mode persistence
│   │   └── utils.js              # Date formatting, truncation, initials
│   ├── pages/
│   │   ├── Accounts.jsx          # Gmail account management
│   │   ├── Dashboard.jsx         # Home with digest + stats + nudges
│   │   ├── Digests.jsx           # Evening/weekly/monthly digests
│   │   ├── EmailDetail.jsx       # Individual email view
│   │   ├── Inbox.jsx             # Thread-based inbox with filters
│   │   ├── Login.jsx             # Master password + TOTP login
│   │   ├── Onboarding.jsx        # First-time setup flow
│   │   ├── Rules.jsx             # Sender rules management
│   │   ├── Search.jsx            # Full-text + Ask Pulse
│   │   ├── Settings.jsx          # All app settings
│   │   ├── Setup.jsx             # Initial password + TOTP setup
│   │   ├── ThreadDetail.jsx      # Thread view with messages
│   │   └── Topics.jsx            # Topic memory management
│   ├── styles/
│   │   ├── tokens.css            # Design tokens (colors, spacing, fonts)
│   │   ├── base.css              # Reset + typography
│   │   ├── animations.css        # Keyframes + utility classes
│   │   ├── components.css        # Shared component styles
│   │   ├── layout.css            # App shell + sidebar + responsive
│   │   ├── pages.css             # Page-level styles
│   │   ├── dashboard.css         # Dashboard-specific
│   │   ├── inbox.css             # Inbox + email rows
│   │   ├── email-detail.css      # Email/thread detail
│   │   ├── accounts.css          # Account cards
│   │   ├── settings.css          # Settings layout + sections
│   │   ├── auth.css              # Login/setup pages
│   │   ├── actions.css           # Action badges + snooze menu
│   │   ├── suggestions.css       # Daybook suggestion cards
│   │   ├── memory.css            # Rules + topics
│   │   ├── digests.css           # Digest pages
│   │   ├── search.css            # Search page + results
│   │   ├── pwa.css               # Install prompt + offline banner
│   │   └── dialog.css            # Custom confirm/alert dialogs
│   ├── App.jsx                   # Root: router + providers
│   └── main.jsx                  # Entry point + PWA init
├── .env                          # Local environment variables
├── .env.example                  # Template for env vars
├── .gitignore
├── index.html                    # HTML shell with meta tags
├── package.json
├── vercel.json                   # SPA routing config
└── vite.config.js                # Vite + PWA plugin config
```

---

## Backend (Separate Repository)

The backend lives in the `ledger` repository under `/backend`. It's an Express.js server shared between Pulse and Daybook.

### Key Backend Services

| Service | Purpose |
|---|---|
| `emailProcessor.js` | AI pipeline: clean → classify → process → extract |
| `gmail.js` | Gmail API: fetch, parse, sync, send |
| `gmailActions.js` | Mark read, archive, star, snooze, send reply |
| `gmailWatch.js` | Pub/Sub watch management |
| `threadService.js` | Thread aggregation + thread-level AI summary |
| `daybookBridge.js` | Push tasks/events to Daybook with fuzzy dedup |
| `daybookPushers.js` | Push finance/subscription/travel/person |
| `digestGenerator.js` | Daily morning digest |
| `eveningWrapUp.js` | Evening digest |
| `weeklyDigest.js` | Weekly digest |
| `monthlyDigest.js` | Monthly digest |
| `digestScheduler.js` | Timezone-aware auto-scheduling |
| `searchService.js` | Full-text search + AI question answering |
| `memoryService.js` | Person lookup + topic matching |
| `rulesEngine.js` | Pre-AI sender rule application |
| `pushService.js` | Web Push notification sending |
| `notificationTriggers.js` | Notification logic (email, digest, snooze, bills) |
| `autoSync.js` | Background cron: sync + process + maintain |
| `usageTracker.js` | AI cost tracking + threshold management |
| `securityLog.js` | Security event logging |

### Database Tables (25+)

```
pulse_accounts          Gmail OAuth connections
pulse_emails            All fetched emails + AI enrichment
pulse_threads           Thread-level aggregation
pulse_attachments       Attachment metadata
pulse_digests           Cached digests (daily/evening/weekly/monthly)
pulse_sender_rules      User-defined sender rules
pulse_topics            Topic memory with keywords
pulse_ai_feedback       User corrections to AI decisions
pulse_ai_memory         General AI memory store
pulse_ai_usage          Per-call AI usage tracking
pulse_ai_usage_daily    Daily aggregated usage
pulse_push_subs         Web Push subscriptions
pulse_notification_log  Sent notification history
pulse_nudge_dismissals  Dismissed nudge tracking
pulse_pubsub_events     Gmail webhook event log
pulse_settings          User preferences (key-value)
pulse_security_log      Security event audit trail
auth_user               Master password + TOTP secret
auth_sessions           Active JWT sessions
auth_login_attempts     Failed login tracking
```

---

## Design

### Color System

| Mode | Base | Accent |
|---|---|---|
| Light | Grayscale (ink `#0f0f0f`, paper `#ffffff`) | Teal (`#04342C` strong, `#E1F5EE` soft) |
| Dark | Near-black (`#0e0e0d` canvas, `#16161a` paper) | Mint (`#9FE1CB` strong, `#085041` soft) |

### Typography

- **Sans:** Inter (body, UI)
- **Serif:** Fraunces (headings, digest narrative)
- **Mono:** JetBrains Mono (code, TOTP input, timestamps)

### Brand Mark

A single pulsing dot (●) in the accent color, next to "Pulse" in Fraunces serif. The dot animates with a subtle glow.

---

## Privacy

Pulse takes privacy seriously:

- **Strict mode:** AI sees only email metadata (sender, subject). No body content sent.
- **Balanced mode (default):** AI processes emails but financial content is filtered first.
- **Full AI mode:** Everything processed for maximum accuracy.
- **Financial filter:** Strips sensitive numbers before AI processing.
- **DOMPurify:** All email HTML sanitized before rendering.
- **Encrypted tokens:** Gmail OAuth tokens encrypted at rest (AES-256-GCM).
- **No telemetry:** Zero analytics, no tracking, no data sent to anyone except Groq for AI processing.

---

## Cost

Pulse is designed to run on free tiers:

| Service | Cost | Free Tier |
|---|---|---|
| Groq AI | $0 | 500K tokens/day, 30 req/min |
| Gmail API | $0 | Unlimited for personal use |
| Google Pub/Sub | $0 | 10 GB/month free |
| Supabase | $0 | 500 MB storage, 2 GB bandwidth |
| Railway | $0-5/mo | 500 hours/month free |
| Vercel | $0 | 100 GB bandwidth free |
| Web Push | $0 | No cost |

**Total estimated monthly cost: $0-5** depending on Railway usage.

---

## Recovery & Operations

See [GUIDE.md](../GUIDE.md) for comprehensive recovery procedures:

- Lost phone (TOTP recovery)
- Forgot master password
- Gmail token expiry
- Groq model deprecation
- Encryption key management
- Database maintenance
- Upgrading to semantic search

---

## Future Roadmap

- [ ] Semantic search (OpenAI embeddings + pgvector)
- [ ] Shared auth package (Pulse + Daybook)
- [ ] Deploy Daybook to Vercel
- [ ] Browser extension (save to Daybook)
- [ ] Voice input for search queries
- [ ] Attachment OCR (if NotebookLM isn't enough)

---

## Contributing

This is a personal project. Not accepting contributions at this time.

---

## License

Private. All rights reserved.

---

<div align="center">
  <sub>Built with ☕ and too many debugging sessions.</sub>
</div>