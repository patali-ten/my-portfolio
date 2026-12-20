import GazePortrait from "./GazePortrait";
import ToolOrbit from "./ToolOrbit";
import HeroIntro from "./HeroIntro";
import { profile } from "@/content/portfolio";

export default function Hero() {
  return (
    <section className="hero" id="top">
      <div className="hero-copy">
        <h1>
          <span className="hero-hi enter">
            Hi, I&apos;m <span className="name">{profile.shortName}</span>
            <span className="caret" aria-hidden="true" />
          </span>
          <span className="hero-tag enter">{profile.tagline}</span>
        </h1>
        <p className="bio enter">{profile.bio}</p>
        <div className="cta enter">
          <a className="btn btn-pill" href={`mailto:${profile.email}?subject=${encodeURIComponent(`Hi ${profile.shortName}`)}`}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="3" y="5" width="18" height="14" rx="2" />
              <path d="m3 7 9 6 9-6" />
            </svg>
            Say hi
          </a>
          <a className="link" href={profile.resume} target="_blank" rel="noreferrer">Resume </a>
        </div>
      </div>

      <div className="hero-figure">
        <ToolOrbit />
        <GazePortrait alt={`Photo portrait of ${profile.name} that turns to follow your cursor`} />
      </div>
      <HeroIntro />
    </section>
  );
}
