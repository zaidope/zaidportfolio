export type ProjectCategory = "PRODUCT" | "PROTOTYPE" | "RESEARCH" | "ML SYSTEM";

export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  category: ProjectCategory;
  accentColor: string;
  tagline: string;
  imageSrc: string;
  summary: string;
  problemStatement: string;
  technicalApproach: string;
  architectureSummary: string;
  stack: string[];
  highlights: string[];
  githubUrl: string;
  demoLabel: string;
  visualType: "foodmatch" | "civifix" | "edurah" | "rag" | "rul" | "recsys";
}

export interface ArchitectureNode {
  id: string;
  label: string;
  shortLabel: string;
  position: [number, number, number];
  description: string;
  pipelineRole: string;
  technologies: string[];
  relatedProjects: string[];
  connections: string[];
}

export interface SkillItem {
  name: string;
  depthTag: string;
  appliedIn: string;
  detail: string;
}

export interface SkillGroup {
  category: string;
  code: string;
  description: string;
  items: SkillItem[];
}

export interface ExperienceItem {
  id: string;
  code: string;
  role: string;
  organization: string;
  period: string;
  impactMetric: string;
  summary: string;
  stack: string[];
}

export interface TimelineEntry {
  id: string;
  period: string;
  type: ProjectCategory | "EXPERIENCE" | "EDUCATION";
  title: string;
  subtitle: string;
  description: string;
  tags: string[];
}

export const SITE_CONFIG = {
  brand: "ZAID.",
  fullName: "Zaid Azeemulla",
  location: "Bengaluru, India",
  headline: "ENGINEERING IDEAS INTO REALITY.",
  subheadline: "Software Engineer at Capgemini. Product Builder. AI & Systems Researcher.",
  aboutHeadline: "BUILDING SYSTEMS. SOLVING PROBLEMS.",
  aboutBio:
    "Software Engineer at Capgemini building AI-powered employee support tooling, with a background in Python, FastAPI, LangGraph, and production automation. Previously engineered a Playwright-based CRM automation system with persistent job queues at Trifid Media.",
  aboutSecondary:
    "B.E. in Computer Science & Engineering from NITTE Meenakshi Institute of Technology and author of an accepted IEEE ICONAT 2026 conference paper investigating RAG vs. long-context prompting under quantized LLM inference.",
  contactHeadline: "LET'S BUILD SOMETHING EXTRAORDINARY.",
  education: {
    institution: "NITTE Meenakshi Institute of Technology, Bengaluru",
    degree: "B.E. in Computer Science and Engineering",
    period: "2022 – 2026",
  },
  links: {
    github: "https://github.com/zaidope",
    linkedin: "https://www.linkedin.com/in/zaid-azeemulla/",
    email: "mailto:zaidazeemulla1@gmail.com",
    resume: "/Zaid_Resume_dec.pdf",
  },
};

export const EXPERIENCE: ExperienceItem[] = [
  {
    id: "capgemini",
    code: "01 // ENTERPRISE AI",
    role: "Software Engineer",
    organization: "Capgemini",
    period: "SEP 2026 – PRESENT",
    impactMetric: "ENTERPRISE AI SUPPORT TOOLING",
    summary:
      "Contributing to Capgemini Buddy Bot—an AI-powered employee support assistant automating routine IT and employee service resolution through conversational workflows.",
    stack: ["AI/LLMs", "Agentic AI", "LangGraph", "Python", "FastAPI"],
  },
  {
    id: "trifid",
    code: "02 // AUTOMATION ENGINE",
    role: "Automation Engineer",
    organization: "Trifid Media",
    period: "JUN 2026 – SEP 2026",
    impactMetric: "FAULT-TOLERANT JOB QUEUES",
    summary:
      "Engineered end-to-end CRM and outreach automation powered by Node.js, Express, and Playwright with persistent job queues, live progress tracking, and Windows deployment.",
    stack: ["Node.js", "Express", "Playwright", "Job Queues"],
  },
  {
    id: "nmit",
    code: "03 // FOUNDATION",
    role: "B.E. Computer Science",
    organization: "NMIT Bengaluru",
    period: "2022 – 2026",
    impactMetric: "IEEE ICONAT 2026 ACCEPTED PAPER",
    summary:
      "Completed B.E. in Computer Science & Engineering while authoring accepted IEEE ICONAT 2026 research benchmarking quantized RAG vs. long-context LLM inference.",
    stack: ["PyTorch", "FAISS", "Transformers", "SQL"],
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: "foodmatch",
    index: "01",
    title: "FOODMATCH",
    subtitle: "Collaborative Restaurant Discovery & Group Matching",
    category: "PRODUCT",
    accentColor: "#ef4444",
    tagline: "SWIPE // VOTE // DISCOVER // SUMMARIZE",
    imageSrc: "/projects/foodmatch.jpg",
    summary:
      "A restaurant discovery and social matching platform combining Tinder-style swipe mechanics with group voting, location-based cuisine exploration, and food-vlogger reel summarization.",
    problemStatement:
      "Group dining decisions consistently stall across fragmented maps, scattered reviews, and uncoordinated dining preferences.",
    technicalApproach:
      "Engineered collaborative matching rooms where participants swipe independently, converge via group voting, filter by location and cuisine, and digest food-vlogger reels through AI summarization.",
    architectureSummary:
      "Interactive Swipe UI (Next.js) -> Session & Voting API (FastAPI) -> Location & Cuisine Filtering (PostgreSQL) -> Reel Summarization Pipeline (Python / LLMs).",
    stack: ["Next.js", "TypeScript", "FastAPI", "PostgreSQL", "Python", "LLMs"],
    highlights: [
      "Tinder-style restaurant discovery & collaborative matching",
      "Group voting rooms & location-based cuisine exploration",
      "Food-vlogger reel sharing & AI summarization",
    ],
    githubUrl: "https://github.com/zaidope",
    demoLabel: "COLLABORATIVE MATCHING ENGINE",
    visualType: "foodmatch",
  },
  {
    id: "rag-vs-long-context",
    index: "02",
    title: "RAG VS LONG-CONTEXT",
    subtitle: "Accepted IEEE Paper — ICONAT 2026",
    category: "RESEARCH",
    accentColor: "#38bdf8",
    tagline: "ICONAT 2026 // QWEN2.5-3B-INSTRUCT // 4-BIT & 8-BIT",
    imageSrc: "/projects/rag-research.jpg",
    summary:
      "Accepted IEEE conference paper at ICONAT 2026 (co-authored with Chaitra Nayak J) evaluating efficiency trade-offs between Retrieval Augmented Generation and long-context prompting using Qwen2.5-3B-Instruct under 4-bit and 8-bit quantization across 10k/20k/30k-character contexts.",
    problemStatement:
      "Under quantized GPU-constrained LLM inference, practitioners lack empirical data comparing Sentence Transformer + FAISS RAG pipelines against full long-context prompting across context lengths.",
    technicalApproach:
      "Benchmarked Qwen2.5-3B-Instruct under 4-bit and 8-bit quantization across 10k, 20k, and 30k character contexts, measuring answer quality, inference latency, and peak GPU memory consumption.",
    architectureSummary:
      "10k/20k/30k Context Corpus -> Dual Path: [Sentence Transformers + FAISS Retrieval] vs [Long-Context Prompt] -> Qwen2.5-3B-Instruct (4-bit / 8-bit Quantized) -> Quality, Latency & Peak VRAM Analysis.",
    stack: ["Python", "PyTorch", "FAISS", "Sentence Transformers", "Quantization", "LLMs"],
    highlights: [
      "Accepted IEEE Conference Paper — ICONAT 2026",
      "Qwen2.5-3B-Instruct evaluated under 4-bit & 8-bit quantization",
      "Measured answer quality, latency & peak GPU memory across 10k/20k/30k contexts",
    ],
    githubUrl: "https://github.com/zaidope",
    demoLabel: "ICONAT 2026 IEEE RESEARCH",
    visualType: "rag",
  },
  {
    id: "civifix",
    index: "03",
    title: "CIVIFIX",
    subtitle: "AI-Assisted Civic Grievance & Geospatial Prototype (Dec 2025)",
    category: "PROTOTYPE",
    accentColor: "#f97316",
    tagline: "VISION // GEOSPATIAL // SEVERITY // ACCOUNTABILITY",
    imageSrc: "/projects/civifix.jpg",
    summary:
      "A civic-grievance prototype built in December 2025 accepting GPS-tagged issue images for infrastructure reporting, featuring PyTorch workflows for issue classification and severity estimation.",
    problemStatement:
      "Civic complaint pipelines rely on manual triage, delaying infrastructure issue classification, severity prioritization, and spatial visibility.",
    technicalApproach:
      "Paired GPS-tagged image ingestion in FastAPI and PostgreSQL with PyTorch computer vision workflows covering preprocessing, feature engineering, issue classification, and severity estimation.",
    architectureSummary:
      "GPS-Tagged Image Upload -> FastAPI Ingestion -> PyTorch Classification & Severity Estimation -> PostgreSQL Spatial Store -> Accountability Views.",
    stack: ["Python", "FastAPI", "PostgreSQL", "PyTorch", "Computer Vision"],
    highlights: [
      "GPS-tagged image submissions for infrastructure reporting",
      "PyTorch issue classification & severity estimation",
      "Geospatial hotspot analysis & accountability triage",
    ],
    githubUrl: "https://github.com/zaidope",
    demoLabel: "GEOSPATIAL VISION PROTOTYPE",
    visualType: "civifix",
  },
  {
    id: "edurah",
    index: "04",
    title: "EDURAH",
    subtitle: "Multi-Role Education & Assessment Platform",
    category: "PRODUCT",
    accentColor: "#10b981",
    tagline: "ROLES // ASSESSMENTS // TELEMETRY // AI LEARNING",
    imageSrc: "/projects/edurah.jpg",
    summary:
      "An education platform supporting student, teacher, and administrator roles with course access management, progress tracking, PDF-based assessments, and AI-assisted learning.",
    problemStatement:
      "Learning platforms often fragment role permissions, static PDF testing, and personalized student support across disconnected tools.",
    technicalApproach:
      "Designed a unified role-based system separating student, teacher, and administrator workflows alongside structured PDF assessment pipelines and AI-guided study features.",
    architectureSummary:
      "Role-Scoped Frontend (Next.js / TypeScript) -> REST API Gateway -> PostgreSQL Access & Progress Store -> PDF Assessment & AI Study Layer.",
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "PostgreSQL", "REST APIs", "LLMs"],
    highlights: [
      "Student, teacher, and administrator role separation",
      "Course access management & progress tracking",
      "PDF-based assessments & AI-assisted learning",
    ],
    githubUrl: "https://github.com/zaidope",
    demoLabel: "ROLE-BASED LEARNING PLATFORM",
    visualType: "edurah",
  },
  {
    id: "predictive-maintenance",
    index: "05",
    title: "PREDICTIVE MAINTENANCE",
    subtitle: "Remaining Useful Life (RUL) Forecasting (Apr 2026)",
    category: "ML SYSTEM",
    accentColor: "#f59e0b",
    tagline: "NASA C-MAPSS // TIME-SERIES // MAE & RMSE",
    imageSrc: "/projects/predictive-maintenance.jpg",
    summary:
      "A reproducible ML pipeline estimating turbofan engine remaining useful life (RUL) using the public NASA C-MAPSS dataset with rolling statistics, sensor trends, and degradation indicators.",
    problemStatement:
      "Unplanned jet-engine maintenance drives steep downtime and cost, while static inspection schedules replace healthy components prematurely.",
    technicalApproach:
      "Performed data cleaning, exploratory analysis, and feature engineering over multivariate sensor streams (rolling statistics, trend slopes, and degradation indicators), then evaluated holdout performance using MAE and RMSE with error analysis.",
    architectureSummary:
      "NASA C-MAPSS Sensor Streams -> Cleaning & EDA -> Rolling Statistics & Degradation Features -> Regression / ML Models -> Holdout MAE & RMSE Evaluation -> Maintenance Prioritization.",
    stack: ["Python", "Pandas", "NumPy", "Scikit-learn", "SQL", "Matplotlib", "Seaborn"],
    highlights: [
      "Public NASA C-MAPSS turbofan engine dataset",
      "Rolling statistics, sensor trends & degradation features",
      "Holdout evaluation with MAE, RMSE & error analysis",
    ],
    githubUrl: "https://github.com/zaidope",
    demoLabel: "TURBOFAN RUL PIPELINE",
    visualType: "rul",
  },
  {
    id: "product-recommendation",
    index: "06",
    title: "PRODUCT RECSYS",
    subtitle: "Transaction-Based Recommendation System (Jun 2025)",
    category: "ML SYSTEM",
    accentColor: "#a855f7",
    tagline: "UCI ONLINE RETAIL // TOP-K // SQL ANALYTICS",
    imageSrc: "/projects/product-recsys.jpg",
    summary:
      "A top-K personalized product recommendation pipeline built on the public UCI Online Retail dataset, combining transaction cleaning, SQL demand analytics, and a React.js interface.",
    problemStatement:
      "Raw retail transaction logs contain cancellations, duplicates, returns, and missing IDs that distort co-purchase signals and degrade product suggestions.",
    technicalApproach:
      "Cleaned anomalous records (duplicates, cancellations, returns, missing IDs, invalid values), used SQL to analyze purchase patterns and product demand, and served top-K recommendations to a React.js frontend.",
    architectureSummary:
      "UCI Online Retail Logs -> Record Cleaning (Python / Pandas) -> SQL Demand & Pattern Analysis -> Top-K Recommendation Engine (Scikit-learn) -> React.js Interface.",
    stack: ["React.js", "Python", "Pandas", "NumPy", "Scikit-learn", "SQL", "Matplotlib"],
    highlights: [
      "Top-K personalized recommendations on UCI Online Retail",
      "Full data hygiene: duplicates, cancellations & returns",
      "SQL purchase pattern & product demand analysis",
    ],
    githubUrl: "https://github.com/zaidope",
    demoLabel: "TOP-K RECOMMENDATION ENGINE",
    visualType: "recsys",
  },
];

export const ARCHITECTURE_NODES: ArchitectureNode[] = [
  {
    id: "ai",
    label: "AI, Agentic Workflows & Tooling",
    shortLabel: "AGENTIC AI",
    position: [0, 1.75, 0.2],
    pipelineRole: "ORCHESTRATION -> TOOL CALLS -> SELF-SERVICE RESOLUTION",
    description:
      "Designing multi-step agentic workflows, tool-calling protocols, and conversational enterprise support assistants.",
    technologies: [
      "LLMs",
      "LangGraph",
      "Agentic AI",
      "MCP (Model Context Protocol)",
      "NLP",
      "OCR",
    ],
    relatedProjects: ["Capgemini Buddy Bot", "FoodMatch", "Edurah"],
    connections: ["retrieval", "backend", "product", "ml"],
  },
  {
    id: "retrieval",
    label: "RAG, Embeddings & Quantization",
    shortLabel: "RAG / QUANT",
    position: [1.95, 1.05, 0.7],
    pipelineRole: "CHUNKING -> EMBEDDINGS -> FAISS INDEX -> QUANTIZED LLM",
    description:
      "Dense semantic indexing and low-bit quantized inference benchmarking across 10k/20k/30k contexts.",
    technologies: [
      "RAG",
      "FAISS",
      "Sentence Transformers",
      "4-bit / 8-bit Quantization",
      "Qwen2.5-3B-Instruct",
    ],
    relatedProjects: ["ICONAT 2026 Research", "AI Study Workflows"],
    connections: ["ai", "ml", "research"],
  },
  {
    id: "ml",
    label: "Deep Learning & Predictive ML",
    shortLabel: "DEEP ML",
    position: [-1.85, 1.15, 0.4],
    pipelineRole: "CLEANING -> FEATURE ENGINEERING -> MODEL EVALUATION",
    description:
      "Sequence modeling, neural networks, gradient boosting, and reproducible tabular/time-series ML pipelines.",
    technologies: [
      "PyTorch",
      "Transformers",
      "TensorFlow",
      "Keras",
      "Scikit-learn",
      "XGBoost",
      "CNN",
      "RNN",
      "PySpark",
      "Pandas",
      "NumPy",
    ],
    relatedProjects: ["NASA C-MAPSS RUL", "Product RecSys", "CiviFix"],
    connections: ["ai", "retrieval", "cv", "backend"],
  },
  {
    id: "cv",
    label: "Computer Vision & Spatial Media",
    shortLabel: "VISION / OCR",
    position: [-2.4, -0.45, -0.6],
    pipelineRole: "IMAGE / VIDEO INGEST -> DETECTION & SEVERITY -> WARP",
    description:
      "Field-image defect classification, severity estimation, and OCR document extraction.",
    technologies: [
      "Computer Vision",
      "PyTorch",
      "OCR",
      "CNN",
      "Feature Engineering",
    ],
    relatedProjects: ["CiviFix"],
    connections: ["ml", "geospatial", "research"],
  },
  {
    id: "backend",
    label: "Backend, APIs & Databases",
    shortLabel: "BACKEND",
    position: [2.35, -0.35, -0.7],
    pipelineRole: "API GATEWAY -> VALIDATION -> RELATIONAL & SPATIAL DB",
    description:
      "Async REST APIs, relational data modeling, authentication layers, and containerized service deployment.",
    technologies: [
      "Python",
      "FastAPI",
      "REST APIs",
      "PostgreSQL",
      "MySQL",
      "Supabase",
      "Docker",
      "Postman",
    ],
    relatedProjects: ["CiviFix", "FoodMatch", "Edurah"],
    connections: ["ai", "automation", "geospatial", "product"],
  },
  {
    id: "automation",
    label: "Browser & Pipeline Automation",
    shortLabel: "AUTOMATION",
    position: [1.55, -1.6, 0.7],
    pipelineRole: "PERSISTENT QUEUE -> PLAYWRIGHT WORKER -> LIVE TRACKING",
    description:
      "Fault-tolerant browser automation, CRM data pipelines, persistent job queues, and packaged deployments.",
    technologies: [
      "Node.js",
      "Express",
      "Playwright",
      "Persistent Job Queues",
      "Git",
      "GitHub",
    ],
    relatedProjects: ["Trifid Media CRM Automation"],
    connections: ["backend", "product"],
  },
  {
    id: "geospatial",
    label: "Geospatial Systems",
    shortLabel: "GEOSPATIAL",
    position: [-1.45, -1.65, 0.8],
    pipelineRole: "GPS TELEMETRY -> SPATIAL CLUSTERING -> HOTSPOT VIEW",
    description:
      "GPS-tagged submissions, spatial hotspot clustering, and proximity-based location queries.",
    technologies: ["PostgreSQL", "GPS Telemetry", "Spatial Clustering", "Location Filtering"],
    relatedProjects: ["CiviFix", "FoodMatch"],
    connections: ["backend", "cv", "product"],
  },
  {
    id: "product",
    label: "Product Engineering & Research",
    shortLabel: "PRODUCT UI",
    position: [0, -0.15, 2.25],
    pipelineRole: "INTERFACE -> INTERACTION -> REAL-TIME VISUALS",
    description:
      "Interactive TypeScript & Next.js interfaces uniting AI backends with clean, tactile product experiences.",
    technologies: ["React", "Next.js", "TypeScript", "Tailwind CSS", "Three.js"],
    relatedProjects: ["FoodMatch", "Edurah", "Product Recommendation"],
    connections: ["ai", "backend", "automation", "geospatial"],
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    category: "AI / LLMs",
    code: "01 // INTELLIGENCE",
    description: "Retrieval pipelines, quantized inference, and agentic enterprise tooling.",
    items: [
      {
        name: "RAG & FAISS",
        depthTag: "BENCHMARKED // IEEE",
        appliedIn: "ICONAT 2026 Research",
        detail: "Built Sentence Transformer + FAISS dense retrieval and benchmarked it against 10k–30k long-context prompting.",
      },
      {
        name: "Quantized LLMs",
        depthTag: "4-BIT & 8-BIT",
        appliedIn: "Qwen2.5-3B-Instruct",
        detail: "Measured answer quality, latency, and peak GPU VRAM across 4-bit and 8-bit quantized inference regimes.",
      },
      {
        name: "Agentic AI & LangGraph",
        depthTag: "ENTERPRISE WORKFLOWS",
        appliedIn: "Capgemini Buddy Bot",
        detail: "Optimized conversational workflows and self-service resolution targeting reduced repetitive support tickets.",
      },
      {
        name: "PyTorch & Vision",
        depthTag: "CLASSIFICATION + SEVERITY",
        appliedIn: "CiviFix & Research",
        detail: "Implemented image preprocessing, defect classification, severity estimation, and neural modeling workflows.",
      },
      {
        name: "MCP, Transformers & OCR",
        depthTag: "TOOLING & PARSING",
        appliedIn: "AI Tooling & Edurah",
        detail: "Structured model-context tool integrations, transformer pipelines, and PDF/document parsing workflows.",
      },
    ],
  },
  {
    category: "BACKEND & AUTOMATION",
    code: "02 // INFRASTRUCTURE",
    description: "Fault-tolerant APIs, persistent job queues, and relational/geospatial persistence.",
    items: [
      {
        name: "Python & FastAPI",
        depthTag: "ASYNC SERVICES",
        appliedIn: "CiviFix & FoodMatch",
        detail: "Architected REST APIs handling GPS-tagged image ingestion, matching rooms, and ML inference endpoints.",
      },
      {
        name: "Node.js & Playwright",
        depthTag: "PERSISTENT JOB QUEUES",
        appliedIn: "Trifid Media CRM",
        detail: "Engineered end-to-end browser outreach automation with persistent queues, live tracking, and Windows packaging.",
      },
      {
        name: "PostgreSQL, MySQL & Supabase",
        depthTag: "RELATIONAL + SPATIAL",
        appliedIn: "CiviFix, Edurah, FoodMatch",
        detail: "Modeled multi-role access schemas, geospatial hotspot queries, and transactional analytics.",
      },
      {
        name: "Docker, Git & Postman",
        depthTag: "REPRODUCIBLE SYSTEMS",
        appliedIn: "Full-Stack Deployment",
        detail: "Containerized backend services with structured contracts and verified REST API suites.",
      },
    ],
  },
  {
    category: "ML & DATA ENGINEERING",
    code: "03 // ANALYTICS",
    description: "Time-series degradation modeling, recommendation pipelines, and SQL analytics.",
    items: [
      {
        name: "Scikit-learn & XGBoost",
        depthTag: "NASA C-MAPSS RUL",
        appliedIn: "Predictive Maintenance",
        detail: "Built reproducible turbofan Remaining Useful Life forecasting evaluated on holdout sets with MAE and RMSE.",
      },
      {
        name: "Pandas, NumPy & PySpark",
        depthTag: "FEATURE ENGINEERING",
        appliedIn: "RUL & UCI Retail",
        detail: "Engineered rolling sensor trends, degradation indicators, and large-scale record cleaning pipelines.",
      },
      {
        name: "SQL, TensorFlow & Keras",
        depthTag: "DEMAND & MODELING",
        appliedIn: "Top-K RecSys",
        detail: "Analyzed historical transaction demand via SQL and built top-K personalized recommendation pipelines.",
      },
    ],
  },
  {
    category: "FRONTEND & LANGUAGES",
    code: "04 // INTERFACE",
    description: "High-craft web interfaces backed by strong multi-language CS fundamentals.",
    items: [
      {
        name: "React & Next.js",
        depthTag: "APP ROUTER + 3D",
        appliedIn: "Edurah, FoodMatch, Lab",
        detail: "Built role-based learning platforms, collaborative matching flows, and interactive WebGL experiences.",
      },
      {
        name: "TypeScript & Tailwind",
        depthTag: "TYPE-SAFE UI",
        appliedIn: "Production Web Apps",
        detail: "Strict component architectures, accessible modals, and responsive layouts across mobile and desktop.",
      },
      {
        name: "Python, C & Java",
        depthTag: "CS FOUNDATIONS",
        appliedIn: "B.E. CSE // NMIT",
        detail: "Strong systems and algorithmic grounding across Python, Java, C, SQL, and JavaScript.",
      },
    ],
  },
];

export const TIMELINE_ENTRIES: TimelineEntry[] = [
  {
    id: "tl-capgemini",
    period: "SEP 2026 – PRESENT",
    type: "EXPERIENCE",
    title: "Software Engineer @ Capgemini",
    subtitle: "Capgemini Buddy Bot // AI Support",
    description:
      "Contributing to AI-powered employee support tooling automating routine IT and employee service resolution.",
    tags: ["AI/LLMs", "LangGraph", "Conversational AI"],
  },
  {
    id: "tl-trifid",
    period: "JUN 2026 – SEP 2026",
    type: "EXPERIENCE",
    title: "Automation Engineer @ Trifid Media",
    subtitle: "Playwright CRM & Job Queues",
    description:
      "Engineered end-to-end CRM outreach automation with Node.js, Express, Playwright, persistent queues, and Windows packaging.",
    tags: ["Node.js", "Express", "Playwright"],
  },
  {
    id: "tl-rul",
    period: "APRIL 2026",
    type: "RESEARCH",
    title: "Predictive Maintenance (RUL)",
    subtitle: "NASA C-MAPSS Turbofan Forecasting",
    description:
      "Built reproducible ML pipeline with rolling sensor features and error analysis (MAE/RMSE) for remaining useful life forecasting.",
    tags: ["Scikit-learn", "Pandas", "SQL"],
  },
  {
    id: "tl-iconat",
    period: "2026 // ACCEPTED",
    type: "RESEARCH",
    title: "ICONAT 2026 IEEE Paper",
    subtitle: "RAG vs Long-Context Quantized LLMs",
    description:
      "Accepted IEEE paper evaluating Qwen2.5-3B-Instruct (4-bit & 8-bit) across 10k/20k/30k contexts with Sentence Transformers and FAISS.",
    tags: ["IEEE ICONAT 2026", "FAISS", "Quantization"],
  },
  {
    id: "tl-civifix",
    period: "DEC 2025",
    type: "PROTOTYPE",
    title: "CiviFix Grievance Prototype",
    subtitle: "PyTorch + FastAPI + GPS",
    description:
      "Civic issue reporting prototype with GPS-tagged imagery, PyTorch defect classification, and severity estimation.",
    tags: ["PyTorch", "FastAPI", "PostgreSQL"],
  },
  {
    id: "tl-recsys",
    period: "JUNE 2025",
    type: "PRODUCT",
    title: "Product Recommendation System",
    subtitle: "UCI Online Retail Pipeline",
    description:
      "Top-K personalized product recommendation engine with SQL demand analytics and React interface.",
    tags: ["React.js", "Python", "SQL", "Scikit-learn"],
  },
];
