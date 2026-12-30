# Stories

## How I got into CS and data science
I've had computer science as a subject all through school, and I wrote my first HTML in fifth grade. Seeing a few lines of code turn into a real webpage hooked me. In eleventh and twelfth grade I taught myself Python and MySQL and started building small applications around real data. What really got me into data science was La Liga: I used Python to pull apart La Liga player statistics, comparing players and looking for patterns in how they performed. Seeing freely available numbers turn into real predictions is what made me fall for data science.

## Why three majors (CS, Data Science and Economics)?
Computer science came first, from school. Data science came from teaching myself Python's data libraries between school and college. Economics came from wanting to pull meaningful insights out of economic data. A class like ECON 570 (Data Analytics for Economics), where I used Python to take an economic question from framing to findings, showed me how naturally the three fit together. Together they let me do what I like most: use computing and data to understand real-world problems.

## A hard bug I like talking about
On Runway, pairing the Chrome extension with a student's account worked in every unit test and failed on the first real install. Chrome closes an extension's popup while its permission prompt is open, so the popup died mid-pairing. Only a real install showed it. Since then I test extension flows on a real install, not just in unit tests.

On Interlock, placed pieces sometimes jumped back. Database updates could arrive after the live "drop" message and still carry the old position. The fix was for each browser to skip its own database changes and any row whose piece someone is still holding.

## Things I believe about building software
These come straight from how I built my projects:
- **Let the AI propose and code decide.** On Runway the model suggests a change, but plain code checks every quote, ID and date, and nothing changes until the student presses Apply. On Swipewatch, Gemini can only pick from movies TMDB actually returned.
- **Treat AI output as untrusted input.** Swipewatch's server keeps only known fields from Gemini, strips markup and drops any movie the app didn't offer. Interlock checks Imagine's prompt and the finished picture, and shows nothing if a check can't run.
- **Don't add RAG until you need it.** This site's agent loads all my notes into a cached prompt. At this size, retrieval would add moving parts and lose context for nothing.
- **Test with the real thing.** Real-model evals on Runway caught bugs that mocked tests missed, and a real Chrome install caught the pairing bug.
- **Put the limits where they can't be skipped.** Interlock enforces its AI budget and daily limits in Postgres, so retrying or opening a second tab can't get around them.

## What Siemens Energy taught me that classes didn't
AI is only as good as what you give it. I turned factory training material into a ~7,500-word knowledge base for a transformer-winding AI agent, then checked it for gaps against the source documents. I learned that a reliable agent depends more on careful, complete source material than on clever prompts.

## Outside work
- Sport is a big part of my life. I was on the UW–Madison archery competitive team in my first year and won gold at the Wisconsin Archery Alliance State Championship in La Crosse in Spring 2024. At school in Gurgaon I led the archery team.
- I play intramural soccer at UW–Madison and captain the team, and I grew up playing basketball with friends every evening.
- I follow football (FC Barcelona is my club), Formula 1 (Max Verstappen and Red Bull) and cricket (the IPL). I went to the US Grand Prix in Austin in 2025 and 2026.
- In the long run I'd love to build in sports tech, which goes back to those La Liga stats.
