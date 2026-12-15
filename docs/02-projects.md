# Projects

<!-- One section per project. The agent answers "tell me about X" from here,
     so write the WHY and the hard part, not just the stack. 150–300 words
     each is plenty. Prefilled with one-liners from your resume — expand. -->

## CLAUDE.md study
Solo research analysing 1,126 CLAUDE.md files — "what developers tell their
AI agents." Mentor: Prof. Kaiser Pister.
<!-- TODO: key findings, what's surprising, status (blog post? CHI poster?),
     link. This is your flagship — give it the most words. -->

## Tone Training (SPAN Lab)
React Native app for Mandarin tone learning; Perception + Production modes,
Production in user testing. PI: Prof. G. Nike Gnanateja.
<!-- TODO: your role, tech decisions, what user testing showed. -->

Runway
What it is
Runway is a study planner for college students that reads their Canvas courses and works out when to start preparing for each exam and deadline. When something changes in Canvas, like an announcement moving a midterm, an AI agent proposes a new plan, code checks it, and the student can undo it. A four-person CS 639 project at UW–Madison, Fall 2026.
My role
I owned how Runway gets a student's Canvas data: the Chrome extension, pairing it with an account, the ingest endpoint, change detection and the synthetic test data. I also built the Connect screen and, with a teammate's agreement, took over wiring the frontend to the real API. After the graded deadline I built Study Buddy corrections and supporter invite codes for the class expo.
Tech stack

* Backend: Python, FastAPI, SQLAlchemy, Alembic, strict Pydantic, MySQL 8, Redis.
* AI: Gemini on Vertex AI, through the team's gateway, with Canvas text passed only as marked untrusted input.
* Frontend: Vite, React, TypeScript, Tailwind v4, Radix.
* Extension: Chrome Manifest V3, TypeScript.
* Delivery: pytest, Playwright, GitLab CI, Docker on a GCP VM; every merge to main deploys.

Features shipped (merged to main)

* Chrome extension: reads Canvas with GET requests only, through the student's own session. It never sends cookies or passwords and never writes to Canvas.
* Pairing: an 8-character code gives the extension a hashed, revocable device token.
* Ingest: stores each sync in one transaction, then starts the pipeline.
* Change detection: plain code, no AI. It spots moved dates, new grades, new files and new or edited announcements. Canvas has no "edited at" time, so I compare a hash of title and body.
* Synthetic data: nine made-up syncs, plus a replay script.
* Connect screen and real-API wiring.
* Study Buddy corrections: a student types "LIS Exam 2 is just a placeholder"; the AI picks the item, code checks it, and nothing changes until they press Apply. A real-model run passed 16 of 16 cases, including two prompt-injection attempts.
* Supporter invite codes: the student creates a one-time code, and a parent, advisor or tutor enters it to see what the student chose to share.

Features in progress (not merged to main)

* Study Buddy practice quizzes: built locally, not merged. The AI writes questions from a class's Canvas material, and code keeps a question only if its quoted passage is really in that material. Two real-model runs on made-up notes kept 15 of 15 questions. Lecture-slide PDFs aren't read yet.

Key technical decisions and why

* Read Canvas through the student's browser: we couldn't get a Canvas test instance, and this needs no permission from the school.
* The AI proposes, code decides: quote, ID and date checks are plain code, and every reply the student sees is a fixed sentence written in code.
* Strict schemas: Pydantic's default accepted "12.5" as a score and a Unix timestamp as a time.
* Invite codes, not email: there was no email service, and a code works on any device. Codes are 10 characters without look-alikes, stored hashed, single-use for 7 days, and rate-limited.

Hard problems and how I solved them

* Pairing failed on first install although unit tests passed: Chrome closes the popup while its permission prompt is open. Only a real install showed it, so I now test extension flows on a real install, not just unit tests.
* Our grades didn't match Canvas because we couldn't see drop rules. I stored Canvas's own course grade, then passed drop rules into the grade engine.
* 17 empty "did something change?" questions on the live site: the first explanation was wrong. Run traces showed a first sync sent the whole term's announcements, so old posts are now stored as history.
* Real-model evals caught bugs mock tests missed: an output cap that was too low, and a quiz format the model broke.

Team and collaboration
Four-person team: one teammate did the platform, sign-in, CI and deploy; one the AI pipeline and evaluation; one the screens; I did the Canvas data. Each merge request named one reviewer and added a handoff-log entry. I used Claude Code throughout, and for every fix I checked that the new tests fail on the old code.
Current status
Course finished: final submission Dec 8, 2026; class expo Dec 11. My Canvas-data work, demo polish, Study Buddy corrections and invite codes are merged to main. Practice quizzes exist locally only and are not merged to main.

## Swipewatch
Movie discovery: TMDB + Gemini re-ranking, live on Vercel.
<!-- TODO: link, how the re-ranking works, what you learned. -->

## Gesture Recognition Presenter
MediaPipe + PyTorch gesture-controlled presenting; you were Web Lead.
<!-- TODO: accuracy, hardest gesture, demo link. -->

## NutriLens
PWA that logs nutrition from photos using a vision LLM.
<!-- TODO: model choice, accuracy limits, why a PWA. -->

## FridgeLens
Android app, you led the team (in progress).
<!-- TODO: what it does, team size, your part. -->

## CineVerse
Flask/MySQL movie database, 45,000+ films.
<!-- TODO: schema highlights, queries you're proud of. -->

## This website's agent
<!-- TODO once built: the meta entry — how the chat agent on arnavbatra.com
     works, docs-in-context instead of RAG, cost per message. Visitors WILL
     ask the agent about itself. -->
