import { isFilled, type Metric, type Project } from "@/content/portfolio";
import SocialIcon from "@/components/SocialIcon";

const show = (m: Metric) => m.display ?? `${m.value}${m.unit ?? ""}`;

/** The headline number on one line: the value and what it measures. */
function CardMetric({ m }: { m: Metric }) {
  return (
    <div className="card-metric">
      <span className="metric-value">{m.value === null ? "[metric]" : show(m)}</span>
      <span className="metric-name">{m.name}</span>
    </div>
  );
}

/** Main tools only: the first few in the project's stack list. */
const MAIN_TOOLS = 4;

/**
 * Compact project card: picture, title, what it is, the number, the main tools, the approach behind a
 * disclosure, and the repo. The data, size and mess stay in content/portfolio.ts.
 */
export default function ProjectCase({ p }: { p: Project }) {
  const chart = p.imageFit === "contain";
  return (
    <article className="card" id={p.id} data-tags={p.tags.join(" ")}>
      {p.image && (
        <div className={`card-img${chart ? " contain" : ""}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={p.image}
            alt={chart ? `Chart from ${p.title}` : `Screenshot of ${p.title}`}
            loading="lazy"
            decoding="async"
          />
        </div>
      )}
      <div className="card-body">
        <h3>{p.title}</h3>
        <p className="card-desc">{p.description}</p>
        <CardMetric m={p.metric} />
        <ul className="stack" aria-label="Main tools">
          {p.stack.slice(0, MAIN_TOOLS).map((s) => <li key={s}>{s}</li>)}
        </ul>
        <details className="card-approach">
          <summary>
            Approach
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M6 9l6 6 6-6" />
            </svg>
          </summary>
          <ul>
            {p.approach.map((a) => <li key={a}>{a}</li>)}
          </ul>
        </details>
        <div className="card-links">
          {isFilled(p.links.repo) && (
            <a className="link card-repo" href={p.links.repo} target="_blank" rel="noreferrer" aria-label={`View ${p.short ?? p.title} on GitHub`}>
              <SocialIcon name="github" />
              View on GitHub
            </a>
          )}
          {isFilled(p.links.demo) && <a className="link" href={p.links.demo} target="_blank" rel="noreferrer">Live demo</a>}
        </div>
      </div>
    </article>
  );
}
