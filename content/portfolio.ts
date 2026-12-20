// ─────────────────────────────────────────────────────────────
//  ALL YOUR CONTENT LIVES HERE. Edit this file, not the components.
//  Rule: never put a number here you can't defend in an interview.
//  Anything still in [brackets] is a placeholder — replace or delete it.
//  Links that still contain [brackets] are hidden on the site until you fill them in.
//  Sources: public/resume.pdf and source/cv-notes.docx.
// ─────────────────────────────────────────────────────────────

export const profile = {
  name: "Patali Tennakoon",
  shortName: "Patali",
  role: "Data Science undergraduate",
  tagline: "Curious by nature. A builder by habit. Always learning something new.",
  bio: "I'm a Data Science undergraduate at SLIIT, exploring the intersection of machine learning, statistics, data engineering, and AI-powered applications. I enjoy diving into unfamiliar technologies, figuring out how things work, and turning what I learn into something tangible.",
  location: "All rights reserved",
  openTo: "Got a project in mind, a messy dataset, or an idea you want to test? Let's build something.",
  email: "patalitennakoon@gmail.com",
  links: {
    github: "https://github.com/patali-ten",
    linkedin: "https://www.linkedin.com/in/patalitennakoon/",
    medium: "https://medium.com/@patalitennakoon",
  },
  resume: "/resume.pdf",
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
    metric: { name: "modules, 3 user roles, built by a team of 4", value: 5 },
    stack: ["Java", "Spring Boot", "React", "MySQL", "Tailwind CSS"],
    image: "/projects/smart-campus.webp",
    links: { repo: "https://github.com/patali-ten/it3030-paf-2026-smart-campus-KND-08" },
  },
  {
    id: "airbnb",
    title: "Airbnb Price-Category Classification (NYC)",
    short: "Airbnb pricing",
    description: "Predicts whether an NYC Airbnb listing is Low, Medium or High priced from 58 listing features, with price kept out to avoid leakage. The final tuned Random Forest reached 0.83 macro F1; the score below is my tuned Decision Tree.",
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

// Only skills a project (or a role) actually shows. backedBy = project ids above.
export const skills: { group: string; items: { name: string; backedBy?: string[] }[] }[] = [
  {
    group: "Languages & data",
    items: [
      { name: "Python", backedBy: ["careeriq", "foodwise", "airbnb", "carsales-dw"] },
      { name: "SQL / SQL Server", backedBy: ["carsales-dw"] },
      { name: "scikit-learn", backedBy: ["airbnb"] },
      { name: "Jupyter", backedBy: ["hr-attrition"] },
    ],
  },
  {
    group: "ML & statistics",
    items: [
      { name: "Classification & tuning (GridSearchCV)", backedBy: ["airbnb"] },
      { name: "Logistic regression", backedBy: ["hr-attrition"] },
      { name: "Hypothesis testing & correlation", backedBy: ["hr-attrition"] },
      { name: "Leakage prevention", backedBy: ["airbnb"] },
      { name: "Evaluation (macro F1, AUC, recall)", backedBy: ["airbnb", "hr-attrition"] },
    ],
  },
  {
    group: "LLM & agent apps",
    items: [
      { name: "CrewAI multi-agent pipelines", backedBy: ["careeriq"] },
      { name: "Gemini API & embeddings", backedBy: ["careeriq"] },
      { name: "RAG with ChromaDB", backedBy: ["careeriq"] },
      { name: "FastAPI", backedBy: ["careeriq", "foodwise"] },
      { name: "Pydantic & Pytest", backedBy: ["foodwise"] },
      { name: "Streamlit", backedBy: ["foodwise"] },
    ],
  },
  {
    group: "Web & backend",
    items: [
      { name: "Java", backedBy: ["smart-campus"] },
      { name: "Spring Boot (REST APIs)", backedBy: ["smart-campus"] },
      { name: "MySQL", backedBy: ["smart-campus"] },
      { name: "React + Tailwind", backedBy: ["careeriq", "smart-campus"] },
    ],
  },
  {
    group: "Data warehousing & BI",
    items: [
      { name: "SSIS (ETL)", backedBy: ["carsales-dw"] },
      { name: "SSAS / OLAP cubes", backedBy: ["carsales-dw"] },
      { name: "Dimensional modelling (surrogate keys, SCD Type 2)", backedBy: ["carsales-dw"] },
      { name: "Power BI", backedBy: ["carsales-dw"] },
    ],
  },
  {
    group: "Working with people",
    items: [
      { name: "Mentoring & leading campaigns (AIESEC)" },
      { name: "Hackathon teamwork (Agentrix '26 top 10)" },
    ],
  },
];

export const timeline: { when: string; what: string; where: string; detail: string; type: "education" | "experience" | "leadership" }[] = [
  {
    when: "Dec 2026 – Present",
    what: "Solutions Engineer Intern",
    where: "Lanka Education and Research Network (LEARN)",
    detail: "[One outcome, once you have one]",
    type: "experience",
  },
  {
    when: "2024 – Present",
    what: "BSc (Hons) in Information Technology, specialising in Data Science",
    where: "SLIIT, Kandy",
    detail: "CGPA 3.72 · Modules: Machine Learning and Optimization Methods, Data Warehousing, Information Retrieval and Web Analytics, Massive Data Processing and Cloud Computing, Database Systems and Data-driven Applications",
    type: "education",
  },
  {
    when: "Mar 2025 – Jul 2026",
    what: "Manager, Outgoing Global Volunteering",
    where: "AIESEC in SLIIT Kandy Uni",
    detail: "Mentored students and led recruitment campaigns that raised student engagement and programme participation.",
    type: "leadership",
  },
  {
    when: "2020 – 2022",
    what: "GCE Advanced Level, Physical Science stream",
    where: "Mahamaya Girls' College, Kandy",
    detail: "",
    type: "education",
  },
];

export const achievements: { title: string; detail: string; link?: string }[] = [
  { title: "Agentrix '26", detail: "12-hour all-island inter-university hackathon organized by the University of Ruhuna. Our team of 5 built a multi-agent app that helps tourists and ends up on the top 10 teams." },
  { title: "Innohack 2026", detail: "12-hour inter-university agentic-AI integration hackathon, SLIIT Kandy Uni." },
  { title: "Dean's List Awards ×4", detail: "SLIIT · Year 1 (both semesters), Year 2 Semester 1, Year 3 Semester 2" },
  { title: "AI/ML Engineer (Stage 1)", detail: "SLIIT" },
  { title: "Python for Data Science, AI, and Development", detail: "IBM" },
  { title: "MongoDB Data Modeling Path v1", detail: "MongoDB" },
];

export const writing: { title: string; link: string; blurb: string }[] = [
  // { title: "[Article title]", link: "https://medium.com/@patalitennakoon/[article]", blurb: "[One line]" },
];

/** true once a value has been filled in (no [placeholder] brackets left) */
// Tools shown as tiles orbiting the hero portrait. `skill` must match a skills item name exactly:
// its backedBy list drives the "used in N projects" label and which project cards light up.
// `phone: true` keeps the tile on small screens (4 of them: there is no clear spot for more).
export const orbit: { skill: string; label: string; icon: string; phone?: boolean }[] = [
  { skill: "Python", label: "Python", icon: "/tools/python.svg", phone: true },
  { skill: "SQL / SQL Server", label: "SQL Server", icon: "/tools/sqlserver.svg", phone: true },
  { skill: "FastAPI", label: "FastAPI", icon: "/tools/fastapi.svg", phone: true },
  { skill: "scikit-learn", label: "scikit-learn", icon: "/tools/scikitlearn.svg", phone: true },
  { skill: "Jupyter", label: "Jupyter", icon: "/tools/jupyter.svg" },
  { skill: "Streamlit", label: "Streamlit", icon: "/tools/streamlit.svg" },
  { skill: "React + Tailwind", label: "React", icon: "/tools/react.svg" },
  { skill: "Power BI", label: "Power BI", icon: "/tools/powerbi.svg" },
];

export const isFilled = (v?: string) => !!v && !v.includes("[");
