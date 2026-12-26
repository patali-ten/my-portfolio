// ─────────────────────────────────────────────────────────────
//  THE TECHNICAL TOOLKIT. Every skill sits in exactly one category (one tab).
//  projects: where it was actually used. "featured" = a card in Selected work (href "#id", scrolls to it);
//  "github" = only on GitHub (href = repo URL; leave it "" to show the name without a link).
//  Never add a skill or a project link you can't point to in the code.
// ─────────────────────────────────────────────────────────────
import { projects } from "./portfolio";

export type SkillProject = { name: string; type: "featured" | "github"; href: string };

export type Skill = {
  name: string;
  detail?: string;   // a few extra words, shown in the popover
  icon?: string;     // official logo in public/tools = a tool chip; no icon = a quieter method tag
  iconDark?: string; // lighter logo for dark mode, when the official one is too faint
  category: CategoryId;
  projects: SkillProject[];
};

// One row each, in this order.
export const categories = [
  { id: "languages", label: "Languages" },
  { id: "ml", label: "ML & Analytics" },
  { id: "ai", label: "AI & LLM Apps" },
  { id: "backend", label: "Backend & Web" },
  { id: "bi", label: "Data & BI" },
] as const;

// The line under the heading: "hover" on a mouse or trackpad, "touch" on phones and tablets
export const toolkitHint = {
  hover: "Hover a skill to see where I used it, or pick a project to see its stack.",
  touch: "Tap a skill to see where I used it, or pick a project to see its stack.",
};
export type CategoryId = (typeof categories)[number]["id"];

/** A project card in Selected work, by its id in portfolio.ts. */
const featured = (id: string): SkillProject => {
  const p = projects.find((x) => x.id === id);
  if (!p) throw new Error(`skills.ts: no project "${id}" in portfolio.ts`);
  return { name: p.short ?? p.title, type: "featured", href: `#${id}` };
};

const EPIC: SkillProject = { name: "Epic Green Ecosystems", type: "github", href: "https://github.com/patali-ten/Epic-GreenEcosystems" };
const PORTFOLIO: SkillProject = { name: "This portfolio", type: "github", href: "https://github.com/patali-ten/my-portfolio" };

export const skills: Skill[] = [
  // languages
  { name: "Python", icon: "/tools/python.svg", category: "languages", projects: [featured("careeriq"), featured("foodwise"), featured("airbnb"), featured("carsales-dw")] },
  // Smart Campus is left out on purpose: its queries are JPQL (Spring Data @Query), not SQL
  // SQL has no official logo: a plain database icon stands in
  { name: "SQL", icon: "/tools/sql.svg", iconDark: "/tools/sql-dark.svg", category: "languages", projects: [featured("carsales-dw")] },
  { name: "Java", icon: "/tools/java.svg", iconDark: "/tools/java-dark.svg", category: "languages", projects: [featured("smart-campus")] },
  { name: "JavaScript", icon: "/tools/javascript.svg", category: "languages", projects: [featured("careeriq"), featured("smart-campus"), EPIC] },
  { name: "TypeScript", icon: "/tools/typescript.svg", category: "languages", projects: [PORTFOLIO] },

  // ML & analytics
  { name: "scikit-learn", icon: "/tools/scikitlearn.svg", category: "ml", projects: [featured("airbnb")] },
  { name: "Jupyter", icon: "/tools/jupyter.svg", iconDark: "/tools/jupyter-dark.svg", category: "ml", projects: [featured("hr-attrition")] },
  { name: "Logistic regression", category: "ml", projects: [featured("hr-attrition")] },
  { name: "Hypothesis testing", detail: "Statistical analysis: correlation and t-tests", category: "ml", projects: [featured("hr-attrition")] },
  { name: "Model tuning & evaluation", detail: "GridSearchCV tuning; macro F1, AUC, recall", category: "ml", projects: [featured("airbnb"), featured("hr-attrition")] },
  { name: "Data leakage prevention", category: "ml", projects: [featured("airbnb")] },

  // AI & LLM apps
  { name: "CrewAI", icon: "/tools/crewai.svg", category: "ai", projects: [featured("careeriq")] },
  { name: "Gemini API", icon: "/tools/googlegemini.svg", category: "ai", projects: [featured("careeriq")] },
  { name: "ChromaDB", icon: "/tools/chroma.svg", category: "ai", projects: [featured("careeriq")] },
  { name: "Embeddings", category: "ai", projects: [featured("careeriq")] },
  { name: "RAG", detail: "Retrieval-augmented generation", category: "ai", projects: [featured("careeriq")] },

  // backend & web
  { name: "FastAPI", icon: "/tools/fastapi.svg", category: "backend", projects: [featured("careeriq"), featured("foodwise")] },
  { name: "Spring Boot", icon: "/tools/spring.svg", category: "backend", projects: [featured("smart-campus")] },
  { name: "Node.js", icon: "/tools/nodejs.svg", category: "backend", projects: [EPIC] },
  { name: "Express.js", icon: "/tools/express.svg", iconDark: "/tools/express-dark.svg", category: "backend", projects: [EPIC] },
  { name: "REST APIs", icon: "/tools/restapi.png", category: "backend", projects: [featured("smart-campus")] },
  { name: "MySQL", icon: "/tools/mysql.svg", iconDark: "/tools/mysql-dark.svg", category: "backend", projects: [featured("smart-campus")] },
  { name: "MongoDB", icon: "/tools/mongodb.svg", category: "backend", projects: [EPIC] },
  { name: "Pydantic", icon: "/tools/pydantic.svg", category: "backend", projects: [featured("foodwise")] },
  { name: "Pytest", icon: "/tools/pytest.svg", iconDark: "/tools/pytest-dark.svg", category: "backend", projects: [featured("foodwise")] },
  { name: "React", icon: "/tools/react.svg", category: "backend", projects: [featured("careeriq"), featured("smart-campus"), EPIC] },
  { name: "Tailwind CSS", icon: "/tools/tailwindcss.svg", category: "backend", projects: [featured("careeriq"), featured("smart-campus")] },
  { name: "Streamlit", icon: "/tools/streamlit.svg", category: "backend", projects: [featured("foodwise")] },

  // data & BI (SQL Server first)
  { name: "SQL Server", icon: "/tools/sqlserver.svg", category: "bi", projects: [featured("carsales-dw")] },
  { name: "Power BI", icon: "/tools/powerbi.svg", category: "bi", projects: [featured("carsales-dw")] },
  { name: "SSIS / ETL", category: "bi", projects: [featured("carsales-dw")] },
  { name: "SSAS / OLAP cubes", category: "bi", projects: [featured("carsales-dw")] },
  { name: "Dimensional modelling", detail: "Star schema, surrogate keys, SCD Type 2", category: "bi", projects: [featured("carsales-dw")] },
];

/** Every project named in the skills above, once each: Selected-work cards first (in their order on the
 *  page), then GitHub-only ones in the order they first appear. Feeds the "View by project" row. */
export const skillProjects: SkillProject[] = (() => {
  const seen = new Map<string, SkillProject>();
  for (const s of skills) for (const p of s.projects) if (!seen.has(p.name)) seen.set(p.name, p);
  const all = [...seen.values()];
  const rank = (p: SkillProject) => projects.findIndex((x) => `#${x.id}` === p.href);
  return [
    ...all.filter((p) => p.type === "featured").sort((a, b) => rank(a) - rank(b)),
    ...all.filter((p) => p.type === "github"),
  ];
})();

/** The project-card ids a skill is used in (for the hero orbit). */
export const featuredIds = (s?: Skill) =>
  (s?.projects ?? []).filter((p) => p.type === "featured").map((p) => p.href.slice(1));
