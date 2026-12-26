import type { Project } from "./types";

export const projects: Project[] = [
  // 1. Live Web & AI Production Systems
  {
    id: "echomind",
    summary: "Ask your company's documents a question and get an answer with its source.",
    title: "EchoMind",
    domain: "AI & Automation",
    status: "live",
    problem:
      "The answer is usually in a document somewhere. Finding it means searching folders or interrupting the one person who knows.",
    solution:
      "A chat assistant that reads your documents and answers in plain language. It shows where each answer came from, so you can check it.",
    technology: ["AI / LLMs", "RAG", "Vector Search", "Next.js", "Python"],
    outcome:
      "People ask a question instead of digging through folders, and they can see the source before they trust the answer.",
    metrics: [
      { label: "Retrieval Time", value: "<180ms" },
      { label: "Indexed Docs", value: "50,000+" },
      { label: "Citation Accuracy", value: "98%" },
    ],
    architectureHighlights: [
      "Searches by meaning as well as by exact words",
      "Checks an answer against its source before showing it",
      "Filters out attempts to trick it into bad answers",
    ],
    isNDA: false,
    demoUrl: "https://echo-mind-wheat.vercel.app/",
    image: "/projects/echomind-preview.webp",
  },
  {
    id: "forgekit",
    summary: "Design your team's jerseys and caps in 3D, then ask for a quote.",
    title: "ForgeKit",
    domain: "Web & Mobile",
    client: "Technosoft",
    status: "live",
    problem:
      "Flat pictures don't show how a jersey will really look, so customers order something and get a surprise.",
    solution:
      "A 3D designer that runs in the browser. Teams pick colours, add names, text and logos, turn the jersey around, then send it off for a quote.",
    technology: [
      "Three.js",
      "React Three Fiber",
      "Zustand",
      "Express",
      "MongoDB",
      "Cloudinary",
    ],
    outcome:
      "Customers see the finished product before they ask for a price. Their designs are saved, so they can come back and change them.",
    metrics: [
      { label: "3D Viewport", value: "60 FPS" },
      { label: "Color Zones", value: "Real-time" },
      { label: "Stack", value: "R3F + MERN" },
    ],
    architectureHighlights: [
      "Colours, text and logos update on the 3D model as you edit",
      "Every design is saved to the customer's account",
      "A quote request keeps an exact copy of the design",
    ],
    isNDA: false,
    demoUrl: "https://forge-kit-nine.vercel.app/",
    image: "/projects/forgekit-preview.webp",
  },
  {
    id: "dreamspace",
    summary: "See furniture in your own room before you buy it.",
    title: "DreamSpace",
    domain: "Web & Mobile",
    status: "live",
    problem:
      "It's hard to buy a sofa from a photo. And the shop selling it has 3D models, products and orders to keep in line.",
    solution:
      "Two products that work together: a phone app that places furniture in your room using AR, and an admin panel where the shop runs everything behind it.",
    technology: ["Next.js", "Admin Console", "Mobile AR", "TypeScript", "Tailwind CSS"],
    outcome:
      "Shoppers can judge size and style at home. The shop manages its products and orders in one place. The live link opens the admin panel.",
    metrics: [
      { label: "Architecture", value: "Mobile + Admin" },
      { label: "Asset Pipeline", value: "glTF / USDZ" },
      { label: "Admin Console", value: "Live Preview" },
    ],
    architectureHighlights: [
      "AR previews at home, on a phone",
      "3D models and products managed from one panel",
      "Orders from several sellers handled together",
    ],
    isNDA: false,
    demoUrl: "https://dream-space-admin-panel-peb3.vercel.app/",
    image: "/projects/dreamspace-preview.webp",
  },

  // 2. Data & Analytics Flagships (Featured BI & Data Engineering Suite)
  {
    id: "loan-default-risk",
    summary: "Which loans go bad, and what they have in common.",
    title: "Loan Default Risk Analysis",
    domain: "Data & Analytics",
    status: "live",
    problem:
      "A lender's risk is hidden across thousands of loan records. Without a clear view, it only shows up when payments stop.",
    solution:
      "We cleaned the loan data with Python, worked out the key figures in SQL, and built a Power BI dashboard to explore them.",
    technology: ["Python", "Pandas", "SQL", "Power BI", "Excel", "Risk Analytics"],
    outcome:
      "The dashboard shows defaults gathering among borrowers with lower incomes and lower credit scores, so a lender knows where to look first.",
    metrics: [
      { label: "Core Pipeline", value: "Python + SQL" },
      { label: "Executive BI", value: "Power BI" },
      { label: "Domain", value: "Credit Risk" },
    ],
    architectureHighlights: [
      "Filter by credit score, job history or loan purpose",
      "Default rates and losses worked out in SQL",
      "Figures cross-checked in Excel",
    ],
    isNDA: false,
    image: "/projects/loan-default-risk-analysis-preview.webp",
    gallery: [
      "/projects/dashboards/loan-default-risk/sheet-1.jpg",
      "/projects/dashboards/loan-default-risk/sheet-2.jpg",
      "/projects/dashboards/loan-default-risk/sheet-3.jpg",
      "/projects/dashboards/loan-default-risk/sheet-4.jpg",
      "/projects/dashboards/loan-default-risk/sheet-5.jpg",
      "/projects/dashboards/loan-default-risk/sheet-6.jpg",
    ],
  },
  {
    id: "cyclic-bike-share",
    summary: "Why some riders subscribe and others just rent for the day.",
    title: "Cyclistic Bike-Share Analytics",
    domain: "Data & Analytics",
    status: "live",
    problem:
      "A bike-share company wants more yearly members. First it has to know how members ride differently from everyone else.",
    solution:
      "Based on Google's public data analytics case study. We cleaned the trip data in Excel and Python, stored it in MySQL, and built a Power BI dashboard.",
    technology: ["Python", "Pandas", "NumPy", "MySQL", "Excel", "Power BI"],
    outcome:
      "The two groups differ in the days they ride, the bikes they choose and how long they stay out. That tells a marketing team who to talk to, and when.",
    metrics: [
      { label: "Data Pipeline", value: "Python + MySQL" },
      { label: "Transformation", value: "Excel + Pandas" },
      { label: "Visualization", value: "Power BI" },
    ],
    architectureHighlights: [
      "Trip data from several files cleaned and combined",
      "Trends by hour, weekday and bike type",
      "A dashboard with several pages to explore",
    ],
    isNDA: false,
    image: "/projects/cyclic-bike-share-analytics-preview.webp",
    gallery: [
      "/projects/dashboards/cyclic-bike-share/sheet-1.jpg",
      "/projects/dashboards/cyclic-bike-share/sheet-2.jpg",
      "/projects/dashboards/cyclic-bike-share/sheet-3.jpg",
      "/projects/dashboards/cyclic-bike-share/sheet-4.jpg",
      "/projects/dashboards/cyclic-bike-share/sheet-5.jpg",
      "/projects/dashboards/cyclic-bike-share/sheet-6.jpg",
    ],
  },
  {
    id: "world-bank-gdp",
    summary: "Decades of the world's economy on a few clear pages.",
    title: "World Bank Global GDP Analytics",
    domain: "Data & Analytics",
    status: "live",
    problem:
      "World Bank data covers every country over many years. In a spreadsheet, that's far too much to take in.",
    solution:
      "A Power BI dashboard that turns the raw tables into maps, rankings and growth charts you can click through.",
    technology: ["Power BI", "DAX", "Power Query", "Data Modeling", "Economic Analytics"],
    outcome:
      "Pick a region or a country, see how it grew, and compare it with the rest of the world.",
    metrics: [
      { label: "BI Engine", value: "Power BI + DAX" },
      { label: "ETL & Modeling", value: "Power Query" },
      { label: "Dataset", value: "World Bank" },
    ],
    architectureHighlights: [
      "Growth rates and world rankings by country",
      "Maps and charts that filter each other",
      "Each region's share of the world economy",
    ],
    isNDA: false,
    image: "/projects/world-bank-gdp-preview.webp",
    gallery: [
      "/projects/dashboards/world-bank-gdp/sheet-1.jpg",
      "/projects/dashboards/world-bank-gdp/sheet-2.jpg",
      "/projects/dashboards/world-bank-gdp/sheet-3.jpg",
      "/projects/dashboards/world-bank-gdp/sheet-4.jpg",
      "/projects/dashboards/world-bank-gdp/sheet-5.jpg",
      "/projects/dashboards/world-bank-gdp/sheet-6.jpg",
    ],
  },
  {
    id: "aura-arq",
    summary: "An online store that speaks your customer's language and currency.",
    title: "Aura & Arq",
    domain: "Web & Mobile",
    status: "live",
    problem:
      "A lifestyle brand wanted to sell in more than one country without running a separate shop for each.",
    solution:
      "One online store that shows the right language and currency for each visitor, with a panel for the team to manage stock and orders.",
    technology: ["Next.js", "Headless Commerce", "Stripe Connect", "i18n", "Tailwind CSS"],
    outcome: "The store is live, and you can open it below.",
    metrics: [
      { label: "Architecture", value: "Headless" },
      { label: "Cart Latency", value: "Zero-latency" },
      { label: "Deployment", value: "Live Vercel" },
    ],
    archiveNotice:
      "Originally engineered for client production; standalone deployment showcase preserved live on Vercel.",
    architectureHighlights: [
      "Several languages and currencies in one store",
      "A basket that updates the moment you tap",
      "Separate access for managers and warehouse staff",
    ],
    isNDA: false,
    demoUrl: "https://shophub-orpin.vercel.app/",
    image: "/projects/aura-arq-preview.webp",
  },
  {
    id: "pingly",
    summary: "Team chat that keeps your messages when the connection drops.",
    title: "Pingly Messenger",
    domain: "Custom Software",
    status: "live",
    warningNotice:
      "Pingly is offline right now because of a server problem, so there is no live link to try.",
    problem:
      "Most chat apps assume you're always online. When the signal goes, messages get stuck or lost.",
    solution:
      "A messaging app that stores messages on your device first and sends them when you're back online.",
    technology: ["Realtime Sockets", "WebRTC", "React", "Node.js", "Redis"],
    outcome:
      "It ran live until a server problem took it offline. We're working on bringing it back.",
    metrics: [
      { label: "Availability", value: "Degraded" },
      { label: "Socket Latency", value: "<45ms" },
      { label: "Sync Engine", value: "Local-First" },
    ],
    architectureHighlights: [
      "Messages wait safely while you're offline",
      "See who's online and who's typing",
      "Messages are encrypted",
    ],
    isNDA: false,
    demoUrl: "https://pingly-d3dss.sevalla.app/",
    image: "/projects/pingly-preview.webp",
  },

  // 4. Confidential & Compliance NDA Projects (Sanitized Enterprise Delivery) - Pending case studies/materials
  /*
  {
    id: "workforce-tracking",
    title: "Field Workforce & Telematics",
    client: "Enterprise Equipment Provider (Sanitized)",
    domain: "Enterprise Systems",
    status: "nda",
    problem:
      "A commercial equipment corporation needed live telemetry visibility into technician dispatch, safety compliance, and equipment servicing.",
    solution:
      "GPS-driven field technician mobile tracking paired with a high-throughput manager and admin operations console.",
    technology: ["Mobile Telematics", "GPS Streaming", "Web Dashboard", "PostGIS", "AWS"],
    outcome: "Orchestrated 400+ active field technicians daily with automated route dispatch and geofencing.",
    confidentialityNotice:
      "Delivered under strict enterprise NDA. Client trademarks and proprietary infrastructure sanitized.",
    architectureHighlights: [
      "Geofence event streaming with sub-second dispatcher alerts",
      "Low-power mobile background telemetry sync algorithms",
      "Encrypted audit log pipeline meeting enterprise compliance standards",
    ],
    isNDA: true,
  },
  {
    id: "order-operations",
    title: "Industrial Order & Inventory Hub",
    client: "Heavy Machinery Manufacturer (Sanitized)",
    domain: "Enterprise Systems",
    status: "nda",
    problem:
      "A machinery manufacturing business needed unified inventory visibility and automated order routing across regional assembly plants.",
    solution:
      "An inventory and order management platform tailored to complex manufacturing supply chains and parts reconciliation.",
    technology: ["Enterprise Web", "Inventory Routing", "PostgreSQL", "Role-Based Access", "Docker"],
    outcome: "Consolidated 12,000+ SKU inventory tracking with automated parts procurement workflows.",
    confidentialityNotice:
      "Delivered under enterprise NDA. Operational schematics available under consultation.",
    architectureHighlights: [
      "Atomic transaction guarantees across multi-warehouse transfers",
      "Automated reorder point algorithms with supplier webhook triggers",
      "Fine-grained role-based access control (RBAC)",
    ],
    isNDA: true,
  },
  {
    id: "factory-management",
    title: "Automated Factory Operations Console",
    client: "Precision Manufacturing Plant (Sanitized)",
    domain: "Enterprise Systems",
    status: "nda",
    problem:
      "A precision manufacturing plant required confidential operational tooling with real-time PLC telemetry and downtime diagnostics.",
    solution:
      "A real-time plant operations dashboard consolidating PLC telemetry, defect rates, and technician shifts with minimal disclosable detail.",
    technology: ["Industrial IoT", "WebSockets", "Dashboard UI", "Time-Series DB", "Grafana"],
    outcome: "Delivered unified telemetry across 6 production lines with automated stoppage alerts.",
    confidentialityNotice:
      "Delivered under strict enterprise NDA. Factory identities and hardware specifics sanitized.",
    architectureHighlights: [
      "Sub-second PLC sensor stream ingestion and threshold alerts",
      "Automated shift handover diagnostic reports",
      "Air-gapped on-premises fallback deployment capability",
    ],
    isNDA: true,
  },
  */
];
