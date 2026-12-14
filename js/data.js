/* ------------------------------------------------------------------
   Everything personal lives here. Edit this object, reload, done.
   Empty strings hide the matching link/icon.
------------------------------------------------------------------- */
window.CONFIG = {
  name: "Ghazanfar Ali Ahmed",
  location: "India",
  intro: "Crafting apps and agents, one block at a time.",
  email: "ghazanfarahmed2006@gmail.com",
  year: 2026,

  socials: {
    github: "https://github.com/dtw-code",
    linkedin: "https://www.linkedin.com/in/ghazanfar-ahmed",
    x: "",
    instagram: "",
  },

  // Long-form details for the Agent view and llms.txt (from the résumé).
  siteUrl: "https://dtw-code.github.io/",
  summary: "B.Tech Computer Science undergraduate building systems that survive failure: crash-safe write paths, versioned schema migrations and server-authoritative real-time multiplayer. Six months shipping a production Flutter app on Supabase at an early-stage startup. Focused on solving real problems with mobile apps and automated workflows for AI agents.",
  education: [
    { school: "Kalinga Institute of Industrial Technology (KIIT)", degree: "B.Tech in Computer Science", year: "2028", notes: ["CGPA: 8.7 / 10", "Coursework: Data Structures and Algorithms, Operating Systems, DBMS, Computer Networks, Computer Architecture, OOP"] },
  ],
  experience: [
    { role: "Software Developer Intern", org: "Frunest", dates: "May 2026 – Oct 2026", notes: [
      "Built the delivery-partner Flutter app (view, accept and complete orders) on Supabase (PostgreSQL).",
      "Replaced the paid Maps API with one-tap navigation from coordinates already in the database, removing that cost entirely.",
      "Tracked order and partner state across the delivery lifecycle, adding OTP verification at handoff to stop false completions.",
    ] },
  ],
  skills: {
    Languages: ["Java", "Python", "C", "Dart", "JavaScript", "SQL"],
    Frameworks: ["Flutter", "Node.js", "Express.js", "Provider", "Socket.IO", "Starlette"],
    "Databases & Cloud": ["SQLite", "PostgreSQL (Supabase)", "Firebase (Firestore, Auth, FCM)", "MongoDB", "GCP"],
    "Tools & Testing": ["Git", "GitHub", "pytest", "flutter_test", "REST APIs", "WebSockets", "Postman"],
  },
  achievements: [
    "150+ data structures and algorithms problems solved on NeetCode.",
    "Hackathons: Adobe India Hackathon, Flipkart GRiD, HackerRank Orchestrate, WeMakeDevs Toggle Wars, Smart India Hackathon, HOLOCRON 2026.",
  ],

  // The inventory hotbar (up to 9 slots). `icon` is one of: python, java, c,
  // dart, flutter, supabase, sqlite, socketio, agent, git, typescript, kotlin.
  // `count` is the little stack number (hidden when 1); `color` tints the name.
  inventory: [
    { name: "Python", icon: "python", count: 2, color: "#ffd43b", lore: ["HOLOCRON · Experiment Guardian", "pytest, Starlette, analysis pipelines"] },
    { name: "Java", icon: "java", color: "#f0a35e", lore: ["OOP and data structures", "150+ DSA problems on NeetCode"] },
    { name: "C", icon: "c", color: "#8fa8ff", lore: ["Systems programming", "Operating systems coursework"] },
    { name: "Dart", icon: "dart", count: 3, color: "#55c8ff", lore: ["FinanceManager · Bundled IQ", "Frunest delivery app"] },
    { name: "Flutter", icon: "flutter", count: 3, color: "#55c8ff", lore: ["Shipped a production app at Frunest", "572 tests in FinanceManager"] },
    { name: "Supabase", icon: "supabase", count: 2, color: "#3ecf8e", lore: ["PostgreSQL behind the Frunest app", "Auth for Bundled IQ"] },
    { name: "SQLite", icon: "sqlite", color: "#a7d8f0", lore: ["10 versioned migrations", "Crash-safe undo log"] },
    { name: "Socket.IO", icon: "socketio", color: "#ffffff", lore: ["Real-time 1v1 matchmaking", "Server-authoritative scoring"] },
    { name: "Tool-calling Agents", icon: "agent", color: "#ff7bff", rarity: "Rare", lore: ["33 typed tools behind a write gate", "Every number computed in code"] },
  ],

  // The off-hand slot beside the hotbar: your résumé as an enchanted book.
  resume: { name: "Résumé", url: "assets/docs/Ghazanfar_Ali_Ahmed_Resume.pdf", lore: ["B.Tech CS, KIIT · 2028", "Click to read or download"] },

  allProjectsUrl: "projects.html",
  githubReposUrl: "https://github.com/dtw-code?tab=repositories",

  projects: [
    {
      id: "finance",
      lang: "Dart",
      tagline: "It does the typing, the maths and the remembering for you.",
      about: "A single-file local SQLite app for Android. Bank SMS and alert notifications become expenses on the phone, you can log by voice, and an assistant answers money questions from your own data. Your transactions never leave the device.",
      highlights: [
        "Native listeners parse bank SMS and alerts into expenses, with dedup indexes so nothing is counted twice.",
        "Hold the orb and say \"spent 250 on lunch yesterday\": a confirmation card appears before anything is written.",
        "A tool-calling agent with 33 typed tools behind a write gate. Every rupee figure comes from a deterministic calculator, and a grounding check verifies each answer.",
        "Every write is logged to an audit table with a one-tap undo.",
      ],
      layout: "featured",
      name: "FinanceManager",
      lines: ["Private, on-device personal finance for Android.", "Every figure computed in code, not by the model."],
      repo: "https://github.com/dtw-code/FinanceManager",
      primary: { label: "View code", url: "https://github.com/dtw-code/FinanceManager" },
      secondary: { label: "How it works", url: "https://github.com/dtw-code/FinanceManager#readme" },
      stack: ["Flutter", "Dart", "Kotlin", "SQLite", "Tool-calling agent"],
      caption: "Flutter · Android · on-device",
    },
    {
      id: "holocron",
      lang: "Python",
      tagline: "Codeforces says you failed test 3. This says why you keep failing it.",
      about: "Give it a Codeforces handle and it reads that programmer's entire public history, then returns an evidence-backed mistake profile: what they get wrong, how often, on which concepts and under what conditions. Built for HOLOCRON 2026, Problem Statement 2.",
      highlights: [
        "Automated mistake classification over a 12-tag taxonomy, with every claim traceable to submissions.",
        "Recurring-error clusters, contest behaviour, difficulty cliffs and time-pressure analysis.",
        "Improvement reports that pair each pattern with a statistic, the evidence and an objective.",
        "No login, no uploads, no API key, and designed so it cannot be used to cheat.",
      ],
      stack: ["Python", "TypeScript", "REST API", "Data analysis"],
      layout: "pair",
      name: "HOLOCRON",
      lines: ["Mistake forensics for Codeforces.", "Evidence-backed profiles of what you get wrong, and when."],
      repo: "https://github.com/dtw-code/holocron-forensics",
      primary: { label: "View code", url: "https://github.com/dtw-code/holocron-forensics" },
      secondary: { label: "README", url: "https://github.com/dtw-code/holocron-forensics#readme" },
    },
    {
      id: "guardian",
      lang: "Python",
      tagline: "An A/B experiment ran. Now what?",
      about: "Experiment Guardian reads the numbers, decides whether the variation won, rolls it out or back, then deletes the dead feature flag and removes the leftover branches from the code. It asks your permission before every step that changes anything.",
      highlights: [
        "The verdict is plain Python: Wilson bounds, sample-size floors and freshness gates. No model decides.",
        "A model writes the cleanup diff, and your repository's own tests judge it.",
        "Approval tokens are bound to the exact plan and evidence, so they expire if the numbers move.",
        "Run for real on a live Flagsmith project: three flags retired through PRs merged by a human.",
      ],
      stack: ["Python", "Flagsmith API", "GitHub API", "LLM"],
      layout: "pair",
      name: "Experiment Guardian",
      lines: ["Ends A/B experiments and deletes dead flags.", "Stats in plain Python. You approve every step."],
      repo: "https://github.com/dtw-code/Flagsmith",
      primary: { label: "View code", url: "https://github.com/dtw-code/Flagsmith" },
      secondary: { label: "README", url: "https://github.com/dtw-code/Flagsmith#readme" },
    },
    {
      id: "math",
      lang: "Dart",
      tagline: "Two players, one queue, a race to out-think each other.",
      about: "The cross-platform Flutter client for a real-time 1v1 game platform. Players are matched through a FIFO queue, enter a synchronised countdown, and race in Flash-Anzan mental arithmetic or speed 6×6 Sudoku, all validated by an authoritative Node.js server.",
      highlights: [
        "Flicker Fomo: 8 numbers flash 1.25s each, then a 5-second window to type the sum. Three rounds.",
        "Each player gets a different sequence, so screen-peeking doesn't help.",
        "Socket.IO keeps both clients in sync to within a second.",
        "Scores, timers and puzzle solutions are checked only on the server.",
      ],
      stack: ["Flutter", "Dart", "Provider", "Socket.IO", "Supabase Auth"],
      layout: "featured reverse",
      name: "Bundled IQ",
      lines: ["Real-time 1v1 mental-math and Sudoku duels.", "Flutter client, Socket.IO, server-authoritative scoring."],
      repo: "https://github.com/dtw-code/math_multiplayer_frontend",
      primary: { label: "Try Flash Sum", action: "game" },
      secondary: { label: "GitHub", url: "https://github.com/dtw-code/math_multiplayer_frontend" },
      caption: "Flutter · Socket.IO · Supabase",
    },
    {
      id: "gitract",
      home: false, // projects page (chests) only
      lang: "Python",
      name: "GI Tract Detection",
      tagline: "Finds the frames that matter in hours of capsule-endoscopy video.",
      lines: ["Two-stage YOLOv8 abnormality detection for capsule endoscopy.", "Classify every frame, then box the finding."],
      about: "A capsule camera records tens of thousands of frames, and almost all of them are healthy tissue. This pipeline screens each frame with a YOLOv8 classifier (normal or abnormal), then runs a YOLOv8 detector on the abnormal ones to name and box the finding, so a reviewer only looks at what needs attention. Built on the Kvasir-Capsule dataset. A research and learning project, not a medical device.",
      highlights: [
        "Stage 1: a yolov8-cls model sorts frames into normal and abnormal; anatomical landmarks like the pylorus stay \"normal\" so valves aren't flagged as disease.",
        "Stage 2: a YOLOv8 detector boxes 11 finding types, from ulcers and angiectasia to polyps and fresh blood.",
        "Trained on 47,238 labelled Kvasir-Capsule images, with class weighting for the 9:1 normal-to-abnormal imbalance.",
        "Video-level splits, so near-identical neighbouring frames never leak from training into testing.",
      ],
      stack: ["Python", "YOLOv8", "PyTorch", "Kvasir-Capsule", "Computer vision"],
      repo: "https://github.com/dtw-code/gi_tract",
      primary: { label: "View code", url: "https://github.com/dtw-code/gi_tract" },
      secondary: { label: "README", url: "https://github.com/dtw-code/gi_tract#readme" },
    },
  ],
};
