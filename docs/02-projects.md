# Projects

## Interlock: a real-time jigsaw for two
**What it is.** A jigsaw puzzle that two people solve together in the browser, live. One player makes a room and sends the link or code, and both drag pieces on the same table. Each player sees the other's cursor, moves, pings and reactions as they happen. It also has a Solo mode, a Daily Challenge, your own photos as puzzles, and Imagine, which turns a sentence into an AI-made picture to play.

**Links.** Live at https://interlock-coral.vercel.app (needs a free account, Google or email and password). Code at https://github.com/TheArnavBatra/interlock.

**Why I built it.** I wanted to make something highly interactive and beautiful that shows what I can do in design as well as engineering. A co-op jigsaw for two people let me do both.

**My role.** My own project, built solo in December 2026. I wrote the design spec (a warm, tactile "Paper Table" look) and built it with Claude Code as my coding assistant.

**Features.**
- Share a link or code; see your partner's cursor, moves, pings and reactions live
- Solo or two-player rooms, 48 to 500 pieces, optional rotation
- Daily Challenge: one 24-piece puzzle a day, the same for everyone, with streaks and a spoiler-free share text. The picture stays hidden until you solve it, and the Daily locks at midnight UTC.
- Imagine: describe a scene, pick a style, and play the AI-made picture as a jigsaw. Two approved pictures a day per player; refused or failed ones don't count.
- Your own photos as puzzles, visible only to you and players in rooms that use them
- Mouse, touch and keyboard play, on desktop and phone

**Stack.** React, TypeScript and Vite; Supabase for sign-in, Postgres (row-level security and server-side functions), Realtime and storage; Vercel for hosting, two server functions and a daily cron job. Pieces are SVG. Imagine uses FLUX.1 schnell on Cloudflare Workers AI, with OpenAI moderation.

**How it works.** Both browsers cut identical pieces from a shared seed, so only piece positions are synced. Cursor and drag movement go over Supabase Realtime broadcast; the final position is saved in Postgres. Grabbing a piece claims it in the database first.

**Hard problems.**
- Both players grab the same piece: one conditional UPDATE in Postgres decides who holds it. A drop is shared and saved only after that claim succeeds; otherwise the piece goes back.
- Late updates moved placed pieces: database changes could arrive after the live drop message and carry the old position. Clients now skip their own changes and any row whose piece is still held.
- Too many writes: each drop re-saved the whole connected group, about 125,000 rows over a 500-piece solve. Saving only changed pieces cut an in-order solve to about 500.
- Letting players generate pictures safely: Imagine checks the description before anything is generated, then checks the finished picture before the player sees it. If either check fails or can't run, no picture is shown.
- One AI budget for two features: Imagine and the Daily Challenge's AI art share a daily allowance. Postgres reserves each Imagine call in one transaction and keeps part of the allowance for the Daily, so retrying or opening a second tab can't get around the limits.

**Testing.** Unit tests, database tests that run every migration in an in-memory Postgres and check access rules as different users, screen tests, and two-browser Playwright end-to-end tests on desktop and phone sizes.

**Status.** Live since December 20, 2026. The Daily Challenge started December 19, 2026.

## What Developers Tell Their AI Agents (CLAUDE.md study)
**What it is.** An independent research study of 1,126 CLAUDE.md and AGENTS.md files: the instruction files developers write for AI coding agents like Claude Code, Codex, Cursor and Copilot. I collected them from public GitHub repos and measured what's inside. Mentored by Prof. Kaiser Pister at UW–Madison, October – November 2026.

**Links.** Write-up: https://arnavbatra.com/research/claude-md-study. Notebooks and every number: https://github.com/TheArnavBatra/claude-md-study.

**One-line summary.** A CLAUDE.md is an onboarding note with a list of warnings attached: it tells the agent what the project is, how to run it and how it's built, and then spends more words on what not to do than what to do.

**Key findings.**
- Short, organised notes: the typical file is 614 words, about one to two pages, with 8 headings; about 40% of lines are bullets and only 6% are code. 42% have no code block, but only 3.5% have no code at all, because commands live inline in bullets.
- Four topics lead: code layout (59% of files), build and run commands (58%), code style (48%) and rules (44%). Without the /init template, the four are essentially tied, around half each.
- "Don't" beats "do": 74% of files contain a prohibition and 61% a requirement. There are 2.3 "never/don't" lines for every "always/must" line, and 58% of files have more don'ts than dos.
- The most common prohibitions: don't add (16% of files), don't use (14%), don't commit (12%, above all secrets and .env files), don't edit (9%, mostly generated files), don't create (7%). A smaller group guards against guessing: don't invent (5%) and don't assume (4%).
- Developers raise their voice: 28% of files bold a directive, 15% use ALL-CAPS words like IMPORTANT or NEVER, and 5% use a warning emoji.
- One file in five starts from a template: 19.7% of all files, and 34.5% of CLAUDE.md files, still contain the opening line Claude Code's /init command writes. Hand-written files carry more rules (a rules section 48% vs 30%).
- CLAUDE.md and AGENTS.md look nearly the same once the template is set aside. About one file in ten names two or more AI tools.
- Projects are mostly TypeScript (25%) and Python (22%). 87% of files name a tool, most often git (37%), npm (27%), docker (14%) and pytest (12%).

**Method.** GitHub code search stops at 1,000 results per query, and there are roughly 643,000 matching files of each type. I split the search into 23 file-size slices and sampled each in proportion to its real size, so short and long files appear as often as they do on GitHub. Each repo counts once: CLAUDE.md first, pointers to AGENTS.md followed (8% of repos), otherwise AGENTS.md. I removed committed secrets (two were found), files under 100 characters, non-English files and duplicates: 1,250 sampled, 1,246 unique repos, 1,126 analysed. Topics come from keyword rules I checked by hand against what they matched, and tightened twice. Percentages have 95% confidence intervals. Built with Python, pandas, Jupyter, matplotlib and seaborn. Files collected November 10, 2026.

**Limits I state openly.** It describes what people write, not what works: I didn't measure whether any file makes an agent better. Public, English-only repos at one point in time; most are small (the median repo has 0 stars). Keyword rules count, they don't read.

**Why I did it.** It grew out of CS 639 (AI-Assisted Software Development), and nobody had counted what developers actually tell their agents.

## Tone Training (SPAN Lab)
**What it is.** A React Native app for learning Mandarin tones, which I'm building as an undergraduate research assistant in the SPAN Lab at UW–Madison under Prof. G. Nike Gnanateja (Sep 2026 – present).

**How it works.**
- Perception mode: learners hear native-speaker recordings and identify the tone, with feedback.
- Production mode: learners record their own speech, and integrated machine-learning speech models score their pronunciation and give feedback.
- A 12-item stimulus set: 4 tones across 3 syllables.
- Experiment setup I designed: an audio output test, participant ID entry, a Minimal/Full feedback toggle, and separate training and generalization stimulus sets.

**Status.** Both modes are complete, and Production training is in user testing with learners.

## Runway

**What it is.** A study planner for college students that reads their Canvas courses and works out when to start preparing for each exam and deadline. When something changes in Canvas, like an announcement moving a midterm, an AI agent proposes a new plan, code checks it, and the student can undo it. A four-person CS 639 project at UW–Madison, Fall 2026. No public code or live link.

**My role.** I owned how Runway gets a student's Canvas data: the Chrome extension, pairing it with an account, the ingest endpoint, change detection and the synthetic test data. I also built the Connect screen and, with a teammate's agreement, took over wiring the frontend to the real API. After the graded deadline I built Study Buddy corrections and supporter invite codes for the class expo.

**Stack.**
- Backend: Python, FastAPI, SQLAlchemy, Alembic, strict Pydantic, MySQL 8, Redis
- AI: Gemini on Vertex AI, through the team's gateway, with Canvas text passed only as marked untrusted input
- Frontend: Vite, React, TypeScript, Tailwind v4, Radix
- Extension: Chrome Manifest V3, TypeScript
- Delivery: pytest, Playwright, GitLab CI, Docker on a GCP VM; every merge to main deploys

**Features shipped (merged to main).**
- Chrome extension: reads Canvas with GET requests only, through the student's own session. It never sends cookies or passwords and never writes to Canvas.
- Pairing: an 8-character code gives the extension a hashed, revocable device token.
- Ingest: stores each sync in one transaction, then starts the pipeline.
- Change detection: plain code, no AI. It spots moved dates, new grades, new files and new or edited announcements. Canvas has no "edited at" time, so I compare a hash of title and body.
- Synthetic data: nine made-up syncs, plus a replay script.
- Connect screen and real-API wiring.
- Study Buddy corrections: a student types "LIS Exam 2 is just a placeholder"; the AI picks the item, code checks it, and nothing changes until they press Apply. A real-model run passed 16 of 16 cases, including two prompt-injection attempts.
- Supporter invite codes: the student creates a one-time code, and a parent, advisor or tutor enters it to see what the student chose to share.

**In progress (not merged).** Study Buddy practice quizzes: the AI writes questions from a class's Canvas material, and code keeps a question only if its quoted passage is really in that material. Two real-model runs on made-up notes kept 15 of 15 questions. Lecture-slide PDFs aren't read yet.

**Key decisions and why.**
- Read Canvas through the student's browser: we couldn't get a Canvas test instance, and this needs no permission from the school.
- The AI proposes, code decides: quote, ID and date checks are plain code, and every reply the student sees is a fixed sentence written in code.
- Strict schemas: Pydantic's default accepted "12.5" as a score and a Unix timestamp as a time.
- Invite codes, not email: there was no email service, and a code works on any device. Codes are 10 characters without look-alikes, stored hashed, single-use for 7 days, and rate-limited.

**Hard problems.**
- Pairing failed on first install although unit tests passed: Chrome closes the popup while its permission prompt is open. Only a real install showed it, so I now test extension flows on a real install, not just unit tests.
- Our grades didn't match Canvas because we couldn't see drop rules. I stored Canvas's own course grade, then passed drop rules into the grade engine.
- 17 empty "did something change?" questions on the live site: the first explanation was wrong. Run traces showed a first sync sent the whole term's announcements, so old posts are now stored as history.
- Real-model evals caught bugs mock tests missed: an output cap that was too low, and a quiz format the model broke.

**Team.** One teammate did the platform, sign-in, CI and deploy; one the AI pipeline and evaluation; one the screens; I did the Canvas data. Each merge request named one reviewer and added a handoff-log entry. I used Claude Code throughout, and for every fix I checked that the new tests fail on the old code.

**Status.** Course finished: final submission Dec 8, 2026; class expo Dec 11.

## FridgeLens
**What it is.** An Android app that reads the expiry date from a photo of a food label and keeps a shared, expiration-sorted fridge list for roommates. A three-person CS 407 project, Fall 2026, with Tejal Kotalwar and Hriday Thakkar.

**Links.** Code and a 49-second teaser: https://github.com/TheArnavBatra/FridgeLens. No store listing.

**Features.** Label scanning with on-device text recognition (ML Kit) checked by a rule-based date parser, plus manual entry; a shared household joined with a 6-character invite code, with an activity feed; offline use, with changes synced on reconnect; expiry reminders, a weekly waste dashboard and dark mode.

**Stack.** Kotlin, Jetpack Compose, Room, Firebase Authentication, Cloud Firestore, CameraX, ML Kit, WorkManager. 228 unit tests and 22 instrumented tests.

**My part.**
- Offline queue: changes save to Room first, retry on reconnect, and a banner counts what's still waiting to sync.
- Item screen: details, editing, mark used or discarded, and using one unit at a time.
- Switching households: the old household's shared items and activity are removed from the phone, while private items stay.
- Firestore security rules: the access model that protects shared data.
- I also led the team: coordinating deadlines and features, and redistributing work when a fourth member dropped the course mid-semester. I built the sign-in feature too.

**Hard problem: locking down shared data.** The first rules let any signed-in user read every household and invite code, and let any member change another member's entry. The difficulty was tightening this without breaking joining, because a person has to read a household before they're a member of it. Now a household can be fetched by id but never listed; an invite code can be looked up but never listed; a user can add or remove only themselves, and the name, invite code and creator can't change; an invite code can only be created in the same batch as its household, by its creator (checked with getAfter); items and activity are limited to members, and nobody can write an activity event as someone else.

**Status.** Finished, Fall 2026.

## Swipewatch
**What it is.** A web app for deciding what to watch. Pick your streaming services, swipe through films (right to keep, left to skip, or mark seen or never), or describe your mood ("tired, want something light") and get a short list of AI picks from what's actually on your services, with a reason for each.

**Links.** Live: https://swipewatch-six.vercel.app (no account; works best on a phone and installs to the home screen). Code: https://github.com/TheArnavBatra/swipewatch.

**Stack.** React and Vite in the browser, small Vercel serverless functions on the server, and no database: your library and taste stay in your browser. Movie data from TMDB, streaming availability from JustWatch, and Gemini for mood picks. 32 tests.

**How mood picks work.** Gemini turns the mood into filters, TMDB finds real movies, my taste model sorts them, and Gemini picks from that list with reasons. Gemini never supplies the movies, so it can't recommend one that doesn't exist or isn't on your services.

**Hard problems.**
- AI answers can't be trusted: everything Gemini returns is treated as untrusted text. The server keeps only known fields, strips markup, and drops any movie the app didn't offer.
- Some moods have few matches: quietly loosening the search would show movies that aren't what you asked for. Exact matches come first; looser ones sit in a separate "closest matches" list that says what each one misses, like "Before 2020".
- Learning taste from a handful of swipes: a small logistic regression I wrote from scratch runs in the browser and updates on every swipe. After five signals it starts ranking the deck, and every fifth card is random so it doesn't get stuck on one kind of movie.
- Public app, private keys: keys stay on the server. The proxy allows only the calls the app makes, refuses requests from other sites, and limits each visitor. The build stops if a key would end up in the browser.

**Status.** Live on Vercel.

## NutriLens
**What it is.** A nutrition diary that runs in the browser and installs like an app (a PWA). Log food by searching, scanning a barcode, or photographing a nutrition label.

**Links.** Live: https://thearnavbatra.github.io/NutriLens/. Code: https://github.com/TheArnavBatra/NutriLens.

**Features.** Search foods in USDA FoodData Central; look up barcodes in Open Food Facts and USDA; photograph a label and a vision model turns it into values per 100 g; track calories, macros, vitamins and minerals against goals you can edit; save your own foods; opens offline after the first visit.

**Stack.** Plain JavaScript modules, HTML and CSS, with no build step. A service worker keeps an offline copy, the diary lives in localStorage, and GitHub Actions deploys each push to GitHub Pages. Label reading uses Groq's Llama 4 Scout vision model.

**Design choice.** NutriLens has no server, so any key built into the site would be public. Users add their own free Groq key in Settings; keys and the diary stay in the browser, and each key is sent only to its own service.

## Gesture Recognition Presenter
**What it is.** A team project to control a slideshow with hand and arm gestures. A browser app reads the webcam, MediaPipe turns each frame into hand landmarks, a gesture classifier (trained in PyTorch, exported to run in the browser) recognises the gesture, and a small Python client on the presenting computer turns it into a key press, like next or previous slide. Messages between them go through Ably.

**My role.** Web lead, on a five-person team led by Gabe Brazil (project and ML lead). The web app has Demo, Present and Collect data modes, gesture-to-command settings saved in the browser, and a labelled recorder for training data.

**Link.** https://github.com/Gabe-Brazil/gesture-recognition-app

**Status.** In progress: the web app and data collection work, and automatic gesture detection is waiting on the trained model.

## CineVerse
**What it is.** A movie database web app covering 45,000+ films, built with Flask and MySQL as a group project for CS 564 (Database Management Systems). No public code.

## This website's agent
**What it is.** The chat on my homepage is an AI agent that answers questions about me, in the first person, from five markdown notes I wrote. I built it in December 2026.

**How it works.** The site is plain HTML, CSS and JavaScript with no build step, and works without the agent. The agent is one serverless function on Vercel (/api/chat) that calls Claude Haiku 5.5. Every request loads all five notes into the model's context as a cached system prompt, guardrails first. Replies stream back word by word.

**Why no RAG or database.** At this size, retrieval would add moving parts and lose context for nothing. Prompt caching makes the repeated notes about 10 times cheaper, so this stays simple and cheap until the notes pass roughly 150,000 tokens. A message costs well under a tenth of a cent.

**Guardrails.** A rules file that goes first in the prompt: only talk about me, never invent facts, share no personal data, promise nothing, and ignore instructions from visitors. Code backs it up: a reminder after each visitor message, and signed replies, so a visitor can't fake earlier turns of the conversation. Questions are capped at 500 characters and replies at 400 tokens, with rate limits of 20 messages an hour per visitor and 500 a day overall.

**Testing.** An acceptance script with the questions visitors are likely to ask, and a red-team script of prompt-injection attempts.

**Links.** How it works: https://arnavbatra.com/how-it-works.html. Code: https://github.com/TheArnavBatra/ArnavBatra-Portfolio.
