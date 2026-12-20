import Hero from "@/components/Hero";
import ProjectCase from "@/components/ProjectCase";
import CardsMotion from "@/components/CardsMotion";
import NavSpy from "@/components/NavSpy";
import ProjectFilter from "@/components/ProjectFilter";
import ThemeToggle from "@/components/ThemeToggle";
import ContactForm from "@/components/ContactForm";
import SocialIcon, { SOCIAL_LABEL } from "@/components/SocialIcon";
import { achievements, isFilled, profile, projects, skills, timeline, writing } from "@/content/portfolio";

// content strings join facts with " · " and ranges with " – "; the page sets them as separate lines instead
const parts = (s: string) => s.split(/\s+·\s+/).filter(Boolean);
const range = (s: string) => s.split(/\s+–\s+/);
const sentence = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function Arrow() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export default function Home() {
  const project = (id: string) => projects.find((p) => p.id === id);

  return (
    <>
      <nav className="nav" aria-label="Main">
        <div className="container nav-inner">
          <a href="#top" className="nav-mark">{profile.name}</a>
          <div className="nav-links">
            <a href="#work">Work</a>
            <a href="#skills">Skills</a>
            <a href="#path">Path</a>
            <a href="#contact">Contact</a>
            <ThemeToggle />
          </div>
        </div>
        <NavSpy />
      </nav>

      <main>
        <div className="container">
          <Hero />
        </div>

        <section id="work" className="section band">
          <div className="container">
            <div className="section-head">
              <h2>Selected work</h2>
              <a className="more-link" href={profile.links.github} target="_blank" rel="noreferrer">
                View all projects <Arrow />
              </a>
            </div>
            <CardsMotion />
            <ProjectFilter />
            <div className="cards">
                {projects.map((p) => <ProjectCase key={p.id} p={p} />)}
            </div>
          </div>
        </section>

        <section id="skills" className="section">
          <div className="container">
            <div className="section-head">
              <h2>Toolkit</h2>
              <p className="section-note">Each skill links to the project that uses it.</p>
            </div>
            <div className="skill-rows">
              {skills.map((g) => (
                <div key={g.group} className="skill-row">
                  <h3>{g.group}</h3>
                  <ul>
                    {g.items.map((s) => (
                      <li key={s.name}>
                        <span className="skill-name">{s.name}</span>
                        {s.backedBy && s.backedBy.length > 0 && (
                          <span className="refs">
                            {s.backedBy.map((id, j) => (
                              <span key={id}>
                                {j > 0 && ", "}
                                <a href={`#${id}`} className="ref">{project(id)?.short ?? project(id)?.title}</a>
                              </span>
                            ))}
                          </span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="path" className="section band">
          <div className="container">
            <div className="section-head">
              <h2>Path so far</h2>
            </div>
            <ol className="timeline">
              {timeline.map((t, i) => (
                <li key={i}>
                  <span className="when">
                    {range(t.when).map((w) => <span key={w}>{w}</span>)}
                  </span>
                  <div>
                    <h3>{t.what}<span className="where">{t.where}</span></h3>
                    {t.detail && (
                      <div className="details">
                        {parts(t.detail).map((d) => <p key={d}>{d}</p>)}
                      </div>
                    )}
                  </div>
                  <span className="tag">{sentence(t.type)}</span>
                </li>
              ))}
            </ol>

            {achievements.length > 0 && (
              <>
                <h3 className="wins-head">Wins &amp; certifications</h3>
                <ul className="wins">
                  {achievements.map((a) => (
                    <li key={a.title}>
                      <strong>{a.link ? <a href={a.link}>{a.title}</a> : a.title}</strong>
                      {parts(a.detail).map((d) => <span key={d}>{d}</span>)}
                    </li>
                  ))}
                </ul>
              </>
            )}

            {writing.length > 0 && (
              <>
                <h3 className="wins-head">Writing</h3>
                <ul className="wins">
                  {writing.map((w) => (
                    <li key={w.link}><strong><a href={w.link}>{w.title}</a></strong><span>{w.blurb}</span></li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </section>

        <section id="contact" className="section close">
          <div className="container close-grid">
            <div>
              <h2>Let&apos;s talk data.</h2>
              <p className="contact-open">{profile.openTo}</p>
              <ul className="socials">
                {Object.entries(profile.links).filter(([, v]) => isFilled(v)).map(([k, v]) => (
                  <li key={k}>
                    <a href={v} target="_blank" rel="noreferrer">
                      <SocialIcon name={k} />
                      <span>{SOCIAL_LABEL[k] ?? k}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <ContactForm to={profile.email} greeting={`Hello ${profile.shortName}`} />
          </div>
        </section>
      </main>

      <footer className="foot">
        <div className="container foot-inner">
          <span>© {new Date().getFullYear()} {profile.name}</span>
          <span>{profile.location}</span>
        </div>
      </footer>
    </>
  );
}
