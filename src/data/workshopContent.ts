export type EpisodeId = "intro" | "v0" | "v1" | "v2" | "v3";
export type VersionEpisodeId = "v0" | "v1" | "v2" | "v3";

export interface TopicItem {
  id: string;
  title: string;
  tagline: string;
  description: string;
  pros: string[];
  cons: string[];
  lessonDiagram: TopicLessonDiagram;
  lessonThemes?: TopicLessonTheme[];
}

export interface TopicLessonDiagram {
  title: string;
  caption: string;
  paths: {
    label: string;
    steps: {
      label: string;
      detail: string;
      kind: "client" | "service" | "data" | "platform" | "process";
    }[];
  }[];
}

export interface TopicLessonTheme {
  title: string;
  description: string;
  usage?: string;
  flow?: string[];
  pros?: string[];
  cons?: string[];
  takeaway: string;
}

export interface MappingRow {
  area: string;
  explanation: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export type NodeKind =
  | "client"
  | "lb"
  | "app"
  | "replica"
  | "cache"
  | "db"
  | "queue"
  | "analytics"
  | "external";

export interface DiagramNode {
  id: string;
  label: string;
  sublabel?: string;
  kind: NodeKind;
  /** Normalized 3D stage position in [-5, 5] x [-2.5, 2.5] x [-2, 2] */
  position: [number, number, number];
}

export interface DiagramStep {
  id: string;
  from: string;
  to: string;
  label: string;
  detail: string;
  color: "red" | "green" | "amber" | "blue" | "purple";
  variant?: "hit" | "miss" | "sync" | "async" | "all";
}

export interface DiagramDefinition {
  id: string;
  title: string;
  subtitle: string;
  toggleModes?: {
    id: string;
    label: string;
    description: string;
    activeVariant: "hit" | "miss" | "sync" | "async";
  }[];
  nodes: DiagramNode[];
  steps: DiagramStep[];
}

export interface VersionEpisode {
  id: VersionEpisodeId;
  code: string;
  episodeNumber: number;
  title: string;
  subtitle: string;
  durationBadge: string;
  storyHook: {
    heading: string;
    paragraphs: string[];
    askRoom: string;
  };
  topics: TopicItem[];
  mappingTitle: string;
  mappings: MappingRow[];
  assignment: {
    title: string;
    prompt: string;
    checklist: string[];
  };
  diagrams: DiagramDefinition[];
  quiz: QuizQuestion[];
  practicalLab?: {
    title: string;
    description: string;
    prerequisites: string[];
    commands: {
      label: string;
      command: string;
      description: string;
      kind: "setup" | "status" | "test" | "stop";
    }[];
    typicalFlow?: string[];
    dashboardUrl: string;
    dashboardSignals: string[];
    reflectionQuestions: string[];
    localOnlyNote: string;
  };
  takeaway: string;
}

export const OPENING_CHAPTER = {
  id: "intro" as const,
  code: "INTRO",
  episodeNumber: 0,
  title: "Opening Story: Behind the Tap",
  subtitle: "From sitting in your seat a year ago to thinking like a system designer.",
  storyBlocks: [
    {
      label: "The Personal Hook",
      heading: "Only a year ago, I was sitting where you are.",
      body: "I remember learning concepts in class—servers, APIs, databases—and wondering how they actually connect in real projects. Today we are going to bridge that gap together using one everyday product.",
    },
    {
      label: "Pause & Think",
      heading: "What happened after your tap this morning?",
      body: "Think of an app you opened today—maybe you submitted a form, checked a feed, or tapped a link. Between your finger leaving the screen and the answer appearing, a whole chain of decisions happened behind the scenes.",
      promptQuestion:
        "Where did your request go? Which part made the rules? Where did the data live—and what could break if thousands of people tapped at the exact same second?",
    },
    {
      label: "The Workshop Mindset",
      heading: "Beyond screens and buttons",
      body: "System design is not memorizing buzzwords or guessing one 'perfect' diagram. Every component exists for a reason. Today we will start simple, hit real limits, and only add complexity when a clear problem demands it.",
    },
  ],
  pillars: [
    {
      title: "1. Hear the Story",
      text: "Understand why each idea exists in plain, everyday language.",
    },
    {
      title: "2. Weigh Pros & Cons",
      text: "Every design choice solves one problem and creates a new trade-off.",
    },
    {
      title: "3. Draw It Yourself",
      text: "Sketch the URL shortener flow on paper before seeing the answer.",
    },
    {
      title: "4. Trace & Check",
      text: "Inspect the 3D request path step by step and lock it in with a quick quiz.",
    },
  ],
};

export const VERSION_EPISODES: VersionEpisode[] = [
  {
    id: "v0",
    code: "V0",
    episodeNumber: 1,
    title: "Basic Application Flow",
    subtitle: "Client, Backend/API, and Database — getting the URL shortener working first.",
    durationBadge: "Episode 1 · Foundation",
    storyHook: {
      heading: "Start with the simplest thing that works",
      paragraphs: [
        "Imagine someone hands you a huge, messy web link and says: 'Give me a short link I can share easily, and make sure anyone who clicks it lands on the real page.'",
        "Before worrying about millions of users, we need to understand the basic journey of a single request: how a browser finds a service, asks it to save or look up a link, and gets a clear answer back.",
      ],
      askRoom:
        "If you only looked at a website's screen and buttons, what critical parts of the system would still be invisible to you?",
    },
    topics: [
      {
        id: "v0-components",
        title: "System Components & Boundaries",
        tagline: "Client, Frontend, Backend/API, Server, and Database.",
        description:
          "Every basic web app divides work across clear roles: the Client (browser/app) collects user actions, the Backend runs rules and exposes an API interface, the Server hosts that backend, and the Database stores information safely for later.",
        pros: [
          "Clear separation of duties makes the system easy to explain and debug.",
          "Private credentials and validation stay on the backend, never exposed in the browser.",
        ],
        cons: [
          "Adding boundaries introduces network hops between client, backend, and database.",
          "If any single layer fails without error handling, the user's request fails.",
        ],
        lessonDiagram: {
          title: "From user input to a saved short link",
          caption:
            "Each component owns a distinct responsibility; the browser never writes directly to the database.",
          paths: [
            {
              label: "Create-link request",
              steps: [
                { label: "Browser / Client", detail: "Collects the long URL and starts the request.", kind: "client" },
                { label: "Backend / API", detail: "Validates input, applies rules, and generates a code.", kind: "service" },
                { label: "URL Mapping DB", detail: "Durably stores short_code → original_url.", kind: "data" },
                { label: "HTTP response", detail: "Returns the created short link for display.", kind: "client" },
              ],
            },
          ],
        },
        lessonThemes: [
          {
            title: "Who Is the Client?",
            description:
              "The Client is the application the user directly interacts with, usually a browser or mobile app. It collects user input and sends requests to the system.",
            usage:
              "In a URL shortener, the Client receives the long URL, sends a create-link request, waits for the short code, and displays the result.",
            flow: ["User", "Browser / Mobile App", "Backend / API"],
            pros: [
              "Provides a familiar interface for users.",
              "Can perform immediate, basic form validation.",
              "Keeps database credentials away from the browser.",
            ],
            cons: [
              "Browser-side validation can be bypassed.",
              "The Client cannot be trusted to enforce security rules.",
              "A poor connection can interrupt or repeat requests.",
            ],
            takeaway:
              "The Client starts requests and presents results, but it does not own the critical database or security rules.",
          },
          {
            title: "What Does the Backend/API Do?",
            description:
              "The Backend is the application that runs your rules. The API is the interface through which the Client communicates with that application.",
            usage:
              "The Backend validates the URL, generates a short code, and decides whether a database lookup or write should happen.",
            flow: ["Client request", "Backend validation", "API response"],
            pros: [
              "Keeps private credentials and critical rules under server control.",
              "Creates one consistent contract for browsers and mobile apps.",
            ],
            cons: [
              "The Backend becomes unavailable if the application process fails.",
              "All validation and processing depend on its capacity.",
            ],
            takeaway:
              "The API is the communication contract; the Backend is the application logic behind it.",
          },
          {
            title: "Why Do We Need a Server?",
            description:
              "A Server is the machine or managed process that keeps the Backend application running and accepts network requests.",
            usage:
              "It listens for HTTPS requests, executes the application code, communicates with the database, and returns a response.",
            flow: ["DNS / Network", "Server", "Backend process", "Response"],
            pros: [
              "Runs application code continuously.",
              "Handles many Client requests through one network endpoint.",
            ],
            cons: [
              "Requires deployment, availability, and capacity planning.",
              "A single Server can become a bottleneck.",
            ],
            takeaway:
              "The Server hosts the Backend; it is the runtime place where the API implementation executes.",
          },
          {
            title: "What Does the Database Store?",
            description:
              "The Database provides durable storage so short-code mappings survive browser closes and Server restarts.",
            usage:
              "V0 stores each short code, its original URL, and its creation time.",
            flow: ["Backend write", "Database", "Confirmed record", "Backend response"],
            pros: [
              "Provides persistent data across restarts.",
              "Offers unique constraints and indexed lookups.",
            ],
            cons: [
              "Indexes consume space and may slow writes.",
              "A single database can become a bottleneck as traffic grows.",
            ],
            takeaway:
              "The Database is the durable source of truth; memory inside a Server is not.",
          },
          {
            title: "URL Shortener Example",
            description:
              "Trace a complete create-link flow by naming the responsibility of every component.",
            usage:
              "The user enters a long URL, the Backend validates it and generates abc123, and the Database stores the mapping.",
            flow: [
              "User",
              "Client: enter URL",
              "Backend / API",
              "Database mapping",
              "Short link returned",
            ],
            pros: [
              "Every layer has a clear responsibility.",
              "The flow is easy to test, trace, and explain.",
            ],
            cons: [
              "Each network boundary adds latency.",
              "Failure at any layer can interrupt the request.",
            ],
            takeaway:
              "Client collects, Backend decides, Server runs, and Database remembers.",
          },
        ],
      },
      {
        id: "v0-requirements",
        title: "Data-Intensive Apps & Requirements",
        tagline: "Functional (what it does) vs Non-Functional (how well it does it).",
        description:
          "A data-intensive app spends most of its effort storing, finding, and returning data reliably. Functional requirements define the actions users take; non-functional requirements define qualities like speed, availability, and safety.",
        pros: [
          "Agreeing on scope early stops feature creep (no logins or extras in V0).",
          "Measurable quality goals guide which components actually belong in the design.",
        ],
        cons: [
          "Vague goals like 'make it fast' cannot be tested or verified.",
          "Ignoring non-functional needs early leads to painful rewrites when traffic grows.",
        ],
        lessonDiagram: {
          title: "Turn a product problem into design constraints",
          caption:
            "Requirements guide architecture choices; they are not components to add without a reason.",
          paths: [
            {
              label: "Design reasoning",
              steps: [
                { label: "User problem", detail: "People need to create and open short links.", kind: "process" },
                { label: "Functional needs", detail: "Define actions: create a mapping and redirect by code.", kind: "process" },
                { label: "Quality targets", detail: "Set measurable goals for latency, availability, and safety.", kind: "process" },
                { label: "Architecture", detail: "Choose only the components needed to meet those goals.", kind: "service" },
              ],
            },
          ],
        },
      },
      {
        id: "v0-web-flow",
        title: "How Web Requests Travel (DNS, HTTP/HTTPS, REST)",
        tagline: "From typing a domain name to receiving a status code.",
        description:
          "DNS translates a readable domain name into a network address. The browser sends an encrypted HTTPS request (with method, path, and optional body) to a REST API, and receives a status code (2xx success, 3xx redirect, 4xx client error, 5xx server error).",
        pros: [
          "Standard HTTP methods and status codes create a predictable contract.",
          "HTTPS encrypts data in transit and verifies the server's identity.",
        ],
        cons: [
          "DNS lookup or TLS handshake errors stop requests before your code even runs.",
          "In classic request-response, the client waits until the server replies.",
        ],
        lessonDiagram: {
          title: "A browser request reaches the URL shortener",
          caption:
            "The browser initiates an HTTP request; the server answers with a response and status code.",
          paths: [
            {
              label: "Request and response",
              steps: [
                { label: "Browser", detail: "Requests https://short.example/abc123.", kind: "client" },
                { label: "DNS", detail: "Resolves the host name to a network address.", kind: "platform" },
                { label: "HTTPS", detail: "Carries the encrypted request to the server.", kind: "platform" },
                { label: "REST API", detail: "Routes GET /abc123 to the application.", kind: "service" },
                { label: "HTTP response", detail: "Returns a status such as 302, 404, or 5xx.", kind: "client" },
              ],
            },
          ],
        },
      },
      {
        id: "v0-database",
        title: "Database Fundamentals & Persistence",
        tagline: "Tables, primary keys, unique constraints, and indexes.",
        description:
          "Databases store structured records durably so data survives browser closes and server restarts. Unique constraints prevent duplicate short codes, while indexes speed up lookups on popular columns.",
        pros: [
          "Acts as the durable source of truth across restarts and users.",
          "Indexes make looking up a short code dramatically faster than scanning every row.",
        ],
        cons: [
          "Every extra index uses disk space and slightly slows down new writes.",
          "A single database can become a bottleneck when reads and writes surge.",
        ],
        lessonDiagram: {
          title: "Persist a mapping and find it efficiently",
          caption:
            "A unique key prevents collisions; an index helps locate the row without scanning the full table.",
          paths: [
            {
              label: "Write and lookup",
              steps: [
                { label: "Backend creates code", detail: "Generates a candidate such as abc123.", kind: "service" },
                { label: "URL mapping row", detail: "Stores code, destination URL, and creation time.", kind: "data" },
                { label: "Unique constraint", detail: "Rejects a duplicate short code.", kind: "data" },
                { label: "Index lookup", detail: "Finds the matching row quickly for a redirect.", kind: "data" },
              ],
            },
          ],
        },
      },
      {
        id: "v0-monolith",
        title: "Monolithic Application Architecture",
        tagline: "One deployable backend holding all core features together.",
        description:
          "In a monolith, link creation, redirect lookup, and validation all live inside one single backend application.",
        pros: [
          "Fastest way to build, test, run, and trace end-to-end when starting out.",
          "Zero network complexity between internal features—everything runs in one process.",
        ],
        cons: [
          "All features share the same CPU and memory—one heavy endpoint slows down the rest.",
          "You cannot scale just one part independently without copying the entire app.",
        ],
        lessonDiagram: {
          title: "One deployable application handles multiple features",
          caption:
            "The monolith keeps internal feature calls in one process while using the database for durable data.",
          paths: [
            {
              label: "Shared application process",
              steps: [
                { label: "Client request", detail: "Requests link creation or redirect lookup.", kind: "client" },
                { label: "Monolith", detail: "Contains validation, create-link, and redirect logic together.", kind: "service" },
                { label: "URL Mapping DB", detail: "Stores mappings shared by the application features.", kind: "data" },
                { label: "Client response", detail: "Returns a short link or redirect response.", kind: "client" },
              ],
            },
          ],
        },
      },
      {
        id: "v0-hld",
        title: "High-Level Design (Boxes & Arrows)",
        tagline: "Tracing requests and responses before writing code.",
        description:
          "A High-Level Design (HLD) maps components as boxes and data movement as labelled arrows so anyone can trace what starts a flow, where data lives, and what returns to the user.",
        pros: [
          "Exposes missing steps and unclear ownership before coding begins.",
          "Keeps team discussions focused on architecture rather than syntax.",
        ],
        cons: [
          "Overly vague arrows ('data flows here') hide real failure points.",
          "HLD alone doesn't show low-level schema types or function internals (that's LLD).",
        ],
        lessonDiagram: {
          title: "Build a high-level design before coding",
          caption:
            "A useful HLD makes boundaries and request direction clear without dropping into implementation details.",
          paths: [
            {
              label: "Design workflow",
              steps: [
                { label: "Requirements", detail: "Agree on scope and measurable quality goals.", kind: "process" },
                { label: "Component boxes", detail: "Name the client, backend, and persistent store.", kind: "process" },
                { label: "Labeled arrows", detail: "Show requests, data writes, and responses.", kind: "process" },
                { label: "Review trade-offs", detail: "Check bottlenecks, failures, and missing flows.", kind: "process" },
              ],
            },
          ],
        },
      },
    ],
    mappingTitle: "Applying V0 to the URL Shortener",
    mappings: [
      {
        area: "Scope",
        explanation:
          "Only two features: (1) Submit a valid long URL → get a short link, and (2) Open a short link → redirect to the original URL.",
      },
      {
        area: "Stored Data",
        explanation:
          "One mapping record: unique short_code, original_url, and created_at timestamp in the URL Mapping Database.",
      },
      {
        area: "API Contract",
        explanation:
          "POST /api/short-links saves a new mapping; GET /{shortCode} looks up the code and returns an HTTP 302 redirect (or 404 if missing).",
      },
    ],
    assignment: {
      title: "Student Drawing Challenge — V0",
      prompt:
        "Draw two separate box-and-arrow diagrams: (1) Creating a short link, and (2) Opening a short link. Use Client Side, Server, and Database boundaries with separate labelled request and response arrows.",
      checklist: [
        "Label User / Browser, Backend / API, and URL Mapping Database",
        "Show the confirmation back from the database before returning the short link",
        "Show who follows the redirect to the Original Website",
      ],
    },
    diagrams: [
      {
        id: "v0-create",
        title: "Feature 1 — Create a Short Link",
        subtitle: "Synchronous write path through one backend monolith to the database.",
        nodes: [
          { id: "client", label: "User / Browser", sublabel: "Client Side", kind: "client", position: [-4.2, 0.2, 0] },
          { id: "api", label: "Backend / API", sublabel: "Monolith Server", kind: "app", position: [0, 0.2, 0] },
          { id: "db", label: "URL Mapping DB", sublabel: "Durable Store", kind: "db", position: [4.2, 0.2, 0] },
        ],
        steps: [
          {
            id: "s1",
            from: "client",
            to: "api",
            label: "1. Submit long URL (POST)",
            detail: "Browser sends the long URL to the Backend / API.",
            color: "red",
          },
          {
            id: "s2",
            from: "api",
            to: "db",
            label: "2. Save short_code → URL",
            detail: "Backend validates the URL, generates a unique short code, and writes to the DB.",
            color: "blue",
          },
          {
            id: "s3",
            from: "db",
            to: "api",
            label: "3. Confirm mapping saved",
            detail: "Database confirms the record is safely stored.",
            color: "green",
          },
          {
            id: "s4",
            from: "api",
            to: "client",
            label: "4. Return short link (201)",
            detail: "Only after the DB confirms does the backend return the short link.",
            color: "green",
          },
        ],
      },
      {
        id: "v0-open",
        title: "Feature 2 — Open a Short Link",
        subtitle: "Lookup the short code and return a redirect so the browser visits the destination.",
        nodes: [
          { id: "client", label: "User / Browser", sublabel: "Client Side", kind: "client", position: [-4.4, 0.2, 0] },
          { id: "api", label: "Backend / API", sublabel: "Monolith Server", kind: "app", position: [-1.1, 0.2, 0] },
          { id: "db", label: "URL Mapping DB", sublabel: "Durable Store", kind: "db", position: [2.4, 1.3, 0] },
          { id: "target", label: "Original Website", sublabel: "External Destination", kind: "external", position: [2.4, -1.2, 0] },
        ],
        steps: [
          {
            id: "s1",
            from: "client",
            to: "api",
            label: "1. Open short link (GET)",
            detail: "Browser requests GET /abc123 from our Backend / API.",
            color: "red",
          },
          {
            id: "s2",
            from: "api",
            to: "db",
            label: "2. Look up short code",
            detail: "Backend queries the URL Mapping DB for 'abc123'.",
            color: "blue",
          },
          {
            id: "s3",
            from: "db",
            to: "api",
            label: "3. Return original URL",
            detail: "Database returns the matching destination URL (or empty if missing).",
            color: "green",
          },
          {
            id: "s4",
            from: "api",
            to: "client",
            label: "4. Redirect response (302)",
            detail: "Backend sends an HTTP redirect with the Location header.",
            color: "amber",
          },
          {
            id: "s5",
            from: "client",
            to: "target",
            label: "5. Follow redirect",
            detail: "The browser—not our backend—opens the Original Website.",
            color: "green",
          },
        ],
      },
    ],
    quiz: [
      {
        id: "v0-q1-v2",
        question:
          "Maya enters a long URL and submits it. Which part should validate the URL and decide what short code to create?",
        options: [
          "The browser, because it collected the input.",
          "The backend, because it owns application rules and validation.",
          "The database, because it stores the final mapping.",
        ],
        correctIndex: 1,
        explanation:
          "The browser gathers input, but the backend must validate it and apply trusted business rules before saving anything.",
      },
      {
        id: "v0-q2-v2",
        question:
          "After the short link is created, where should abc123 → https://example.com/article live so it survives an app restart?",
        options: [
          "In the server's temporary memory only.",
          "In the browser's page state.",
          "In the persistent URL-mapping database.",
        ],
        correctIndex: 2,
        explanation:
          "The database is the durable source of truth; process memory and page state can disappear.",
      },
      {
        id: "v0-q3-v2",
        question:
          "A user opens /abc123. The backend finds the original URL and responds with a redirect. Who makes the next request to that original site?",
        options: [
          "The browser, by following the redirect response.",
          "The database, by loading the destination page.",
          "The backend, by copying the destination site's page.",
        ],
        correctIndex: 0,
        explanation:
          "The backend returns a redirect response; the browser follows it and requests the destination.",
      },
      {
        id: "v0-q4-v2",
        question:
          "Leo's browser sends POST /api/short-links with a URL. In V0, what does the API represent?",
        options: [
          "A communication contract the client calls on the backend.",
          "A separate database that stores every request.",
          "A physical machine that replaces the backend.",
        ],
        correctIndex: 0,
        explanation:
          "The API defines how the client requests work; the backend implements the application logic behind it.",
      },
      {
        id: "v0-q5-v2",
        question:
          "During the local load exercise, the dashboard shows responses getting slower as traffic rises. Which observation best describes the user impact?",
        options: [
          "The response-time trend and whether requests are failing.",
          "The color of the architecture diagram.",
          "The number of URL fields in the signup form.",
        ],
        correctIndex: 0,
        explanation:
          "Response time and failed-request trends show whether the system is serving requests well under load.",
      },
    ],
    practicalLab: {
      title: "Monitoring Exercise — Put V0 Under Load",
      description:
        "Start the local V0 stack, generate traffic against it, and use Grafana to observe how the system behaves. Run either the 500 RPS demo or the 1k load test, not both at once.",
      prerequisites: [
        "Docker Desktop is installed and running.",
        "Open a terminal in the local V0 exercise folder that contains workshop.bat.",
        "The V0 app, load-test, and Grafana monitoring files are available in that exercise folder.",
      ],
      commands: [
        {
          label: "1. Start V0 and monitoring",
          command: "workshop.bat v0 up",
          description:
            "Starts the V0 services and the local monitoring stack. Wait for the command to report readiness before continuing.",
          kind: "setup",
        },
        {
          label: "2a. Run the 500 RPS live demo",
          command: "workshop.bat v0 live-demo",
          description:
            "Runs the shorter live-demo load profile against the local V0 system.",
          kind: "test",
        },
        {
          label: "2b. Or run the 1k load test",
          command: "workshop.bat v0 load-1k",
          description:
            "Runs the higher-load profile. Choose this instead of live-demo, and watch the local dashboard while it runs.",
          kind: "test",
        },
        {
          label: "3. Stop V0 and Grafana monitoring",
          command: "workshop.bat v0 stop",
          description:
            "Stops the V0 services and monitoring containers when the exercise is complete.",
          kind: "stop",
        },
      ],
      dashboardUrl: "http://localhost:3001",
      dashboardSignals: [
        "Request rate / throughput during the test",
        "Response-time changes as traffic increases",
        "Errors or failed requests",
        "Whether the system recovers after the load test ends",
      ],
      reflectionQuestions: [
        "What changed in response time between idle and loaded traffic?",
        "At what point did errors or slow responses appear, if any?",
        "Which V0 component would you investigate first if the database or app became the bottleneck?",
      ],
      localOnlyNote:
        "Run these profiles only against the local V0 exercise stack. This workshop repository currently does not include workshop.bat or the Docker/Grafana exercise bundle; get those files from the workshop materials before running these commands.",
    },
    takeaway:
      "V0 proves the flow works for one user—but one single backend process is a ceiling waiting to be hit when traffic climbs.",
  },
  {
    id: "v1",
    code: "V1",
    episodeNumber: 2,
    title: "Docker & Load Balancing",
    subtitle: "Packaging the app consistently and spreading traffic across multiple replicas.",
    durationBadge: "Episode 2 · Scaling Out",
    storyHook: {
      heading: "One copy of the app just isn't enough anymore",
      paragraphs: [
        "Our V0 URL shortener works cleanly for a few people. Now imagine a link goes viral—hundreds of people click it at once, and a single backend process starts drowning in requests.",
        "Before rewriting the app into microservices, can we keep the exact same V0 features, package them reliably with Docker, and run multiple identical copies behind a traffic cop?",
      ],
      askRoom:
        "If we add 5 copies of our backend, but every copy still talks to one overloaded database, what might become our next bottleneck?",
    },
    topics: [
      {
        id: "v1-docker",
        title: "Docker Images, Containers & Compose",
        tagline: "Packaging the app once so it runs identically everywhere.",
        description:
          "A Docker image is a packaged blueprint containing the app and its dependencies. A container is a running instance of that image. Docker Compose wires related containers (app + database + proxy) together in one reproducible setup.",
        pros: [
          "Eliminates 'it works on my laptop' dependency mismatches.",
          "Lets you spin up or scale identical app instances with a single command.",
        ],
        cons: [
          "Adds container build/packaging steps to your workflow.",
          "Docker Compose manages one host cleanly, but isn't a multi-cloud cluster orchestrator by itself.",
        ],
        lessonDiagram: {
          title: "From application source to a repeatable local stack",
          caption:
            "An image is the packaged blueprint; a container is a running instance created from it.",
          paths: [
            {
              label: "Build and run",
              steps: [
                { label: "Application + dependencies", detail: "Source code and required runtime packages.", kind: "process" },
                { label: "Docker image", detail: "Reusable, versioned package for the application.", kind: "platform" },
                { label: "Container", detail: "A running app instance created from the image.", kind: "platform" },
                { label: "Compose", detail: "Wires app, database, and proxy services together.", kind: "platform" },
              ],
            },
          ],
        },
      },
      {
        id: "v1-replicas",
        title: "Monolith Replicas vs Microservices",
        tagline: "Running copies of one monolith is not the same as microservices.",
        description:
          "A replica is another running copy of the exact same application. Multiple replicas of our V0 monolith still share one codebase and one shared URL Mapping Database—they are not separate microservices.",
        pros: [
          "Multiplies request-handling capacity without splitting code or adding internal service RPCs.",
          "Any replica can serve any link because they all read/write the same shared database.",
        ],
        cons: [
          "Every replica still pulls in the entire app's memory and dependencies.",
          "All replicas still depend on the same shared database capacity.",
        ],
        lessonDiagram: {
          title: "Identical monolith replicas share one source of truth",
          caption:
            "The load balancer can choose either copy; both run the same application and use the same database.",
          paths: [
            {
              label: "Request handled by Replica 1",
              steps: [
                { label: "Client", detail: "Uses one stable application address.", kind: "client" },
                { label: "Load balancer", detail: "Routes the request to a healthy copy.", kind: "platform" },
                { label: "Replica 1", detail: "Runs the complete monolith codebase.", kind: "service" },
                { label: "Shared database", detail: "Stores data visible to every replica.", kind: "data" },
              ],
            },
            {
              label: "A later request handled by Replica 2",
              steps: [
                { label: "Client", detail: "Makes another request without choosing a replica.", kind: "client" },
                { label: "Load balancer", detail: "May select a different healthy copy.", kind: "platform" },
                { label: "Replica 2", detail: "Runs the same monolith application.", kind: "service" },
                { label: "Shared database", detail: "Returns mappings created by any replica.", kind: "data" },
              ],
            },
          ],
        },
      },
      {
        id: "v1-scaling",
        title: "Vertical vs Horizontal Scaling",
        tagline: "Bigger single machine vs more machines sharing the work.",
        description:
          "Vertical scaling gives one instance more CPU or RAM. Horizontal scaling runs multiple instances side by side and distributes incoming traffic across them.",
        pros: [
          "Horizontal scaling removes single-process limits and improves fault tolerance.",
          "You can add or remove replicas flexibly as demand rises and falls.",
        ],
        cons: [
          "Requires a load balancer in front and stateless app instances (no local-only state).",
          "Scaling the app layer can expose downstream bottlenecks like the database.",
        ],
        lessonDiagram: {
          title: "Two ways to add capacity",
          caption:
            "Vertical scaling upgrades one machine; horizontal scaling adds instances and distributes requests.",
          paths: [
            {
              label: "Vertical scaling",
              steps: [
                { label: "One app instance", detail: "A single server handles all requests.", kind: "service" },
                { label: "Add CPU / RAM", detail: "Make the existing machine larger.", kind: "platform" },
                { label: "Hardware ceiling", detail: "Capacity is still limited by one machine.", kind: "process" },
              ],
            },
            {
              label: "Horizontal scaling",
              steps: [
                { label: "Client traffic", detail: "Requests enter through one stable address.", kind: "client" },
                { label: "Load balancer", detail: "Spreads work across the app pool.", kind: "platform" },
                { label: "More app replicas", detail: "Add or remove copies as demand changes.", kind: "service" },
                { label: "Shared database", detail: "Replicas use shared durable state.", kind: "data" },
              ],
            },
          ],
        },
      },
      {
        id: "v1-lb",
        title: "Load Balancers & Routing Algorithms",
        tagline: "Round Robin, Least Connections, and hiding replica addresses.",
        description:
          "A load balancer sits in front of replicas, gives the client one stable entry point, and picks which healthy replica handles each request—using strategies like Round Robin (taking turns) or Least Connections (busiest avoided).",
        pros: [
          "Clients never need to know how many replicas exist or their IP addresses.",
          "Distributes CPU and connection load evenly across the pool.",
        ],
        cons: [
          "The load balancer itself sits in the critical path and must be tuned for high concurrency.",
          "Misconfigured timeouts or aggressive passive checks can accidentally mark slow-but-alive replicas dead.",
        ],
        lessonDiagram: {
          title: "Route requests to healthy application replicas",
          caption:
            "The client sees one entry point; routing policy chooses a healthy backend instance.",
          paths: [
            {
              label: "Request routing",
              steps: [
                { label: "Client", detail: "Connects to the service's stable address.", kind: "client" },
                { label: "Load balancer", detail: "Applies Round Robin or Least Connections.", kind: "platform" },
                { label: "Health filter", detail: "Excludes replicas that are not ready.", kind: "process" },
                { label: "Selected replica", detail: "Processes the request and returns a response.", kind: "service" },
              ],
            },
          ],
        },
      },
      {
        id: "v1-health",
        title: "Health Checks",
        tagline: "Detecting dead replicas before sending users to them.",
        description:
          "A health check periodically asks each replica if it is alive and ready to accept traffic so the load balancer can stop routing requests to crashed instances.",
        pros: [
          "Prevents users from hitting a crashed or booting replica.",
          "Enables zero-downtime rolling restarts when replicas are replaced.",
        ],
        cons: [
          "A passing /health endpoint only proves the app process responds—not that every dependency (like the DB) is fast.",
          "Overly sensitive health checks under heavy DB load can trigger false-positive outages.",
        ],
        lessonDiagram: {
          title: "Health probes update the load balancer's routing pool",
          caption:
            "Readiness checks help avoid sending new user requests to crashed or booting instances.",
          paths: [
            {
              label: "Probe and route",
              steps: [
                { label: "Health monitor", detail: "Periodically checks each replica's readiness endpoint.", kind: "process" },
                { label: "Replica response", detail: "Reports whether the app can accept traffic.", kind: "service" },
                { label: "Routing pool", detail: "Marks unhealthy replicas unavailable for new requests.", kind: "platform" },
                { label: "User request", detail: "Is sent to a replica still marked healthy.", kind: "client" },
              ],
            },
          ],
        },
      },
    ],
    mappingTitle: "Applying V1 to the URL Shortener",
    mappings: [
      {
        area: "Entry Point",
        explanation:
          "The browser only talks to the Load Balancer—never directly to individual app containers.",
      },
      {
        area: "App Replicas",
        explanation:
          "Multiple identical Docker containers (Replica 1, Replica 2, ...) run the same V0 URL-shortener logic.",
      },
      {
        area: "Shared Truth",
        explanation:
          "If Replica 1 creates short code 'abc123', Replica 2 can still redirect it because both share the URL Mapping Database.",
      },
    ],
    assignment: {
      title: "Student Drawing Challenge — V1",
      prompt:
        "Update your V0 Create and Open Link diagrams to show the app running inside Docker as multiple replicas behind a Load Balancer, sharing the same URL Mapping Database.",
      checklist: [
        "Place a Load Balancer inside the Server boundary in front of Replica 1 & Replica 2",
        "Keep both replicas as copies of the same monolith (not separate microservices)",
        "Show the shared Database serving all replicas",
      ],
    },
    diagrams: [
      {
        id: "v1-create",
        title: "Feature 1 — Create a Short Link (Load Balanced)",
        subtitle: "Requests pass through a single Load Balancer to one healthy Docker replica.",
        nodes: [
          { id: "client", label: "User / Browser", sublabel: "Client Side", kind: "client", position: [-4.6, 0.2, 0] },
          { id: "lb", label: "Load Balancer", sublabel: "Nginx / Proxy", kind: "lb", position: [-1.8, 0.2, 0] },
          { id: "r1", label: "App Replica 1", sublabel: "Docker Container", kind: "replica", position: [1.3, 1.35, 0] },
          { id: "r2", label: "App Replica 2", sublabel: "Docker Container", kind: "replica", position: [1.3, -1.05, 0] },
          { id: "db", label: "URL Mapping DB", sublabel: "Shared Postgres", kind: "db", position: [4.5, 0.2, 0] },
        ],
        steps: [
          {
            id: "s1",
            from: "client",
            to: "lb",
            label: "1. Submit long URL",
            detail: "Browser sends the create request to the Load Balancer.",
            color: "red",
          },
          {
            id: "s2",
            from: "lb",
            to: "r1",
            label: "2. Route to selected replica",
            detail: "Load Balancer picks a healthy replica (e.g., Replica 1 via Round Robin).",
            color: "amber",
          },
          {
            id: "s3",
            from: "r1",
            to: "db",
            label: "3. Save mapping in shared DB",
            detail: "Replica 1 saves the short_code → URL mapping.",
            color: "blue",
          },
          {
            id: "s4",
            from: "db",
            to: "r1",
            label: "4. Mapping saved",
            detail: "Shared DB confirms persistence so any replica can find it later.",
            color: "green",
          },
          {
            id: "s5",
            from: "r1",
            to: "lb",
            label: "5. Short-link response",
            detail: "Replica 1 sends the created short link back through the Load Balancer.",
            color: "green",
          },
          {
            id: "s6",
            from: "lb",
            to: "client",
            label: "6. Return to browser",
            detail: "Client receives the short link without knowing which replica handled it.",
            color: "green",
          },
        ],
      },
      {
        id: "v1-open",
        title: "Feature 2 — Open a Short Link (Load Balanced)",
        subtitle: "Another replica can resolve a link created by Replica 1 via the shared database.",
        nodes: [
          { id: "client", label: "User / Browser", sublabel: "Client Side", kind: "client", position: [-4.6, 0.2, 0] },
          { id: "lb", label: "Load Balancer", sublabel: "Nginx / Proxy", kind: "lb", position: [-1.8, 0.2, 0] },
          { id: "r1", label: "App Replica 1", sublabel: "Docker Container", kind: "replica", position: [1.1, 1.35, 0] },
          { id: "r2", label: "App Replica 2", sublabel: "Docker Container", kind: "replica", position: [1.1, -1.05, 0] },
          { id: "db", label: "URL Mapping DB", sublabel: "Shared Postgres", kind: "db", position: [4.4, 0.85, 0] },
          { id: "target", label: "Original Website", sublabel: "Destination", kind: "external", position: [4.4, -1.45, 0] },
        ],
        steps: [
          {
            id: "s1",
            from: "client",
            to: "lb",
            label: "1. Open short link",
            detail: "Browser requests the short link through the Load Balancer.",
            color: "red",
          },
          {
            id: "s2",
            from: "lb",
            to: "r2",
            label: "2. Route to Replica 2",
            detail: "Load Balancer sends this request to Replica 2.",
            color: "amber",
          },
          {
            id: "s3",
            from: "r2",
            to: "db",
            label: "3. Look up short code",
            detail: "Replica 2 checks the shared URL Mapping DB.",
            color: "blue",
          },
          {
            id: "s4",
            from: "db",
            to: "r2",
            label: "4. Return original URL",
            detail: "Shared DB returns the mapping even if Replica 1 created it.",
            color: "green",
          },
          {
            id: "s5",
            from: "r2",
            to: "lb",
            label: "5. Redirect response (302)",
            detail: "Replica 2 returns the redirect response via the Load Balancer.",
            color: "amber",
          },
          {
            id: "s6",
            from: "lb",
            to: "client",
            label: "6. Return redirect to browser",
            detail: "Browser receives 302 and follows it to the Original Website.",
            color: "green",
          },
          {
            id: "s7",
            from: "client",
            to: "target",
            label: "7. Open destination",
            detail: "Browser loads the original website.",
            color: "green",
          },
        ],
      },
    ],
    quiz: [
      {
        id: "v1-q1",
        question: "What is the difference between a Docker image and a running container?",
        options: [
          "They are two names for the same running process.",
          "An image is the packaged template; a container is a running instance created from it.",
          "An image runs the database while a container runs the browser.",
        ],
        correctIndex: 1,
        explanation:
          "Think of the image as the blueprint/package and the container as the live running process.",
      },
      {
        id: "v1-q2",
        question: "Are multiple replicas of one monolith the same as microservices?",
        options: [
          "Yes, running 3 containers automatically creates 3 microservices.",
          "No—replicas are identical copies of one monolith; microservices split responsibilities into separate services.",
          "Only if they use Round Robin.",
        ],
        correctIndex: 1,
        explanation:
          "Scaling a monolith horizontally creates replicas, not microservices.",
      },
      {
        id: "v1-q3",
        question: "Why can Replica 2 still find a short link that Replica 1 created?",
        options: [
          "Because the browser stores all mappings for everyone.",
          "Because all replicas read and write to the same shared URL Mapping Database.",
          "Because Docker Compose copies memory between replicas automatically.",
        ],
        correctIndex: 1,
        explanation:
          "Replicas stay stateless by relying on the shared database as the durable source of truth.",
      },
      {
        id: "v1-q4",
        question: "What does a health check help the load balancer decide?",
        options: [
          "Whether a replica is ready to receive requests.",
          "Which short link is the most popular.",
          "How much disk space the user's laptop has.",
        ],
        correctIndex: 0,
        explanation:
          "Health checks tell the load balancer whether an instance can accept work—though they don't guarantee every downstream dependency is fast.",
      },
    ],
    practicalLab: {
      title: "Monitoring Exercise — Load-Balanced V1",
      description:
        "Start the local V1 stack and compare how the load-balanced replicas behave under traffic. Run one load profile at a time; load-10k is the most intensive option.",
      prerequisites: [
        "Docker Desktop is installed and running.",
        "Open a terminal in the local V1 exercise folder that contains workshop.bat.",
        "The V1 app, load-test, and Grafana monitoring files are available in that exercise folder.",
      ],
      commands: [
        {
          label: "1. Start V1",
          command: "workshop.bat v1 up",
          description: "Starts the local V1 services and monitoring stack.",
          kind: "setup",
        },
        {
          label: "2. Check service status",
          command: "workshop.bat v1 status",
          description: "Check that the V1 services are ready before generating load.",
          kind: "status",
        },
        {
          label: "3a. Run the live demo",
          command: "workshop.bat v1 live-demo",
          description: "Runs the shorter demonstration profile.",
          kind: "test",
        },
        {
          label: "3b. Or run the 1k profile",
          command: "workshop.bat v1 load-1k",
          description: "Choose this profile instead of live-demo or load-10k.",
          kind: "test",
        },
        {
          label: "3c. Or run the 10k profile",
          command: "workshop.bat v1 load-10k",
          description:
            "The most intensive profile. Use it only against the local exercise stack and monitor resource usage.",
          kind: "test",
        },
        {
          label: "4. Stop V1",
          command: "workshop.bat v1 stop",
          description: "Stops the V1 services and its monitoring stack.",
          kind: "stop",
        },
      ],
      typicalFlow: [
        "workshop.bat v1 up",
        "workshop.bat v1 load-1k",
        "workshop.bat v1 stop",
      ],
      dashboardUrl: "http://localhost:3001",
      dashboardSignals: [
        "Request rate and response time as traffic is distributed",
        "Failed requests or error-rate changes",
        "Replica health or per-replica traffic, if exposed by the supplied dashboard",
      ],
      reflectionQuestions: [
        "Did the load balancer distribute traffic across healthy replicas?",
        "Did adding replicas change response time or errors?",
        "What became the next bottleneck after the app tier scaled out?",
      ],
      localOnlyNote:
        "Run these profiles only against the local V1 exercise stack. This workshop repository currently does not include workshop.bat or the Docker/Grafana exercise bundle; get those files from the workshop materials before running these commands.",
    },
    takeaway:
      "V1 scales the app tier—but if 10,000 people open the exact same popular short link, every replica still hits the database every single time.",
  },
  {
    id: "v2",
    code: "V2",
    episodeNumber: 3,
    title: "Caching & Service Separation",
    subtitle: "Serving hot redirects from Redis memory and separating Link Creation, Redirect, and Analytics.",
    durationBadge: "Episode 3 · Speed & Split",
    storyHook: {
      heading: "Why ask the database the same question 10,000 times?",
      paragraphs: [
        "In a URL shortener, a link is created once—but popular links get opened thousands or millions of times. Asking the disk-backed database for the exact same short code over and over wastes precious database capacity.",
        "At the same time, we want to track link clicks (analytics) without stuffing everything inside one giant service. In V2, we introduce Redis caching and split responsibilities into distinct services—keeping communication direct for now.",
      ],
      askRoom:
        "If the Redirect Service calls the Analytics Service directly before returning, what happens to the user's redirect if Analytics slows down?",
    },
    topics: [
      {
        id: "v2-read-heavy",
        title: "Read-Heavy Workloads",
        tagline: "Written once, read thousands of times.",
        description:
          "In a read-heavy system, reads vastly outnumber writes. In our URL shortener, creating links is relatively rare compared to opening links—making the read path the highest-leverage place to optimize.",
        pros: [
          "Caching reads dramatically lowers database load and response latency.",
          "Write paths can stay simple and focused on durable storage.",
        ],
        cons: [
          "Optimizing writes alone won't fix a read bottleneck.",
          "Hot keys (one viral link) can still concentrate load if not cached.",
        ],
        lessonDiagram: {
          title: "Writes are rare; redirect reads dominate",
          caption:
            "The traffic pattern determines which path deserves optimization first.",
          paths: [
            {
              label: "Create path — occasional write",
              steps: [
                { label: "Create short link", detail: "A user submits one long URL.", kind: "client" },
                { label: "Link service", detail: "Generates a code and stores a mapping.", kind: "service" },
                { label: "URL database", detail: "Persists the mapping once.", kind: "data" },
              ],
            },
            {
              label: "Redirect path — repeated reads",
              steps: [
                { label: "Many clicks", detail: "Users repeatedly open the same popular code.", kind: "client" },
                { label: "Redirect service", detail: "Resolves the code for every request.", kind: "service" },
                { label: "Read store", detail: "Receives repeated lookups; this path is the hotspot.", kind: "data" },
              ],
            },
          ],
        },
      },
      {
        id: "v2-redis",
        title: "Caches & Redis",
        tagline: "Fast in-memory lookups sitting beside the durable database.",
        description:
          "A cache stores a temporary copy of frequently accessed data in fast memory (RAM). Redis is a popular in-memory store used to answer repeated short-code lookups without touching the primary database.",
        pros: [
          "Memory lookups are orders of magnitude faster than disk-backed database queries.",
          "Protects the primary database during viral traffic spikes.",
        ],
        cons: [
          "Memory is much more expensive and smaller than disk storage.",
          "Redis is a cache, not the durable source of truth—the database must still hold every mapping.",
        ],
        lessonDiagram: {
          title: "Redis sits in front of the durable URL database",
          caption:
            "The cache accelerates repeated lookups, while the database remains the source of truth.",
          paths: [
            {
              label: "Fast path — cache hit",
              steps: [
                { label: "Redirect request", detail: "Asks for the destination of abc123.", kind: "client" },
                { label: "Redirect service", detail: "Checks Redis before the database.", kind: "service" },
                { label: "Redis hit", detail: "Returns the cached URL from memory.", kind: "data" },
                { label: "302 response", detail: "Sends the browser to the destination.", kind: "client" },
              ],
            },
            {
              label: "Fallback path — cache miss",
              steps: [
                { label: "Redirect service", detail: "Does not find the code in Redis.", kind: "service" },
                { label: "URL database", detail: "Looks up the durable mapping.", kind: "data" },
                { label: "Redis cache", detail: "Can retain the result for later requests.", kind: "data" },
                { label: "302 response", detail: "Returns the destination to the browser.", kind: "client" },
              ],
            },
          ],
        },
      },
      {
        id: "v2-cache-aside",
        title: "Cache-Aside, TTL, Eviction & Stale Data",
        tagline: "Cache hits, cache misses, expiration, and fallback behavior.",
        description:
          "With cache-aside: on a Cache Hit, Redis returns the URL immediately. On a Cache Miss, the Redirect Service reads the DB and populates Redis with a Time-To-Live (TTL). Eviction drops older keys when memory fills up.",
        pros: [
          "Only actually requested links take up cache memory (lazy loading).",
          "TTLs ensure stale data eventually expires even without manual invalidation.",
        ],
        cons: [
          "Cache misses pay an extra hop (check Redis → miss → query DB → write Redis).",
          "If Redis fails and traffic falls back to the DB all at once, DB load can spike suddenly.",
        ],
        lessonDiagram: {
          title: "Cache-aside handles hits, misses, and expiration",
          caption:
            "The application checks the cache first; on a miss it loads from the database and fills Redis with a TTL.",
          paths: [
            {
              label: "Hit path",
              steps: [
                { label: "Request code", detail: "Redirect service asks Redis for abc123.", kind: "client" },
                { label: "Cache hit", detail: "Redis contains a valid mapping.", kind: "data" },
                { label: "Return URL", detail: "Skip the database for this lookup.", kind: "service" },
              ],
            },
            {
              label: "Miss path",
              steps: [
                { label: "Cache miss", detail: "Redis has no current entry for the code.", kind: "data" },
                { label: "Database lookup", detail: "Read the authoritative mapping.", kind: "data" },
                { label: "Cache fill + TTL", detail: "Store a temporary copy that expires.", kind: "service" },
                { label: "Eviction", detail: "Remove entries when policy or memory pressure requires it.", kind: "process" },
              ],
            },
          ],
        },
      },
      {
        id: "v2-separation",
        title: "Service Separation & Direct Communication",
        tagline: "Link Creation Service, Redirect Service, and direct Analytics calls.",
        description:
          "V2 separates responsibilities into a Link Creation Service (writes), a Redirect Service (hot reads), and an Analytics Service (click tracking). In V2, Redirect calls Analytics directly (synchronously) with no message queue yet.",
        pros: [
          "Independent services can be scaled or updated separately (e.g., scale Redirect much more than Link Creation).",
          "Cleaner boundaries around who owns click data vs URL mappings.",
        ],
        cons: [
          "Direct synchronous calls create tight coupling: slow Analytics directly delays user redirects.",
          "More services mean more network calls, deployments, and failure modes to monitor.",
        ],
        lessonDiagram: {
          title: "Separate write, read, and analytics responsibilities",
          caption:
            "V2 has clear service boundaries, but the redirect still waits for the direct analytics call.",
          paths: [
            {
              label: "Create link",
              steps: [
                { label: "Client", detail: "Submits a long URL.", kind: "client" },
                { label: "Link Creation Service", detail: "Creates a short code and owns writes.", kind: "service" },
                { label: "URL Mapping DB", detail: "Persists the canonical mapping.", kind: "data" },
              ],
            },
            {
              label: "Redirect + direct analytics",
              steps: [
                { label: "Redirect Service", detail: "Resolves a short code using Redis / DB.", kind: "service" },
                { label: "Analytics Service", detail: "Receives a direct call; redirect waits for it.", kind: "service" },
                { label: "Browser response", detail: "Redirect is returned after analytics responds.", kind: "client" },
              ],
            },
          ],
        },
      },
    ],
    mappingTitle: "Applying V2 to the URL Shortener",
    mappings: [
      {
        area: "Create Link",
        explanation:
          "Requests go through the Load Balancer → Link Creation Service → URL Mapping DB (no Redis needed on creation here).",
      },
      {
        area: "Open Link (Read)",
        explanation:
          "Redirect Service checks Redis first (Hit → instant URL; Miss → read URL DB and populate Redis).",
      },
      {
        area: "Click Analytics (Direct)",
        explanation:
          "Redirect Service makes a direct call to Analytics Service before returning the 302 redirect (no queue yet!).",
      },
    ],
    assignment: {
      title: "Student Drawing Challenge — V2",
      prompt:
        "Update your V1 diagrams to split Link Creation, Redirect, and Analytics into separate services, add Redis in the Redirect lookup path (marking Hit and Miss), and show the direct Analytics call—without adding a message queue yet.",
      checklist: [
        "Show Create Link flowing through Link Creation Service → URL DB",
        "Show Redirect Service checking Redis first, then falling back to URL DB on a Cache Miss",
        "Show a direct synchronous call from Redirect Service to Analytics Service (no queue)",
      ],
    },
    diagrams: [
      {
        id: "v2-create",
        title: "Feature 1 — Create a Short Link (Link Creation Service)",
        subtitle: "Separated write service saves the durable mapping directly in the URL Mapping DB.",
        nodes: [
          { id: "client", label: "User / Browser", sublabel: "Client Side", kind: "client", position: [-4.4, 0.2, 0] },
          { id: "lb", label: "Load Balancer", sublabel: "Entry Proxy", kind: "lb", position: [-1.6, 0.2, 0] },
          { id: "create", label: "Link Creation Service", sublabel: "Write Service", kind: "app", position: [1.4, 0.2, 0] },
          { id: "db", label: "URL Mapping DB", sublabel: "Source of Truth", kind: "db", position: [4.4, 0.2, 0] },
        ],
        steps: [
          {
            id: "s1",
            from: "client",
            to: "lb",
            label: "1. Submit long URL",
            detail: "Browser sends the long URL to the Load Balancer.",
            color: "red",
          },
          {
            id: "s2",
            from: "lb",
            to: "create",
            label: "2. Route to Link Creation",
            detail: "Load Balancer routes write traffic to the Link Creation Service.",
            color: "amber",
          },
          {
            id: "s3",
            from: "create",
            to: "db",
            label: "3. Save mapping",
            detail: "Link Creation Service persists the mapping in the URL Mapping DB.",
            color: "blue",
          },
          {
            id: "s4",
            from: "db",
            to: "create",
            label: "4. Saved",
            detail: "Database confirms the mapping is durable.",
            color: "green",
          },
          {
            id: "s5",
            from: "create",
            to: "lb",
            label: "5. Short-link response",
            detail: "Link Creation Service returns the new short link.",
            color: "green",
          },
          {
            id: "s6",
            from: "lb",
            to: "client",
            label: "6. Return short link",
            detail: "Browser receives the created short link.",
            color: "green",
          },
        ],
      },
      {
        id: "v2-open",
        title: "Feature 2 — Open a Short Link (Cache Hit vs Miss + Direct Analytics)",
        subtitle: "Toggle between Cache Hit and Cache Miss to trace both paths cleanly.",
        toggleModes: [
          {
            id: "hit",
            label: "Cache Hit ⚡",
            description: "Redis already has the short code—skips the database completely!",
            activeVariant: "hit",
          },
          {
            id: "miss",
            label: "Cache Miss 🐢",
            description: "Not in Redis—queries the URL DB, populates Redis, then records analytics.",
            activeVariant: "miss",
          },
        ],
        nodes: [
          { id: "client", label: "User / Browser", sublabel: "Client Side", kind: "client", position: [-4.8, 0.2, 0] },
          { id: "lb", label: "Load Balancer", sublabel: "Entry Proxy", kind: "lb", position: [-2.4, 0.2, 0] },
          { id: "redirect", label: "Redirect Service", sublabel: "Read Service", kind: "app", position: [0.1, 0.2, 0] },
          { id: "redis", label: "Redis Cache", sublabel: "In-Memory Store", kind: "cache", position: [2.7, 1.5, 0] },
          { id: "db", label: "URL Mapping DB", sublabel: "Source of Truth", kind: "db", position: [4.7, 0.2, 0] },
          { id: "analytics", label: "Analytics Service", sublabel: "Direct Sync Call", kind: "analytics", position: [2.7, -1.4, 0] },
        ],
        steps: [
          {
            id: "s1",
            from: "client",
            to: "lb",
            label: "1. Open short link",
            detail: "Browser requests the short link from the Load Balancer.",
            color: "red",
            variant: "all",
          },
          {
            id: "s2",
            from: "lb",
            to: "redirect",
            label: "2. Route to Redirect Service",
            detail: "Load Balancer forwards the read to the Redirect Service.",
            color: "amber",
            variant: "all",
          },
          {
            id: "s3",
            from: "redirect",
            to: "redis",
            label: "3. Lookup code in Redis",
            detail: "Redirect Service always checks fast Redis memory first.",
            color: "purple",
            variant: "all",
          },
          {
            id: "s4-hit",
            from: "redis",
            to: "redirect",
            label: "4. Cache Hit: original URL!",
            detail: "Found in RAM! Database is never touched on this request.",
            color: "green",
            variant: "hit",
          },
          {
            id: "s4-miss-1",
            from: "redis",
            to: "redirect",
            label: "4a. Cache Miss",
            detail: "Short code is not in Redis yet.",
            color: "amber",
            variant: "miss",
          },
          {
            id: "s4-miss-2",
            from: "redirect",
            to: "db",
            label: "4b. Query URL Mapping DB",
            detail: "Redirect Service falls back to the durable database.",
            color: "blue",
            variant: "miss",
          },
          {
            id: "s4-miss-3",
            from: "db",
            to: "redirect",
            label: "4c. Return original URL",
            detail: "Database returns the stored URL.",
            color: "green",
            variant: "miss",
          },
          {
            id: "s4-miss-4",
            from: "redirect",
            to: "redis",
            label: "4d. Populate Redis (with TTL)",
            detail: "Cache-aside: store in Redis so the next click is a Cache Hit!",
            color: "purple",
            variant: "miss",
          },
          {
            id: "s5",
            from: "redirect",
            to: "analytics",
            label: "5. Record click directly (Sync)",
            detail: "Redirect Service calls Analytics directly and waits for acknowledgement.",
            color: "red",
            variant: "all",
          },
          {
            id: "s6",
            from: "analytics",
            to: "redirect",
            label: "6. Analytics acknowledgement",
            detail: "Notice the redirect waited for this direct call to finish!",
            color: "amber",
            variant: "all",
          },
          {
            id: "s7",
            from: "redirect",
            to: "lb",
            label: "7. Redirect response (302)",
            detail: "Redirect Service sends the 302 redirect back via the Load Balancer.",
            color: "green",
            variant: "all",
          },
          {
            id: "s8",
            from: "lb",
            to: "client",
            label: "8. Return redirect to browser",
            detail: "Browser receives the 302 redirect and opens the destination.",
            color: "green",
            variant: "all",
          },
        ],
      },
    ],
    quiz: [
      {
        id: "v2-q1",
        question: "What is the difference between a cache hit and a cache miss?",
        options: [
          "A hit means the database crashed; a miss means Redis crashed.",
          "A hit means Redis already has the mapping; a miss means it is not in Redis yet.",
          "A hit is for writes and a miss is for reads.",
        ],
        correctIndex: 1,
        explanation:
          "On a cache hit, Redis serves the URL from RAM. On a miss, the service reads from the database and may populate Redis.",
      },
      {
        id: "v2-q2",
        question: "Which store remains the durable source of truth for URL mappings?",
        options: [
          "Redis",
          "The URL Mapping Database",
          "The Load Balancer",
        ],
        correctIndex: 1,
        explanation:
          "Redis is a temporary, fast cache; the database is the durable source of truth.",
      },
      {
        id: "v2-q3",
        question: "What do TTL and eviction control?",
        options: [
          "How long cached entries live before expiring (TTL) and how entries are removed when cache memory fills up (eviction).",
          "How fast the browser renders HTML.",
          "How many replicas Docker starts.",
        ],
        correctIndex: 0,
        explanation:
          "TTL bounds stale data lifetime, while eviction policies (like LRU) free memory when the cache reaches capacity.",
      },
      {
        id: "v2-q4",
        question: "What is the main risk of V2's direct call from Redirect Service to Analytics Service?",
        options: [
          "Analytics might become too fast.",
          "If Analytics is slow or down, the user's redirect waits or suffers.",
          "Redis stops storing short codes.",
        ],
        correctIndex: 1,
        explanation:
          "Direct synchronous coupling puts Analytics latency and availability directly on the user's redirect path.",
      },
    ],
    practicalLab: {
      title: "Monitoring Exercise — Cache and Service Separation",
      description:
        "Run the local V2 stack and observe the redirect path with Redis and separated services. Use one load profile at a time; load-10k is the most intensive option.",
      prerequisites: [
        "Docker Desktop is installed and running.",
        "Open a terminal in the local V2 exercise folder that contains workshop.bat.",
        "The V2 app, load-test, and Grafana monitoring files are available in that exercise folder.",
      ],
      commands: [
        {
          label: "1. Start V2",
          command: "workshop.bat v2 up",
          description: "Starts the local V2 services and monitoring stack.",
          kind: "setup",
        },
        {
          label: "2. Check service status",
          command: "workshop.bat v2 status",
          description: "Check that the V2 services are ready before generating load.",
          kind: "status",
        },
        {
          label: "3a. Run the live demo",
          command: "workshop.bat v2 live-demo",
          description: "Runs the shorter demonstration profile.",
          kind: "test",
        },
        {
          label: "3b. Or run the 1k profile",
          command: "workshop.bat v2 load-1k",
          description: "Choose this profile instead of live-demo or load-10k.",
          kind: "test",
        },
        {
          label: "3c. Or run the 10k profile",
          command: "workshop.bat v2 load-10k",
          description:
            "The most intensive profile. Use it only against the local exercise stack and monitor resource usage.",
          kind: "test",
        },
        {
          label: "4. Stop V2",
          command: "workshop.bat v2 stop",
          description: "Stops the V2 services and its monitoring stack.",
          kind: "stop",
        },
      ],
      typicalFlow: [
        "workshop.bat v2 up",
        "workshop.bat v2 load-1k",
        "workshop.bat v2 stop",
      ],
      dashboardUrl: "http://localhost:3001",
      dashboardSignals: [
        "Redirect response time and failed requests",
        "Cache hit/miss behavior and database activity, if exposed by the supplied dashboard",
        "Whether service separation changes the measured request path",
      ],
      reflectionQuestions: [
        "What changed between cache-hit and cache-miss traffic?",
        "Did database activity fall when cached reads were served?",
        "Could a slow direct Analytics call still affect the redirect?",
      ],
      localOnlyNote:
        "Run these profiles only against the local V2 exercise stack. This workshop repository currently does not include workshop.bat or the Docker/Grafana exercise bundle; get those files from the workshop materials before running these commands.",
    },
    takeaway:
      "V2 supercharges reads with Redis—but the direct Analytics call means the user's redirect is still hostage to analytics speed. That sets up V3!",
  },
  {
    id: "v3",
    code: "V3",
    episodeNumber: 4,
    title: "Message Queues & Async Analytics",
    subtitle: "Decoupling click analytics with a message queue so redirects return instantly.",
    durationBadge: "Episode 4 · Async & Observability",
    storyHook: {
      heading: "Never make a user wait on work they don't care about",
      paragraphs: [
        "When someone clicks a short link, they care about ONE thing: reaching their destination immediately. They don't care whether our internal click counter finishes writing to an analytics table 50 milliseconds or 2 seconds later.",
        "In V3, we keep the V2 Redis + Database lookup path intact, and swap the direct Analytics call for a Message Queue. Now the Redirect Service drops off a click event and redirects the user immediately—while an Analytics Consumer processes events in the background, and we monitor the whole system with k6 & Grafana.",
      ],
      askRoom:
        "If the Analytics Consumer stops for 2 minutes while people keep clicking links, what happens to users—and what happens to the queue?",
    },
    topics: [
      {
        id: "v3-sync-async",
        title: "Synchronous vs Asynchronous Communication",
        tagline: "Waiting for the work to finish vs handing off an event and moving on.",
        description:
          "In synchronous calls (V2), the caller waits until the target finishes processing. In asynchronous messaging (V3), the Redirect Service publishes a click event to a queue and immediately returns the redirect without waiting for analytics.",
        pros: [
          "Keeps the user-facing redirect path ultra-fast and resilient.",
          "Analytics outages or slowdowns no longer break redirects.",
        ],
        cons: [
          "Analytics updates become eventually consistent (slight delay before counts appear).",
          "Harder to trace a request end-to-end across decoupled async steps.",
        ],
        lessonDiagram: {
          title: "Compare waiting for analytics with handing it off",
          caption:
            "Synchronous work is on the response path; asynchronous work proceeds independently after publication.",
          paths: [
            {
              label: "Synchronous — V2",
              steps: [
                { label: "Redirect service", detail: "Calls Analytics and waits.", kind: "service" },
                { label: "Analytics service", detail: "Processes the click before acknowledging.", kind: "service" },
                { label: "Browser redirect", detail: "User waits for analytics to finish.", kind: "client" },
              ],
            },
            {
              label: "Asynchronous — V3",
              steps: [
                { label: "Redirect service", detail: "Publishes a click event and continues.", kind: "service" },
                { label: "Message queue", detail: "Accepts the event for later processing.", kind: "platform" },
                { label: "Browser redirect", detail: "Returns without waiting for analytics.", kind: "client" },
                { label: "Analytics consumer", detail: "Processes the event in the background.", kind: "service" },
              ],
            },
          ],
        },
      },
      {
        id: "v3-mq",
        title: "Message Queues: Producer, Queue & Consumer",
        tagline: "How click events flow asynchronously.",
        description:
          "The Redirect Service acts as the Producer (creating a small click event with short code and timestamp). The Message Queue holds events safely until the Analytics Consumer pulls and processes them independently.",
        pros: [
          "Clean decoupling—producer and consumer don't even need to run at the same speed.",
          "Multiple consumers can be scaled independently if click volume spikes.",
        ],
        cons: [
          "Adds another piece of infrastructure (the queue broker) to operate and monitor.",
          "If the queue itself goes down without fallback, event publishing needs careful handling.",
        ],
        lessonDiagram: {
          title: "Producer, queue, and consumer move a click event",
          caption:
            "The producer and consumer can run at different speeds because the broker holds events between them.",
          paths: [
            {
              label: "Asynchronous event pipeline",
              steps: [
                { label: "Redirect Service", detail: "Producer creates a click event with code and timestamp.", kind: "service" },
                { label: "Message queue", detail: "Broker retains the event until it can be consumed.", kind: "platform" },
                { label: "Analytics Consumer", detail: "Pulls and processes events independently.", kind: "service" },
                { label: "Analytics store", detail: "Persists aggregated click information.", kind: "data" },
              ],
            },
          ],
        },
      },
      {
        id: "v3-backlog",
        title: "Buffering, Backlogs, Retries & Idempotency",
        tagline: "Handling traffic bursts and duplicate deliveries safely.",
        description:
          "Queues buffer traffic spikes when clicks arrive faster than consumers process them, forming a temporary backlog. Because queues retry failed deliveries, consumers may see duplicates—so processing should be idempotent (safe to apply twice).",
        pros: [
          "Smooths sudden traffic bursts instead of crashing the analytics database.",
          "Retries prevent losing click events during brief consumer restarts.",
        ],
        cons: [
          "Growing backlogs mean analytics data lags behind real time.",
          "Duplicate deliveries can inflate counts if idempotency isn't handled.",
        ],
        lessonDiagram: {
          title: "A queue absorbs bursts, then drains at consumer pace",
          caption:
            "Retries improve delivery resilience, while idempotency protects results from duplicate processing.",
          paths: [
            {
              label: "Burst and recovery",
              steps: [
                { label: "Click-event burst", detail: "Producers briefly publish faster than consumers can work.", kind: "client" },
                { label: "Queue backlog", detail: "Events wait safely while depth grows.", kind: "platform" },
                { label: "Retry / redelivery", detail: "A failed event may be delivered more than once.", kind: "process" },
                { label: "Idempotent consumer", detail: "Deduplicates or safely applies the event once.", kind: "service" },
                { label: "Analytics store", detail: "Receives correct results as backlog drains.", kind: "data" },
              ],
            },
          ],
        },
      },
      {
        id: "v3-observability",
        title: "Load Testing & Observability (k6 & Grafana)",
        tagline: "Measuring latency, throughput, errors, and queue depth—never guessing.",
        description:
          "Architecture changes must be proven with measurements. Load tools like k6 simulate thousands of users, while dashboards like Grafana visualize response time, RPS, error rates, and whether a queue backlog is draining or growing.",
        pros: [
          "Replaces guesswork with real numbers before users complain.",
          "Makes invisible background problems (like a growing queue backlog) immediately visible.",
        ],
        cons: [
          "Unrealistic load tests or missing queue metrics can give false confidence.",
          "Dashboards add instrumentation overhead that teams must keep accurate.",
        ],
        lessonDiagram: {
          title: "Generate load, collect signals, and inspect system health",
          caption:
            "Load testing measures behavior under demand; observability shows what the system is doing while it runs.",
          paths: [
            {
              label: "Measure and investigate",
              steps: [
                { label: "k6 load test", detail: "Simulates users and records latency, throughput, and errors.", kind: "process" },
                { label: "Workshop services", detail: "Handle the generated create and redirect traffic.", kind: "service" },
                { label: "Metrics + traces", detail: "Expose request duration, failures, and queue depth.", kind: "process" },
                { label: "Grafana dashboard", detail: "Visualizes trends and helps find bottlenecks.", kind: "platform" },
              ],
            },
          ],
        },
      },
    ],
    mappingTitle: "Applying V3 to the URL Shortener",
    mappings: [
      {
        area: "Lookup Path Unchanged",
        explanation:
          "Redirect Service still resolves the URL using V2's Redis cache + URL Mapping DB fallback.",
      },
      {
        area: "Producer → Queue → Consumer",
        explanation:
          "Redirect Service publishes a click event to the Message Queue and immediately returns 302; Analytics Consumer processes events separately.",
      },
      {
        area: "Create Link Unchanged",
        explanation:
          "Do NOT add a queue to link creation—the user needs their short code right away!",
      },
    ],
    assignment: {
      title: "Student Drawing Challenge — V3",
      prompt:
        "Update the V2 Open-Link design to send click events through a Message Queue to an Analytics Consumer while keeping Redis and the URL DB in the lookup path. Prepare (1) Concept diagram, (2) Full V3 Architecture, and (3) Ordered Sequence Flow.",
      checklist: [
        "Identify Producer (Redirect Service), Queue, and Consumer (Analytics Consumer)",
        "Keep Redis + URL DB in the lookup path and keep Link Creation queue-free",
        "Show the 302 redirect returning to the browser BEFORE analytics finishes processing",
      ],
    },
    diagrams: [
      {
        id: "v3-concept",
        title: "Diagram 1 — Message Queue Concept",
        subtitle: "The producer hands off an event and moves on; the consumer processes independently.",
        nodes: [
          { id: "redirect", label: "Redirect Service", sublabel: "Producer", kind: "app", position: [-4.2, 0.2, 0] },
          { id: "queue", label: "Message Queue", sublabel: "Event Buffer", kind: "queue", position: [0, 0.2, 0] },
          { id: "analytics", label: "Analytics Consumer", sublabel: "Background Worker", kind: "analytics", position: [4.2, 0.2, 0] },
        ],
        steps: [
          {
            id: "s1",
            from: "redirect",
            to: "queue",
            label: "1. Publish click event",
            detail: "Redirect Service publishes { shortCode, timestamp } and returns the redirect.",
            color: "red",
          },
          {
            id: "s2",
            from: "queue",
            to: "analytics",
            label: "2. Deliver event asynchronously",
            detail: "Queue buffers bursts and delivers events to the Analytics Consumer at its own pace.",
            color: "green",
          },
        ],
      },
      {
        id: "v3-arch",
        title: "Diagram 2 — Full V3 Architecture",
        subtitle: "Compare V2 direct coupling vs V3 async queue decoupling.",
        toggleModes: [
          {
            id: "async",
            label: "V3 Queue (Async) ⚡",
            description: "Redirect publishes to Queue and returns 302 immediately!",
            activeVariant: "async",
          },
          {
            id: "sync",
            label: "V2 Direct (Before) 🐢",
            description: "Redirect waits on Analytics before sending 302 back.",
            activeVariant: "sync",
          },
        ],
        nodes: [
          { id: "client", label: "User / Browser", sublabel: "Client Side", kind: "client", position: [-4.8, 0.2, 0] },
          { id: "lb", label: "Load Balancer", sublabel: "Entry Proxy", kind: "lb", position: [-2.4, 0.2, 0] },
          { id: "redirect", label: "Redirect Service", sublabel: "Producer", kind: "app", position: [0, 0.2, 0] },
          { id: "redis", label: "Redis Cache", sublabel: "Hot Lookup", kind: "cache", position: [2.3, 1.5, 0] },
          { id: "db", label: "URL Mapping DB", sublabel: "Fallback Store", kind: "db", position: [4.6, 1.5, 0] },
          { id: "queue", label: "Message Queue", sublabel: "Async Buffer", kind: "queue", position: [2.3, -1.3, 0] },
          { id: "analytics", label: "Analytics Consumer", sublabel: "Worker", kind: "analytics", position: [4.7, -1.3, 0] },
        ],
        steps: [
          {
            id: "s1",
            from: "client",
            to: "lb",
            label: "1. Open short link",
            detail: "Browser requests the short link through the Load Balancer.",
            color: "red",
            variant: "all",
          },
          {
            id: "s2",
            from: "lb",
            to: "redirect",
            label: "2. Route to Redirect Service",
            detail: "Load Balancer forwards to Redirect Service.",
            color: "amber",
            variant: "all",
          },
          {
            id: "s3",
            from: "redirect",
            to: "redis",
            label: "3. V2 Redis / DB lookup",
            detail: "Resolve original URL via Redis (and URL DB on a miss).",
            color: "purple",
            variant: "all",
          },
          {
            id: "s3b",
            from: "redis",
            to: "redirect",
            label: "4. Original URL resolved",
            detail: "Redirect Service now has the destination URL.",
            color: "green",
            variant: "all",
          },
          {
            id: "s4-sync",
            from: "redirect",
            to: "analytics",
            label: "5. Direct wait on Analytics (V2)",
            detail: "In V2, Redirect Service had to talk directly and wait for Analytics.",
            color: "red",
            variant: "sync",
          },
          {
            id: "s4-async",
            from: "redirect",
            to: "queue",
            label: "5. Publish click event to Queue (V3)",
            detail: "Redirect Service drops the event into the Message Queue and moves on!",
            color: "blue",
            variant: "async",
          },
          {
            id: "s5",
            from: "redirect",
            to: "lb",
            label: "6. Return 302 immediately",
            detail: "Browser receives redirect without waiting for Analytics Consumer!",
            color: "green",
            variant: "all",
          },
          {
            id: "s6",
            from: "lb",
            to: "client",
            label: "7. Browser redirected",
            detail: "User reaches the destination fast.",
            color: "green",
            variant: "all",
          },
          {
            id: "s7-async",
            from: "queue",
            to: "analytics",
            label: "8. Background consume & process",
            detail: "Separately, the queue delivers the event to Analytics Consumer.",
            color: "green",
            variant: "async",
          },
        ],
      },
      {
        id: "v3-flow",
        title: "Diagram 3 — Request & Event Order",
        subtitle: "Notice step 5 (redirect to browser) happens independently of step 7 (analytics processing).",
        nodes: [
          { id: "client", label: "User / Browser", sublabel: "Step 1 & 6", kind: "client", position: [-4.6, 0.4, 0] },
          { id: "lb", label: "Load Balancer", sublabel: "Step 2 & 6", kind: "lb", position: [-2.3, 0.4, 0] },
          { id: "redirect", label: "Redirect Service", sublabel: "Step 3, 4 & 5", kind: "app", position: [0, 0.4, 0] },
          { id: "queue", label: "Message Queue", sublabel: "Step 4 & 7", kind: "queue", position: [2.3, -0.4, 0] },
          { id: "analytics", label: "Analytics Consumer", sublabel: "Step 7 (Async)", kind: "analytics", position: [4.6, -0.8, 0] },
        ],
        steps: [
          {
            id: "s1",
            from: "client",
            to: "lb",
            label: "1. Open short link",
            detail: "User clicks the short link.",
            color: "red",
          },
          {
            id: "s2",
            from: "lb",
            to: "redirect",
            label: "2. Route & resolve (V2 path)",
            detail: "Redirect Service resolves URL via Redis / URL DB.",
            color: "purple",
          },
          {
            id: "s3",
            from: "redirect",
            to: "queue",
            label: "3. Publish click event",
            detail: "Event is enqueued quickly.",
            color: "blue",
          },
          {
            id: "s4",
            from: "redirect",
            to: "lb",
            label: "4. Redirect response (302)",
            detail: "Redirect starts returning immediately—before analytics finishes!",
            color: "green",
          },
          {
            id: "s5",
            from: "lb",
            to: "client",
            label: "5. Return response to user",
            detail: "User is already on their way to the original website.",
            color: "green",
          },
          {
            id: "s6",
            from: "queue",
            to: "analytics",
            label: "6. Deliver event & process",
            detail: "Independently in the background, Analytics Consumer processes the click.",
            color: "amber",
          },
        ],
      },
    ],
    quiz: [
      {
        id: "v3-q1",
        question: "Which component produces the click event in V3?",
        options: [
          "The Analytics Consumer",
          "The Redirect Service",
          "The URL Mapping Database",
        ],
        correctIndex: 1,
        explanation:
          "The Redirect Service acts as the producer by publishing click events to the message queue.",
      },
      {
        id: "v3-q2",
        question: "What role does the message queue play between Redirect Service and Analytics Consumer?",
        options: [
          "It replaces Redis for short-code lookups.",
          "It buffers and delivers click events so analytics can process independently.",
          "It renders the frontend HTML.",
        ],
        correctIndex: 1,
        explanation:
          "The queue decouples the producer from the consumer and absorbs temporary bursts.",
      },
      {
        id: "v3-q3",
        question: "Why can the browser receive the redirect response before analytics processing finishes?",
        options: [
          "Because the Redirect Service publishes the event and returns 302 without waiting for the consumer.",
          "Because analytics runs inside the user's browser.",
          "Because DNS redirects without calling the backend.",
        ],
        correctIndex: 0,
        explanation:
          "Publishing to the queue is decoupled from the consumer processing the event.",
      },
      {
        id: "v3-q4",
        question: "Which components find the original URL on a cache hit vs a cache miss in V3?",
        options: [
          "Queue on a hit, Analytics on a miss.",
          "Redis on a cache hit; URL Mapping Database (then optionally populating Redis) on a cache miss.",
          "Load Balancer on both.",
        ],
        correctIndex: 1,
        explanation:
          "V3 keeps the exact V2 Redis + URL Mapping Database lookup path intact.",
      },
    ],
    practicalLab: {
      title: "Monitoring Exercise — Queue-Based V3",
      description:
        "Run the local V3 stack and observe how asynchronous analytics behaves under load. Run one profile at a time; load-10k is the most intensive option.",
      prerequisites: [
        "Docker Desktop is installed and running.",
        "Open a terminal in the local V3 exercise folder that contains workshop.bat.",
        "The V3 app, load-test, and Grafana monitoring files are available in that exercise folder.",
      ],
      commands: [
        {
          label: "1. Start V3",
          command: "workshop.bat v3 up",
          description: "Starts the local V3 services and monitoring stack.",
          kind: "setup",
        },
        {
          label: "2. Check service status",
          command: "workshop.bat v3 status",
          description: "Check that the V3 services are ready before generating load.",
          kind: "status",
        },
        {
          label: "3a. Run the live demo",
          command: "workshop.bat v3 live-demo",
          description: "Runs the shorter demonstration profile.",
          kind: "test",
        },
        {
          label: "3b. Or run the 1k profile",
          command: "workshop.bat v3 load-1k",
          description: "Choose this profile instead of live-demo or load-10k.",
          kind: "test",
        },
        {
          label: "3c. Or run the 10k profile",
          command: "workshop.bat v3 load-10k",
          description:
            "The most intensive profile. Use it only against the local exercise stack and monitor resource usage.",
          kind: "test",
        },
        {
          label: "4. Stop V3",
          command: "workshop.bat v3 stop",
          description: "Stops the V3 services and its monitoring stack.",
          kind: "stop",
        },
      ],
      typicalFlow: [
        "workshop.bat v3 up",
        "workshop.bat v3 load-1k",
        "workshop.bat v3 stop",
      ],
      dashboardUrl: "http://localhost:3001",
      dashboardSignals: [
        "Redirect response time and failed requests",
        "Queue depth or backlog and consumer processing, if exposed by the supplied dashboard",
        "Whether analytics processing keeps up after the load profile ends",
      ],
      reflectionQuestions: [
        "Did the redirect response wait for analytics processing?",
        "What happened to the queue backlog during and after the test?",
        "How would you distinguish a slow user-facing path from delayed background analytics?",
      ],
      localOnlyNote:
        "Run these profiles only against the local V3 exercise stack. This workshop repository currently does not include workshop.bat or the Docker/Grafana exercise bundle; get those files from the workshop materials before running these commands.",
    },
    takeaway:
      "Every piece from V0 to V3 earned its place by solving one real bottleneck—never add components without a clear pressure!",
  },
];

export const ALL_EPISODE_IDS: EpisodeId[] = ["intro", "v0", "v1", "v2", "v3"];
