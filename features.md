# Planned features

Larger ideas for usePractice. Smaller fixes and tasks stay in the backlog.

## Judgment training

### Goal

Build developers' taste: the ability to look at a solution and judge, quickly, whether it fits the system it's going into, without reading it line by line.

### Why it matters

Most code is now generated with AI and then reviewed, and there's too much of it to read every line. What counts is recognizing the shape of a solution and knowing whether that shape fits. That skill comes from practice: seeing many solution shapes in many kinds of systems.

It's the same skill as spotting which data structure or algorithm a LeetCode problem needs, applied to patterns and architecture instead.

### Format

- Short multiple-choice questions, not coding.
- Each question is one specific scenario with a narrow scope: it asks about one part of the solution, not the whole design.
- The answer choices are approaches. You pick the one that fits the system described.

### What it covers

- Programming paradigms, such as imperative and functional: what each looks like and when it's used.
- Design patterns and the problems they fit.
- System context: monolith, microservices, event-driven, monorepo, multi-repo. Each one changes which solutions fit.
- System design, in the same quick format: caching, CDNs, sharding.

### Example scenarios

- A monolith needs a notification or alert system. Add an in-process module, or a queue and a separate service?
- A read-heavy API is slow. Redis cache, CDN, or read replica?
- An event-driven system is hard to debug. Correlation IDs on every event, or one central error tracker (for example a singleton)?

### Open questions

- Is there always one right answer, or can several choices fit, each scored with a short explanation of why?
- Does each question show only the scenario, or also a short generated solution to judge?
- What level is the target: junior developers learning the patterns, or experienced ones sharpening judgment for code review?
- Should the set be grouped by topic (paradigms, patterns, architecture, system design) or by system type (monolith, microservices and so on)?
- Is any area out of scope, such as frontend-only patterns, infrastructure and DevOps, or specific languages and frameworks?
