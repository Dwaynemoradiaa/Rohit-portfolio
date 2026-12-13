// The portfolio reads this file directly. Add a project or note by copying an entry.
const profile = {
  name: "Rohit Moradiya",
  email: "rohitmoradiya15@gmail.com",
  github: "https://github.com/Dwaynemoradiaa",
  resume: "assets/Rohit-Moradiya-Resume.pdf",
  bookingUrl: "",
  socials: [{name: "GitHub", url: "https://github.com/Dwaynemoradiaa"}],
  credentials: [],
  location: "Vadodara, India",
  intro: "I’m a final-year computer science student building real-time web apps, data tools and AI assistants with Python.",
  hometown: "Rajkot district, Gujarat",
  study: "Vadodara, Gujarat",
  education: "B.Tech in Computer Science & Engineering",
  university: "Parul University",
  graduation: "2027",
  story: "I grew up in Rajkot district and study computer science at Parul University in Vadodara. Python is the language I reach for first. My favourite part of a build is finding the one view that makes a complicated system understandable.",
  focus: "I’m looking for software engineering, backend, or applied machine learning internships where I can build and test features people actually use.",
  current: "In Cuepoint, I’ve been working on what happens when two people on different networks try to make a call. I’m also exploring how live captions can help a meeting assistant tell who was asked a question.",
  languages: "Gujarati, Hindi and English",
  interests: "I run early in the morning, follow Formula 1, and I’m learning chess. PitWindow is where my interest in racing meets my interest in data.",
  campus: "I co-authored a paper with my career counselling project team.",
  experience: [
    {
      title: "Full Stack Developer Intern",
      organization: "Deskly Technologies Private Limited",
      location: "Gurugram, Haryana",
      detail: "On-site · 3 months",
      highlights: [
        "I work on the front end and back end of Deskly, a digital wellbeing app for Windows.",
        "I help test the app and write documentation with guidance from an engineering mentor."
      ]
    },
    {
      title: "Microsoft 365 Student Ambassador",
      organization: "Parul University",
      location: "Vadodara, Gujarat",
      detail: "Campus leadership",
      highlights: [
        "I helped students use Microsoft 365 productivity tools during departmental technology activities."
      ]
    }
  ],
  skills: [
    {
      title: "Programming",
      items: ["Python", "Java", "JavaScript", "SQL", "Object-oriented programming", "Data structures and algorithms"]
    },
    {
      title: "Web development",
      items: ["FastAPI", "Node.js", "Express.js", "React.js", "REST APIs", "WebRTC", "JWT authentication", "WebSockets", "Server-sent events"]
    },
    {
      title: "Databases",
      items: ["PostgreSQL", "MySQL", "SQLite (relational)", "MongoDB", "Redis (NoSQL)", "Qdrant (vector database)"]
    },
    {
      title: "Tools and DevOps",
      items: ["Git", "GitHub Actions (CI)", "pytest", "Docker", "Docker Compose", "OpenTelemetry", "Jaeger", "Render"]
    },
    {
      title: "Machine learning",
      items: ["scikit-learn", "Logistic regression", "Ridge regression", "Time-series forecasting", "Anomaly detection", "Speaker diarization (Deepgram)"]
    },
    {
      title: "Generative AI",
      items: ["Large language models (LLMs)", "Retrieval-augmented generation (RAG)", "Vector search", "LangGraph", "Gemini", "Ollama"]
    }
  ],
  tracks: [
    {title: "Night Index", file: "assets/night-index.mp3"},
    {title: "Amber Room", file: "assets/amber-room.mp3"},
    {title: "Last Train", file: "assets/last-train.mp3"}
  ]
};
const projects = [
  {
    id: "cuepoint",
    title: "Cuepoint",
    category: "AI meeting studio",
    kind: "Project",
    featured: true,
    art: "cuepoint",
    image: "assets/cuepoint.webp",
    imageAlt: "Cuepoint’s video meeting lobby with options to start a room or join by link",
    description: "A video meeting room with live captions, shared notes and a private AI assistant called Kid.",
    overview: "I built Cuepoint around a familiar problem. When I’m taking notes in a call, I miss parts of the conversation. Cuepoint brings the video call, chat, caption history and meeting notes into one room.",
    demo: "https://cuepoint-meeting-studio.onrender.com",
    source: "https://github.com/Dwaynemoradiaa/cuepoint-meeting-studio",
    stack: ["WebRTC", "FastAPI", "React", "WebSockets", "Python", "Vosk", "Gemini", "Docker"],
    features: [
      "Start a room, invite someone by link and share a screen or chat during the call.",
      "Share captions from your microphone using the browser or the server’s English speech recognizer.",
      "Review speaking time, notes and action items after the call."
    ],
    challenge: "The person who asks a question and the person who needs help answering it are usually different people. Broadcasting the assistant’s response would send it to the whole room.",
    solution: "Kid uses the speaker’s shared captions to route a question. In a two-person call the recipient is the other participant. In a group, a name can identify the recipient, and someone can claim an open question. With a model connected, the server streams the answer privately.",
    structure: [
      ["Call", "WebRTC carries audio and video. A FastAPI service manages rooms and signalling."],
      ["Speech", "Each participant decides whether to share their own captions. An English recognizer runs on the server when a browser speech service is unavailable."],
      ["Assistant", "The server checks who can receive an answer and can pull relevant passages from shared documents."]
    ],
    learning: "Camera permission, a connected call and a working speech service are three separate things. I learned to test each one from both sides of a call.",
    next: "Measure the time between the end of a spoken question and the first line of a useful response.",
    note: "meeting-captions"
  },
  {
    id: "causachain",
    title: "CausaChain",
    category: "Distributed systems",
    kind: "Project",
    featured: true,
    art: "causa",
    image: "assets/causa.webp",
    imageAlt: "CausaChain incident dashboard showing trace latency and the checkout service map",
    description: "Find the first failing service in a checkout, one trace at a time.",
    overview: "A customer can receive an order confirmation even when the notification fails. CausaChain lets you follow that single request across 11 simulated services and see exactly where the two outcomes diverge.",
    demo: "https://causachain-incident-studio.onrender.com",
    source: "https://github.com/Dwaynemoradiaa/causachain",
    stack: ["Python", "FastAPI", "OpenTelemetry", "Jaeger", "Docker Compose", "JavaScript"],
    features: [
      "Compare two request traces and inspect their spans.",
      "Replay an SMS timeout, a payment error burst, or a backlog of inventory reservations.",
      "Open an incident, attach a note, and export an investigation report."
    ],
    challenge: "A slow or failing child span can coexist with a completed parent request. A single error counter loses that distinction.",
    solution: "The service map links to individual traces. The replay preserves timing, error status and parent-child relationships so a visitor can inspect the same sequence twice.",
    structure: [
      ["Services", "A gateway sends checkout work to simulated downstream services."],
      ["Evidence", "OpenTelemetry spans describe request timing and dependencies. A local collector supports live investigation."],
      ["Studio", "The public static dashboard packages three reproducible incident replays."]
    ],
    learning: "A trace is easier to explain when the visitor can compare one successful request with one failing request from the same scenario.",
    next: "Compare multiple saved incidents side by side.",
    note: "checkout-outcomes"
  },
  {
    id: "pitwindow",
    title: "PitWindow",
    category: "Race telemetry",
    kind: "Project",
    featured: true,
    art: "pit",
    image: "assets/pit.webp",
    imageAlt: "PitWindow race centre with the upcoming Grand Prix and race-weekend schedule",
    description: "Scrub a recorded Formula 1 lap and see where the driver lifts, brakes, and shifts.",
    overview: "PitWindow brings a race calendar, lap timing, onboard replay, and a three-lap pit-stop forecast into one race centre. Recorded Qatar laps give visitors a real session to explore between races.",
    demo: "https://pitwindow.onrender.com/",
    source: "https://github.com/Dwaynemoradiaa/pitwindow",
    stack: ["Python", "FastAPI", "React", "scikit-learn", "JavaScript"],
    features: [
      "Play or scrub speed, throttle, brake and gear channels for two recorded Qatar laps.",
      "Explore race weekends, session times and lap order with driver portraits.",
      "Compare pit-stop model precision and recall with a stint-age baseline."
    ],
    challenge: "A forecast shown on lap 20 must only use information a race engineer could have known by lap 20.",
    solution: "Training and replay share a feature function. Whole seasons are held back for threshold selection and final evaluation.",
    structure: [
      ["Timing providers", "Schedule, classifications and recorded telemetry are loaded from providers or dated snapshots."],
      ["Python API", "FastAPI serves timing and replay data alongside the strategy model."],
      ["Race centre", "React controls a shared playhead for the recorded channels."]
    ],
    learning: "The future season calendar and a recorded onboard lap need different freshness labels.",
    next: "Benchmark pit alerts at additional circuits before drawing broader conclusions.",
    note: "honest-replays"
  },
  {
    id: "gridpulse",
    title: "GridPulse Global",
    category: "Energy analytics",
    kind: "Project",
    featured: true,
    art: "grid",
    image: "assets/grid.webp",
    imageAlt: "GridPulse electricity demand dashboard with country selection and monthly demand",
    description: "Compare eight electricity markets on the same timeline and test a next-month forecast.",
    overview: "A large grid and a small grid can follow similar seasonal patterns while delivering very different amounts of electricity. GridPulse offers both absolute TWh and an indexed comparison across common months.",
    demo: "https://gridpulse-global.onrender.com/",
    source: "https://github.com/Dwaynemoradiaa/gridpulse-global",
    stack: ["Python", "FastAPI", "SQLite", "JavaScript", "REST APIs"],
    features: [
      "Compare monthly national demand across eight countries.",
      "Inspect timestamped intraday readings where a feed is available.",
      "Compare walk-forward prediction error with the same-month-last-year baseline."
    ],
    challenge: "Markets publish at different times. Treating missing months as zero would create a convincing but false drop.",
    solution: "The comparison aligns shared calendar months. Monthly energy and intraday power have separate units and displays.",
    structure: [
      ["Ingestion", "Published monthly records are keyed by country and month."],
      ["Analysis", "SQLite stores the records and the model evaluates each forecast using earlier months."],
      ["Dashboard", "Operator, analyst and developer workspaces share the same public data."]
    ],
    learning: "A fair comparison starts with aligned dates and units, before choosing a chart.",
    next: "Show how historical revisions change the forecast over time.",
    note: "same-month"
  },
  {
    id: "fieldkit",
    title: "FieldKit",
    category: "Document retrieval",
    kind: "Project",
    art: "field",
    description: "Search a document collection and inspect the passage behind each result.",
    overview: "FieldKit makes PDFs, Markdown, text files and CSV rows searchable. Its offline retrieval path returns excerpts that a reader can check against the source document.",
    source: "https://github.com/Dwaynemoradiaa/fieldkit",
    stack: ["Python", "FastAPI", "Qdrant", "SQLite", "scikit-learn"],
    features: [
      "Index documents by workspace.",
      "Retrieve passages alongside source citations.",
      "Evaluate retrieval independently of an optional model-generated answer."
    ],
    challenge: "A fluent answer is hard to trust when its evidence disappears.",
    solution: "Carry source references through retrieval and surface the supporting passages.",
    structure: [
      ["Import", "Split each input into searchable passages."],
      ["Retrieve", "Find and rank passages within the selected workspace."],
      ["Review", "Return citations and record timings for inspection."]
    ],
    learning: "Testing retrieval separately makes failures easier to diagnose.",
    next: "Compare ranking quality across different passage lengths."
  },
  {
    id: "career",
    title: "Career Counselling Platform",
    category: "Team project",
    kind: "Project",
    art: "career",
    description: "Connect a student's skills and interests with career recommendations.",
    overview: "A university team project combining an assessment flow, recommendations, and a research paper describing the application design. My contribution included the application work and co-authoring the paper.",
    source: "https://github.com/Dwaynemoradiaa/career-counselling-",
    stack: ["React", "Node.js", "Express", "MongoDB"],
    features: [
      "Collect skills and interest assessments.",
      "Present recommendations based on assessment responses.",
      "Manage the client-server assessment flow."
    ],
    challenge: "A questionnaire has to produce results the student can understand.",
    solution: "Keep assessment responses connected to the recommendation flow in the client and server.",
    structure: [
      ["Interface", "React collects the student's responses."],
      ["API", "Express handles assessment requests and authentication."],
      ["Storage", "MongoDB stores application records."]
    ],
    learning: "Documenting the data flow helped the team explain its decisions.",
    next: "Make the reasoning behind each recommendation easier to inspect."
  },
  {
    id: "latency-lens",
    title: "Latency Lens",
    category: "Statistics",
    kind: "Lab",
    art: "latency",
    description: "Paste a set of response times and compare the median with the slow tail.",
    overview: "An interactive percentile calculator. One long request can make the slow end of a distribution visible even when the middle barely moves.",
    stack: ["JavaScript", "Descriptive statistics"],
    features: ["Accept decimal values and zero.", "Compute the conventional median and nearest-rank P95.", "Inspect a sorted sample plot."],
    challenge: "A percentile is ambiguous unless the calculation is specified.",
    solution: "P95 uses the nearest-rank definition and the median averages the middle pair for even sample counts.",
    structure: [
      ["Input", "Parse comma-separated nonnegative milliseconds."],
      ["Calculation", "Sort the samples and select the median and P95."],
      ["Output", "Show both statistics and a scaled sample chart."]
    ],
    learning: "With fewer than twenty values, nearest-rank P95 is the largest observation.",
    next: "Add a side-by-side comparison of two samples."
  },
  {
    id: "queue-sketch",
    title: "Queue Sketch",
    category: "Performance modeling",
    kind: "Lab",
    art: "queue",
    description: "Change the number of workers and watch a fixed batch drain in waves.",
    overview: "A small scheduling experiment with 120 equal-duration jobs. It exposes the cost of a partially occupied final wave and makes the assumptions visible.",
    stack: ["JavaScript", "Batch scheduling"],
    features: ["Adjust the worker count from one to twelve.", "See the wave count and total completion time immediately."],
    challenge: "Simple division produces impossible fractional execution waves.",
    solution: "Round the number of waves up before multiplying by the two-second job duration.",
    structure: [
      ["Input", "Choose the number of identical workers."],
      ["Model", "Divide 120 jobs into full and partial waves."],
      ["Output", "Multiply the wave count by two seconds."]
    ],
    learning: "Adding another worker helps only when it removes work from the critical path.",
    next: "Compare this model with unequal job durations."
  }
];
const notes = [
  {
    id: "meeting-captions",
    project: "cuepoint",
    topic: "Real-time systems",
    title: "My mic was on. Why were the captions blank?",
    intro: "The first time I tested Cuepoint on two devices, both had camera and microphone permission. One side still couldn’t hear the other. That changed the way I test calls.",
    sections: [
      ["Start at the other end", "Seeing my own camera preview only tells me that my browser can capture video. Now I check whether each device actually receives the other person’s tracks, then repeat the test after muting and reconnecting."],
      ["Follow the audio twice", "A conversation can sound perfectly clear while its transcript stays empty. The call uses WebRTC, while the caption stream goes to a separate speech recognizer. In one test, the browser’s speech service reported a network error even though the call was still connected."],
      ["Keep a second route for speech", "I added an English recognizer to the server. With the speaker’s permission it can transcribe microphone audio without relying on the browser’s speech service. I can then test question routing separately from the connection to the answer model."]
    ]
  },
  {
    id:"checkout-outcomes",
    project:"causachain",
    topic:"Observability",
    title:"The order succeeded. The SMS didn’t.",
    intro:"A failed notification and a failed checkout look similar on a red dashboard. Follow one request and the difference becomes clear.",
    sections:[
      ["Start with the customer’s outcome", "In the SMS timeout replay, the checkout can finish while its notification takes too long. A failed child span tells us where to look. It cannot, on its own, tell us what happened to the order."],
      ["Follow the dependency", "Open the service map, select the notification path, and compare a slow trace with a healthy one. Read the parent span alongside the child. The duration tells you how long the operation ran. Its status tells you how it ended."],
      ["Try the counterexample", "Switch to the payment-error replay. A failed payment sits on the checkout path, so the same investigation leads to a different customer outcome. This is why the studio keeps both examples available."]
    ]
  },
  {
    id:"honest-replays",
    project:"pitwindow",
    topic:"Telemetry",
    title:"What a replay knows on lap 20",
    intro:"A pit-stop prediction gets much easier if it accidentally knows what happened on lap 21. A believable replay needs a strict boundary.",
    sections:[
      ["Freeze the evidence", "At the selected lap, the forecast can use race progress, stint age, previous stops and the circuit. A later pit entry belongs to the target used for evaluation. Keeping it out of the feature set makes the replay meaningful."],
      ["Keep the clock with the signal", "Playback aligns speed, throttle, gear and braking to timestamps. Scrub a Qatar lap near a braking zone and examine how the channels change together. The classification and telemetry have different data sources, so the interface labels them separately."],
      ["Read the evaluation in context", "The held-out test covered Bahrain and Hungary in 2024. The model reached 40.3% precision for its three-lap warning window. Those results describe the two circuits in the test. The next question is what happens elsewhere."]
    ]
  },
  {
    id:"same-month",
    project:"gridpulse",
    topic:"Data analysis",
    title:"Compare the same month first",
    intro:"Two countries can have the same number of published records and still cover different months. That matters before drawing the first line.",
    sections:[
      ["Align the calendar", "For a country comparison, join the two series by calendar month. Sorting each series and lining up the rows by position can silently compare different seasons."],
      ["Say what the unit measures", "Monthly TWh measures accumulated energy. An intraday MW reading measures power at a particular observation. GridPulse gives both their own screen and keeps the timestamp beside each intraday reading."],
      ["Give the forecast a rival", "Compare each forecast with the value from the same month one year earlier. Walk the evaluation forward one month at a time, using only earlier observations. A baseline makes the model’s error interpretable."]
    ]
  }
];
const activitySnapshot = {
  start:"2025-11-30",
  end:"2026-12-03",
  counts:{"2025-12-13":2, "2025-12-16":3, "2026-11-19":1, "2026-11-29":1, "2026-11-30":3, "2026-12-01":2, "2026-12-02":1, "2026-12-03":1}
};
