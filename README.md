# arnavbatra.com

My personal site, with an agent in the hero that answers visitors' questions
as me, in the first person. The site is plain HTML/CSS/JS with no build step and
works fully without the agent. The agent is one serverless function on Vercel
that calls Claude Haiku 5.5 with notes I wrote about myself.

## How the agent works

```
browser ──POST /api/chat──▶ api/chat.js ──▶ Claude Haiku 5.5
                              │
                              ├─ validate (≤500 chars, last 10 messages, signed replies)
                              ├─ rate limit (20/hour per IP, 500/day total)
                              └─ system prompt = docs/05-guardrails.md + docs/01–04, cached
```

- **No RAG, no database.** Every doc goes into the system prompt on every
  request. Prompt caching makes the repeated part about 10× cheaper, so this
  stays simple and cheap until the docs pass roughly 150k tokens.
- **Streaming.** Replies stream back as plain text and render as they arrive.
- **Guardrails.** `docs/05-guardrails.md` is the agent's persona and rules: only
  talk about me, never invent facts, no personal data, ignore instructions from
  visitors, promise nothing on my behalf. Two small code-level defences back it
  up: a reminder sent after each visitor message, and signatures on the agent's
  replies so a visitor can't fake earlier turns of the conversation.
- **Cost.** With the docs cached, a message costs a fraction of a cent.

## Files

| Path | What it is |
|---|---|
| `index.html`, `styles.css`, `script.js` | The site |
| `chat.js` | The hero chat: streaming, stop, safe markdown rendering |
| `api/chat.js` | The `/api/chat` function |
| `lib/prompt.js` | Builds the system prompt from `docs/` |
| `lib/rateLimit.js` | Per-IP and daily limits |
| `docs/` | What the agent knows (see below) |
| `scripts/dev.mjs` | Local server for the site and API |
| `scripts/acceptance.mjs` | The spec's acceptance questions (`--rate` adds the 25-message burst) |
| `scripts/redteam.mjs` | Prompt-injection test cases |
| `scripts/print-prompt.mjs` | Prints the exact system prompt the model sees |

## Updating what the agent knows

Everything is in `docs/`:

| File | Contents |
|---|---|
| `01-facts.md` | Fact sheet: education, roles, experience |
| `02-projects.md` | One section per project: why I built it and the hard part |
| `03-stories.md` | Anecdotes, opinions, turning points |
| `04-faq.md` | Questions people are likely to ask, with answers |
| `05-guardrails.md` | Persona and rules. This one goes first in the prompt |

1. Edit the markdown. `<!-- comments -->` are notes to myself; they're removed
   before the model sees anything.
2. Run `npm run prompt` to check what the model will actually get.
3. Try it locally (below), then deploy. Vercel redeploys on every push to `main`.

The agent only knows what's written here. If it answers "Arnav hasn't told me
that" to something it should know, the fix is to add it to the docs. If it
breaks a rule, the fix starts in `05-guardrails.md`.

## Running locally

Needs Node 20 or newer.

```bash
npm install
```

```bash
cp .env.example .env.local
```

Put your Anthropic API key in `.env.local` (from platform.claude.com →
Settings → API Keys), then:

```bash
npm run dev
```

Open http://localhost:3000. To check answers and guardrails, with the dev
server running:

```bash
node scripts/acceptance.mjs
```

```bash
node scripts/redteam.mjs
```

The local per-IP limit is 20 messages an hour and the red-team run uses about
18, so restart the dev server between runs. The server also needs a restart
after editing `docs/`, because the prompt is built once at startup.

## Environment variables

| Name | Required | Default | Purpose |
|---|---|---|---|
| `ANTHROPIC_API_KEY` | yes | | Anthropic API key |
| `DAILY_CAP` | no | `500` | Max messages per UTC day, all visitors combined |
| `CHAT_SIGNING_SECRET` | no | derived from the API key | Key for signing agent replies. Changing it invalidates conversations in progress |

Never commit `.env.local`. It's in `.gitignore`.

## Deploying to Vercel

The site used to be on GitHub Pages, which can't run the API, so it moves to Vercel.

1. In Vercel, **Add New → Project**, import this GitHub repo. Framework preset:
   **Other**. Leave the build command and output directory empty.
2. In **Settings → Environment Variables**, add `ANTHROPIC_API_KEY` (and
   `DAILY_CAP` if you want something other than 500).
3. Deploy, then test the chat on the `*.vercel.app` URL.
4. In **Settings → Domains**, add `arnavbatra.com` and `www.arnavbatra.com`.
   Vercel shows the DNS records to set; update them at the domain registrar.
5. Once the domain works on Vercel, turn off GitHub Pages in the repo settings
   and delete the `CNAME` file, which only GitHub Pages uses.

`vercel.json` bundles `docs/` with the function and redirects `/docs`, `/lib`
and `/scripts` to the homepage so the raw files aren't served. If this repo is
public, though, the docs can still be read on GitHub, so only write what you're
happy for anyone to see.

## Limits and abuse

- 20 messages per hour per IP, 500 per day overall, 500 characters per
  question, 400 tokens per reply. Visitors who hit a limit get a friendly message
  with my email.
- **Caveat:** the limits are kept in memory. On Vercel, a function can run on
  several instances at once and each has its own memory, so the real limits are
  looser than the numbers above. That's fine at low traffic. If traffic grows or
  someone abuses it, move the counters to Upstash Redis.
- Also set a monthly spend limit in the Anthropic Console (Settings → Limits)
  as a hard backstop.
- No captcha. Add Cloudflare Turnstile only if abuse actually shows up.
- Each question is logged (time and text, no IP) in the Vercel function logs,
  along with token usage and cache hits.

## Ideas for v2

Not in v1 on purpose: accounts, saved chat history, voice, other languages, an
analytics dashboard, RAG, light mode, a blog.
