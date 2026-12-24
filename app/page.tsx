import Hero from "@/components/Hero";
import ProjectCase from "@/components/ProjectCase";
import CardsMotion from "@/components/CardsMotion";
import NavSpy from "@/components/NavSpy";
import ProjectFilter from "@/components/ProjectFilter";
import Toolkit from "@/components/Toolkit";
import Journey from "@/components/Journey";
import { toolkitHint } from "@/content/skills";
import ThemeToggle from "@/components/ThemeToggle";
import ContactForm from "@/components/ContactForm";
import SocialIcon, { SOCIAL_LABEL } from "@/components/SocialIcon";
import { isFilled, profile, projects } from "@/content/portfolio";


function Arrow() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export default function Home() {

  return (
    <>
      <nav className="nav" aria-label="Main">
        <div className="container nav-inner">
          <a href="#top" className="nav-mark">{profile.name}</a>
          <div className="nav-links">
            <a href="#work">Work</a>
            <a href="#skills">Skills</a>
            <a href="#path">Journey</a>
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
              <div className="section-title">
                <h2>Technical Toolkit</h2>
                <p className="section-hint">{toolkitHint}</p>
              </div>
            </div>
            <Toolkit />
          </div>
        </section>

        <section id="path" className="section band">
          <div className="container">
            <div className="section-head">
              <h2>Journey so far</h2>
            </div>
            <Journey />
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
