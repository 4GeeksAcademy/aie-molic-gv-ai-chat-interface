# TokenFlow AI — Chat Interface

> **Talk to the Machine** — A functional prototype AI chat interface powered by [Groq](https://groq.com), built with Next.js, React, and TypeScript.

TokenFlow AI is a single-page chat application that connects to a real large language model (LLM) via the Groq API. It displays conversation history, tracks token usage in real time, and persists the session locally so you never lose your context — even after reloading the page.

---

## Features

- 🤖 **Real AI conversations** connected to Groq's inference API (model: `qwen/qwen3.8-27b`)
- 📜 **Full conversation history** — every message is sent to preserve context
- 📊 **Live token metrics** — track prompt, completion, and total tokens per session
- 🍩 **Token distribution chart** — visual breakdown of prompt vs. completion tokens
- ⏱️ **Response time and speed** — see how fast the model responds (ms and tok/s)
- 🔄 **Session persistence** — your chat survives page reloads via `localStorage`
- 🧹 **Clear conversation** — reset all messages and stats with one click
- 🌙 **Dark / light theme** — toggle between themes
- 📱 **Responsive design** — works on desktop and mobile
- 🔄 **4-state connection indicator** — shows connection status at a glance
- 🛡️ **Secure by design** — API keys are never exposed to the browser

---

## Tech Stack

| Technology | Purpose |
|---|---|
| [Next.js](https://nextjs.org) 16.4.6 | React framework with App Router |
| [React](https://react.dev) 19.3.0 | UI library |
| [TypeScript](https://www.typescriptlang.org) 5.x | Type safety |
| [Tailwind CSS](https://tailwindcss.com) 4.3.3 | Styling |
| [Groq API](https://console.groq.com) | AI inference |
| [Lucide React](https://lucide.dev) | Icons |
| [next-themes](https://github.com/pacocoursey/next-themes) | Theme switching |
| [class-variance-authority](https://cva.style) | Component variants |

---

## Architecture

```
┌──────────┐     fetch()     ┌──────────────────┐     fetch()     ┌──────────┐
│  Browser │ ──────────────> │  /api/chat (Next) │ ──────────────> │  Groq    │
│  (React) │ <────────────── │  Route Handler   │ <────────────── │  API     │
└──────────┘     JSON        └──────────────────┘     JSON        └──────────┘
                                                           │
                                                    Authorization: Bearer
                                                          
    localStorage ◄── useEffect ──► React State (messages, stats)
```

### Communication flow

1. User types a message → React adds it to state and sends the full history to `POST /api/chat`
2. The server route handler reads `GROQ_API_KEY` from `process.env`, builds the `Authorization` header, and forwards the conversation to Groq using native `fetch` with `async/await`
3. Groq returns the model response including `usage` (token counts), `model` name, and generated content
4. The server relays the response back to the frontend
5. React updates the message list, recalculates stats via `computeSessionStats()`, and persists the conversation to `localStorage`

**The API key never leaves the server.** The `GROQ_API_KEY` environment variable is set in `.env.local` (excluded from Git via `.gitignore`), and only the Next.js route handler ever reads it.

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org) 18+ (LTS recommended)
- npm, yarn, pnpm, or bun
- A [Groq API key](https://console.groq.com/keys)

### Installation

```bash
# Clone the repository
git clone https://github.com/your-username/aie-molic-gv-ai-chat-interface.git
cd aie-molic-gv-ai-chat-interface

# Install dependencies
npm install
```

### Configuration

1. Create a `.env.local` file in the project root:

```bash
cp .env.example .env.local
```

2. Open `.env.local` and add your Groq API key:

```
GROQ_API_KEY=gsk_your_key_here
```

> **Security note:** `.env.local` is already listed in `.gitignore`. The key is only accessed server-side in `src/app/api/chat/route.ts` and never exposed to the browser.

### Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Model

The application uses **`qwen/qwen3.8-27b`** from Groq.

> **Why this model?** The initial specification referenced `qwen/qwen3.6-27b`, but a verification of Groq's available models via `GET /v1/models` confirmed that the correct identifier is `qwen/qwen3.8-27b`. This was documented and applied in Phase 2 of the project.

---

## Metrics & Analytics

All metrics are derived exclusively from the `usage` object returned by Groq in each response. There are no simulated or estimated values.

| Metric | How it's calculated |
|---|---|
| **Prompt tokens** | Sum of `usage.promptTokens` across all assistant responses |
| **Completion tokens** | Sum of `usage.completionTokens` across all assistant responses |
| **Total tokens** | `promptTokens + completionTokens` |
| **Completed requests** | Count of assistant messages with a `usage` object |
| **Response time** | Measured with `performance.now()` in the browser, per request |
| **Tokens per second** | `completionTokens / (responseTimeMs / 1000)`, rounded to integer |
| **Token distribution** | `(prompt / total) × 100%` vs. `(completion / total) × 100%` |
| **Model name** | Returned by Groq in the `model` field of each response |

The stats panel includes:
- **TotalTokensCard** — total accumulated tokens
- **MetricCard** — prompt and completion token counts with color-coded bars
- **TokenDistribution** — donut chart showing prompt vs. completion ratio
- **LastInteractionCard** — usage breakdown of the most recent response
- **ModelInfoCard** — provider, model name, last response time, speed, request count

---

## Persistence

Session data is stored in the browser's **`localStorage`** under the key `tokenflow_session`.

- **On load:** `messages` starts as an empty array (`[]`), so the server-rendered HTML matches the client. After hydration, a `useEffect` reads `localStorage` and validates the data structure using `isValidMessage`. Messages must have `id`, `role` (`user` | `assistant`), and `content`. If `usage` is present, token values are checked to be finite non-negative numbers. Invalid or corrupt data is silently discarded. State updates use `startTransition` to comply with React 19 ESLint rules.
- **On change:** a `useEffect` hook (guarded by an `isRestored` flag) saves the message array whenever it changes, or removes the key if the array is empty.
- **On clear:** `localStorage.removeItem()` is called, and a `sessionVersion` counter prevents stale responses from modifying the state.

After a page reload, the connection indicator starts as **"unverified"** and only changes to **"connected"** after a successful API call.

### Connection states

| State | Color | Meaning |
|---|---|---|
| `unverified` | Gray | No requests made yet (including after restore) |
| `connecting` | Yellow | Request in progress |
| `connected` | Green | Last request succeeded |
| `error` | Red | Network error or API unreachable |

---

## Screenshots

> Screenshots will be added by the user after validation.

---

## Development Methodology

This project follows **Spec-Driven Development (SDD)**:

1. **Context** — `context.md` defines the project scope, constraints, and requirements
2. **Specification** — each phase has a `spec.md` with functional and technical specs
3. **Plan** — `plan.md` details the implementation strategy
4. **Tasks** — `task.md` breaks the work into small, verifiable checklists
5. **Implementation** — code is written and validated against the checklists
6. **Validation** — lint, build, manual testing, and acceptance criteria review

All SDD documents are under [`specs/`](./specs/).

---

## Validation

After making changes, run:

```bash
npm run lint     # Lint check
npm run build    # Production build
```

Manual validation checklist (also in `context.md`):

1. Send a message → Groq responds
2. Send multiple messages → context is preserved
3. Check token metrics → totals match sum of individual responses
4. Reload the page → conversation is restored, indicator shows "unverified"
5. Continue the restored conversation → Groq remembers the context
6. Clear the conversation → messages disappear, welcome screen shows
7. Reload after clear → still at welcome screen (empty state)
8. Disconnect network → error message shown, history preserved
9. Press Retry → request resends without duplicating messages
10. Toggle theme → light/dark work correctly
11. Resize browser → layout adapts responsively

---

## Project Structure

```
src/
├── app/
│   ├── api/chat/route.ts       # API route handler (server)
│   ├── globals.css             # Global styles, OKLCH colors, themes
│   ├── layout.tsx              # Root layout with ThemeProvider
│   └── page.tsx                # Entry point
├── components/
│   ├── tokenflow/
│   │   ├── tokenflow-app.tsx   # Main orchestrator
│   │   ├── chat/               # Chat UI components
│   │   ├── header/             # App header with connection indicator
│   │   └── stats/              # Statistics panel components
│   └── ui/                     # Base UI components (button, sheet, etc.)
└── lib/
    └── tokenflow/
        ├── api.ts              # sendChatMessage + ChatError
        ├── demo-data.ts        # Demo/simulated data (deprecated)
        ├── stats.ts            # computeSessionStats + formatters
        └── types.ts            # TypeScript types
```

---

## License

This project is for educational/demo purposes as part of a 4Geeks Academy assignment.

---

## 🇪🇸 Versión en español

See [README.es.md](./README.es.md) for the Spanish version of this document.
