// ─────────────────────────────────────────────────────────────
//  ALL YOUR CONTENT LIVES HERE. Edit this file, not the components.
//  Rule: never put a number here you can't defend in an interview.
//  Anything still in [brackets] is a placeholder — replace or delete it.
//  Links that still contain [brackets] are hidden on the site until you fill them in.
//  Source: public/resume.pdf.
// ─────────────────────────────────────────────────────────────

export const profile = {
  name: "Patali Tennakoon",
  shortName: "Patali",
  role: "Data Science undergraduate",
  tagline: "Curious by nature. A builder by habit. Always learning something new.",
  bio: "I'm a Data Science undergraduate at SLIIT with an interest in machine learning, statistics, data engineering, and AI-powered applications. I enjoy exploring new technologies, figuring out how things work, and turning what I learn into something tangible. There's always something new I want to learn, experiment with, or build.",
  location: "All rights reserved",
  openTo: "A project, an interesting idea, or just want to connect? I'm always happy to hear from people, exchange ideas, and explore new possibilities.",
  email: "patalitennakoon@gmail.com",
  links: {
    github: "https://github.com/patali-ten",
    linkedin: "https://www.linkedin.com/in/patalitennakoon/",
    medium: "https://medium.com/@patalitennakoon",
  },
  resume: "/resume.pdf",
};

// how the site describes itself to search engines and link previews (LinkedIn, WhatsApp, X)
export const site = {
  url: "https://patali-tennakoon.vercel.app",
  description: "Patali Tennakoon, Data Science undergraduate at SLIIT, Sri Lanka. Projects in machine learning, data engineering, BI and AI-powered applications.",
  previewLine: "Data Science undergraduate · SLIIT", // the line under the name on the preview image
};

// the contact form's words. It sends through Web3Forms (key: NEXT_PUBLIC_WEB3FORMS_KEY in .env.local and on Vercel).
// {name} is filled in with the sender's name.
export const contactForm = {
  labels: { name: "Your name", email: "Your email", message: "Message" },
  send: "Send message",
  sending: "Sending…",
  subject: "New portfolio message from {name}",
  fromName: "Portfolio contact form",
  missing: { name: "Please enter your name.", email: "Please enter your email address.", emailBad: "Please enter a valid email address, like name@example.com.", message: "Please write a message." },
  success: "Thanks! Your message is on its way. I'll reply to you by email.",
  error: "Something went wrong. Please email me at", // followed by profile.email as a link
};

export type Metric = {
  name: string;
  value: number | null;    // null = not measured yet → shown as a placeholder, never a made-up number
  display?: string;        // how to print the value, e.g. "$3.0bn" or "8 / 8" (defaults to value + unit)
  unit?: string;
};

export type Project = {
  id: string;
  title: string;
  short?: string; // short name used where skills link to the project
  description: string; // what it is, in two short sentences (shown on the card)
  tags: string[]; // ids from workFilters below: which filter chips show this project
  approach: string[];
  metric: Metric;
  stack: string[];
  image?: string; // e.g. "/projects/churn.webp" in public/projects (shown at the top of the card)
  imageFit?: "cover" | "contain"; // "cover" (default) fills the box, best for screenshots; "contain" shows the whole chart
  links: { repo?: string; demo?: string };
};

// The filter chips above Selected work. A project shows under every chip whose id is in its tags.
export const workFilters: { id: string; label: string }[] = [
  { id: "ai", label: "AI & agents" },
  { id: "ml", label: "Machine learning" },
  { id: "bi", label: "Data analytics & BI" },
  { id: "web", label: "Full-stack apps" },
];

// Order: end-to-end first, then classic ML, then statistics / BI.
export const projects: Project[] = [
  {
    id: "careeriq",
    title: "CareerIQ: AI Career Intelligence Assistant",
    short: "CareerIQ",
    description: "An AI career assistant that compares your CV with a job description through a 6-agent CrewAI pipeline. One request returns a match score, skill gaps, a learning roadmap, a cover-letter PDF and a voice mock interview.",
    tags: ["ai", "web"],
    approach: [
      "6-agent CrewAI pipeline on Gemini behind one FastAPI endpoint",
      "RAG over ChromaDB with Gemini embeddings for learning-resource recommendations",
      "Cover-letter agent with PDF export (ReportLab)",
      "Voice-enabled mock-interview coach with scoring, on a React + Tailwind front end",
    ],
    metric: {
      name: "Median latency",
      value: 30.6,
      unit: " s",
    },
    stack: ["Python", "CrewAI", "Gemini", "ChromaDB", "FastAPI", "React", "Tailwind", "ReportLab"],
    image: "/projects/careeriq.webp",
    links: { repo: "https://github.com/patali-ten/CareerIQ_AI-career-assistant" },
  },
  {
    id: "foodwise",
    title: "FoodWise AI: Multi-Agent Recipe & Nutrition Assistant",
    short: "FoodWise AI",
    description: "A multi-agent recipe and nutrition assistant. Ask in plain English, like \u201chigh-protein dinner under 500 calories, no dairy\u201d, and four agents return ranked recipes, each with a plain-language reason.",
    tags: ["ai", "web"],
    approach: [
      "My part: the orchestrator, the Recommendation Agent and the frontend",
      "FastAPI orchestrator routing async calls between the four agents through shared Pydantic schemas",
      "API-key authentication, input sanitisation and rate limiting",
      "Recommendation Agent that merges retrieval and review results and explains each pick in plain language",
      "Streamlit frontend with ranked recipe cards and full recipe pages",
      "Mock agents for independent testing; fixed a contract gap by adding raw_query",
    ],
    metric: {
      name: "Orchestrator tests passing",
      value: 8,
      display: "8 / 8",
    },
    stack: ["Python", "FastAPI", "Pydantic", "Streamlit", "Pytest"],
    image: "/projects/foodwise.webp",
    links: { repo: "https://github.com/patali-ten/foodwise-ai" },
  },
  {
    id: "smart-campus",
    title: "Smart Campus Operations Hub: Campus Booking & Maintenance Platform",
    short: "Smart Campus",
    description: "A role-based platform where students, staff, admins and technicians book campus facilities, report faults and track the fix. Booking with conflict checks, ticketing with image evidence and live notifications, behind Google sign-in and a dashboard for each role.",
    tags: ["web"],
    approach: [
      "Spring Boot REST API (controller, service, repository) on MySQL",
      "React + Vite + Tailwind front end with a dashboard for each role",
      "Google and email sign-in, JWT sessions and role-based access",
      "Bookings that block overlapping time slots",
      "Fault tickets with photos, technician assignment and comments",
      "Live notifications with per-category preferences",
      "Pull-request workflow with GitHub Actions CI",
    ],
    metric: { name: "modules, 3 user roles", value: 5 },
    stack: ["Java", "Spring Boot", "React", "MySQL", "Tailwind CSS"],
    image: "/projects/smart-campus.webp",
    links: { repo: "https://github.com/patali-ten/it3030-paf-2026-smart-campus-KND-08" },
  },
  {
    id: "airbnb",
    title: "Airbnb Price-Category Classification (NYC)",
    short: "Airbnb pricing",
    description: "Predicts whether an NYC Airbnb listing is Low, Medium or High priced from 58 listing features, with price kept out to avoid leakage. A group project where each of us built and tuned our own model: mine was the Decision Tree. The team went with the Random Forest, which scored highest.",
    tags: ["ml"],
    approach: [
      "Led the EDA setup (shape, types, duplicates, missing values) and removed identifier, empty and price-leakage columns",
      "Decision Tree with a stratified 80/20 split and GridSearchCV (5-fold, scored on macro F1, training data only)",
      "Compared one city-wide model with borough-specific ones: city-wide won in Manhattan (0.806 vs 0.796) and Brooklyn (0.755 vs 0.730); Queens went the other way (0.697 vs 0.713) but has only 741 test listings, so that gap is within noise",
      "Wrote the business story and report sections, and assembled the final report and presentation",
    ],
    metric: { name: "Macro F1, my Decision Tree", value: 0.776 },
    stack: ["Python", "scikit-learn", "Decision Tree", "GridSearchCV"],
    image: "/projects/airbnb.webp",
    imageFit: "contain",
    links: { repo: "https://github.com/patali-ten/Airbnb-price-classification" },
  },
  {
    id: "carsales-dw",
    title: "Car Sales Data Warehouse & BI Solution",
    short: "Car Sales BI",
    description: "An end-to-end data warehouse on SQL Server for 100,000 car sales: loaded with SSIS into a star schema, explored in an SSAS cube, and presented in 4 interactive Power BI dashboards.",
    tags: ["bi"],
    approach: [
      "ETL pipelines in SSIS into SQL Server",
      "SSAS cubes for OLAP: slice, dice, roll-up, drill-down and pivot",
      "4 interactive Power BI dashboards",
    ],
    metric: {
      name: "Sales analysed",
      value: 3.0,
      display: "$3.0bn",
    },
    stack: ["SQL Server", "SSIS", "SSAS", "Power BI"],
    image: "/projects/carsales-dw.webp",
    imageFit: "contain",
    links: { repo: "https://github.com/patali-ten/CarSales-DataWarehouse-BI" },
  },
  {
    id: "hr-attrition",
    title: "Employee Attrition Statistical Analysis",
    short: "HR attrition",
    description: "Analysed the IBM HR dataset (1,470 employees) with descriptive, inferential and predictive methods to find what drives attrition. Overtime, low engagement and low belonging came out on top.",
    tags: ["ml", "bi"],
    approach: [
      "Descriptive, inferential and predictive analysis",
      "Pearson correlation and t-tests (p < 0.001)",
      "Logistic regression to predict who leaves",
      "Overtime was the strongest driver: 30.5% of overtime workers left vs 10.4% of others (odds ×3.9). Each 1-point rise in engagement roughly halved the odds of leaving (OR 0.49); belonging (0.59) and job level (0.67) also lowered them",
    ],
    metric: {
      name: "AUC",
      value: 0.792,
    },
    stack: ["Jupyter", "Logistic regression", "Pandas","Matplotlib", "Numpy"],
    image: "/projects/hr-attrition.webp",
    imageFit: "contain",
    links: {
      repo: "https://github.com/patali-ten/IBM-HR-Belonging-Engagement-Analysis",
    },
  },
];

// The toolkit (skills, categories, where each was used) lives in content/skills.ts.

// "Journey so far" is split into tabs, in this order. experience, leadership and education list the timeline
// entries of that type; certifications lists `certifications`; highlights lists `achievements` (and `writing`, once filled).
// A tab with nothing in it is left out. In timeline and achievements, " · " in a detail splits it into bullet points.
export const journeyTabs = [
  { id: "experience", label: "Experience" },
  { id: "leadership", label: "Leadership & involvement" },
  { id: "education", label: "Education" },
  { id: "certifications", label: "Certifications" },
  { id: "highlights", label: "Highlights" },
] as const;

// role: line 1 of the heading; organisation: line 2, in plum; when: line 3. detail: the bullet points.
// logo: the organisation's logo in public/tools, shown in a small tile beside the entry (leave it out for none).
// shortLabel: the short name on its pill in the journey's time strip (defaults to the organisation).
// logoDark: a lighter version for dark mode. logoFill: the image is the whole tile (a full-bleed square, e.g. AIESEC's blue).
export const timeline: { when: string; role: string; organisation: string; shortLabel?: string; logo?: string; logoDark?: string; logoFill?: boolean; detail: string; type: "education" | "experience" | "leadership" }[] = [
  {
    when: "Dec 2026 - Present",
    role: "Solutions Engineer Intern",
    organisation: "Lanka Education and Research Network (LEARN)",
    shortLabel: "LEARN",
    logo: "/tools/learn-logo.png",
    logoDark: "/tools/learn-logo-dark.png",
    detail: "Analysing network and service usage data for Sri Lanka's national research and education network, and building reports and dashboards that turn it into insights for decision-making.",
    type: "experience",
  },
  {
    when: "Oct 2023 – Present",
    role: "BSc (Hons) in Information Technology, specialising in Data Science",
    organisation: "Sri Lanka Institute of Information Technology (SLIIT)",
    shortLabel: "BSc · SLIIT",
    logo: "/tools/sliit-crest.png",
    detail: "CGPA 3.72 · Modules: Machine Learning and Optimization Methods, Data Warehousing, Information Retrieval and Web Analytics, Massive Data Processing and Cloud Computing, Database Systems and Data-driven Applications",
    type: "education",
  },
  {
    when: "Mar 2025 – Jul 2026",
    role: "Manager, Outgoing Global Volunteering",
    organisation: "AIESEC in SLIIT Kandy Uni",
    shortLabel: "AIESEC",
    logo: "/tools/aiesec-tile.png",
    logoFill: true,
    detail: "Mentored students and led recruitment campaigns that raised student engagement and programme participation.",
    type: "leadership",
  },
  {
    when: "2020 – 2022",
    role: "GCE Advanced Level",
    organisation: "Mahamaya Girls' College, Kandy",
    shortLabel: "A/L · Mahamaya",
    logo: "/tools/mahamaya-crest.png",
    detail: "Physical Science stream · Member, Senior Science Society",
    type: "education",
  },
];

export const achievements: { title: string; detail: string; link?: string }[] = [
  { title: "Agentrix '26", detail: "12-hour all-island inter-university hackathon organized by the University of Ruhuna. Our team of 5 built a multi-agent app that helps tourists and finished in the top 10." },
  { title: "Innohack 2026", detail: "12-hour inter-university agentic-AI integration hackathon, SLIIT Kandy Uni." },
  { title: "Dean's List Awards ×4", detail: "SLIIT: Year 1 (both semesters), Year 2 Semester 1, Year 3 Semester 2" },
];

// Certifications & learning, the Certifications tab of the journey. status "in-progress" adds a small badge.
// icon: the issuer logo in public/tools (iconDark: a lighter one for dark mode). items: modules, one per line.
type Certification = {
  title: string;
  issuer: string;
  icon?: string;
  iconDark?: string;
  status?: "in-progress";
  items?: string[];
  link?: string;
};

export const certifications: Certification[] = [
  { title: "AWS SimuLearn: Cloud Practitioner", issuer: "AWS", icon: "/tools/amazonwebservices.svg", iconDark: "/tools/amazonwebservices-dark.svg", status: "in-progress" },
  { title: "Getting Started with AWS Cloud Essentials", issuer: "AWS", icon: "/tools/amazonwebservices.svg", iconDark: "/tools/amazonwebservices-dark.svg" },
  {
    title: "Microsoft Learn: Azure fundamentals modules",
    issuer: "Microsoft",
    icon: "/tools/azure.svg",
    items: ["Introduction to Azure virtual machines", "Configure virtual networks", "Add and size disks in Azure virtual machines"],
  },
  { title: "AI/ML Engineer (Stage 1)", issuer: "SLIIT", icon: "/tools/sliit-crest.png" },
  { title: "Python for Data Science, AI, and Development", issuer: "IBM", icon: "/tools/ibm.svg", iconDark: "/tools/ibm-dark.svg" },
  { title: "MongoDB Data Modeling Path v1", issuer: "MongoDB", icon: "/tools/mongodb.svg" },
];

export const writing: { title: string; link: string; blurb: string }[] = [
  // { title: "[Article title]", link: "https://medium.com/@patalitennakoon/[article]", blurb: "[One line]" },
];

/** true once a value has been filled in (no [placeholder] brackets left) */
// Tools shown as tiles orbiting the hero portrait. `skill` must match a skill name in content/skills.ts exactly:
// its backedBy list drives the "used in N projects" label and which project cards light up.
// `phone: true` keeps the tile on small screens (4 of them: there is no clear spot for more).
// iconDark: a lighter version of the logo for dark mode, when the official colours are too faint on dark tiles
export const orbit: { skill: string; label: string; icon: string; iconDark?: string; phone?: boolean }[] = [
  { skill: "Python", label: "Python", icon: "/tools/python.svg", phone: true },
  { skill: "SQL Server", label: "SQL Server", icon: "/tools/sqlserver.svg", phone: true },
  { skill: "FastAPI", label: "FastAPI", icon: "/tools/fastapi.svg", phone: true },
  { skill: "scikit-learn", label: "scikit-learn", icon: "/tools/scikitlearn.svg", phone: true },
  { skill: "Java", label: "Java", icon: "/tools/java.svg", iconDark: "/tools/java-dark.svg" },
  { skill: "Streamlit", label: "Streamlit", icon: "/tools/streamlit.svg" },
  { skill: "React", label: "React", icon: "/tools/react.svg" },
  { skill: "Power BI", label: "Power BI", icon: "/tools/powerbi.svg" },
];

export const isFilled = (v?: string) => !!v && !v.includes("[");
