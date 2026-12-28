import fs from "fs";
import Image from "next/image";
import path from "path";
import ContactForm from "./components/ContactForm";
import { Frame, type Shot } from "./components/Frame";
import { Effects, WorkList } from "./components/Effects";
import { Motion } from "./components/Motion";
import { projects, FIVERR_URL, EMAIL } from "@/lib/data";

const MAILTO =
  `mailto:${EMAIL}?subject=New%20project%20inquiry&body=Hi%20Victor%2C%0A%0AI%27d%20like%20to%20work%20with%20you%20on%3A%0A%0A-%20Project%3A%20%0A-%20Platform%2Fstack%3A%20%0A-%20Where%20it%27s%20stuck%3A%20%0A-%20Timeline%2Fbudget%3A%20%0A%0AThanks%2C%0A`;

const WHATSAPP_URL = "https://wa.me/2348123421589";

const KINDS: Record<string, string> = {
  AI: "AI",
  "AI AGENT": "AI agent",
  ERP: "ERP",
  SAAS: "SaaS",
  DEVOPS: "DevOps",
};

function kind(tag: string) {
  const k = tag.split(" · ")[0];
  return KINDS[k] ?? k.charAt(0) + k.slice(1).toLowerCase();
}

function plain(text: string) {
  return text.replace(/ — /g, ", ").replace(/ · /g, ", ").replace(/→/g, " to ");
}

function host(href: string) {
  const h = href.replace(/^https?:\/\/(www\.)?/, "").split("/")[0];
  return h === "apps.apple.com" ? "App Store" : h;
}

function slug(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

/* Screenshots are captured by scripts/shots.mjs, which writes this manifest.
   A project with no entry falls back to a name tile. */
function readShots(): Record<string, Shot> {
  try {
    const file = path.join(process.cwd(), "public", "shots", "manifest.json");
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return {};
  }
}
const shots = readShots();

const live = projects.filter((p) => p.href);
const workItems = live.map((p, i) => ({
  shot: shots[slug(p.name)] ?? null,
  tint: i,
  name: p.name,
  kind: kind(p.tag),
  group: kind(p.tag) === "Mobile" ? "Mobile apps" : "Web apps",
  desc: plain(p.desc),
  stack: p.stack.map(plain).join(", "),
  href: p.href as string,
  host: host(p.href as string),
}));
const other = projects.filter((p) => !p.href);

const jobs = [
  { title: "Build", body: "Web apps, mobile apps and websites from scratch, front end and backend." },
  { title: "Fix and finish", body: "Take over AI-built or half-done apps: bugs, sign-in, payments, database security." },
  { title: "Launch", body: "Domain, hosting you own, and App Store and Google Play submission through review." },
  { title: "AI agents", body: "Client support, lead intake, booking and payment follow-up agents, connected to the tools you already use." },
];
const byName = (name: string) => workItems.find((p) => p.name === name);
const heroWeb =
  byName("Berman Women's Wellness") ??
  workItems.find((p) => p.shot?.kind === "web") ??
  workItems.find((p) => p.shot?.kind !== "phone");
const heroPhone = byName("VisionVerse") ?? workItems.find((p) => p.shot?.kind === "phone");

type Study = {
  id: string;
  kind: string;
  title: string;
  summary: string;
  problem: string;
  did: string[];
  result: string;
  stack: string;
  media: { web?: string; phones?: string[]; flow?: string[] };
  links: { label: string; name: string }[];
};

const studies: Study[] = [
  {
    id: "visionverse",
    kind: "Mobile apps, App Store",
    title: "VisionVerse and Dora Dungeons",
    summary: "Two audio-first apps for one client, brought together under one sign-in and one subscription.",
    problem:
      "The client had two audio apps built with accessibility first: Dora Dungeons, an AI dungeon game played by text and voice, and Cozy Dora. Players needed one home for both, one account, and one subscription that unlocks everything.",
    did: [
      "Built Dora Dungeons with an AI game master, voice narration and runs that are different every time.",
      "Built VisionVerse as the single app that opens both, on one architecture: React 19, Capacitor and FastAPI.",
      "Wired Apple in-app purchases so one subscription covers both, and took the apps through App Store review.",
    ],
    result: "Both apps are live on the App Store, with one account and one subscription across them.",
    stack: "React 19, Capacitor, FastAPI, MongoDB, Apple in-app purchases",
    media: { phones: ["VisionVerse", "Dora Dungeons"] },
    links: [
      { label: "VisionVerse on the App Store", name: "VisionVerse" },
      { label: "Dora Dungeons on the App Store", name: "Dora Dungeons" },
    ],
  },
  {
    id: "berman",
    kind: "Healthcare website",
    title: "Berman Women's Wellness",
    summary: "A medical practice's web presence consolidated into one site the practice owns and controls.",
    problem:
      "The practice's content and services were spread out, and the site sat on a setup the team could not easily change. They needed one clear site, with every service explained and a direct route to booking.",
    did: [
      "Planned the work as 14 phases, each one scoped, delivered and approved before the next began.",
      "Rebuilt the service pages and the diagnostic process flows so a patient can see what happens at each step.",
      "Added booking and newsletter sign-up, and moved the site onto infrastructure the practice owns.",
    ],
    result: "One live site at bermansexualhealth.com, built phase by phase with the client's team and their IT contact.",
    stack: "Next.js, SEO, migration to owned hosting",
    media: { web: "Berman Women's Wellness" },
    links: [{ label: "Open bermansexualhealth.com", name: "Berman Women's Wellness" }],
  },
  {
    id: "synvera",
    kind: "Fintech platform",
    title: "SYNVERA",
    summary: "An investment intelligence platform started in Lovable, taken over and extended without a rebuild.",
    problem:
      "The founder had a product built in Lovable and a launch target. He needed someone to tell him what was solid and what had to change, and to carry it forward without starting again.",
    did: [
      "Reviewed the whole platform and delivered a written assessment and roadmap before any build work.",
      "Built the public landing page from the founder's own design.",
      "Connected the domains so the marketing site and the app each run on the client's own address.",
    ],
    result: "synvera.org is live and the platform runs on its own address, app.synvera.org, both on the client's domain.",
    stack: "Lovable, Supabase, custom domains",
    media: { web: "SYNVERA" },
    links: [{ label: "Open synvera.org", name: "SYNVERA" }],
  },
  {
    id: "xero",
    kind: "Integration",
    title: "Xero Invoicing Sync",
    summary: "A jobs calendar that now raises its own invoices and records its own payments.",
    problem:
      "A services business scheduled jobs in a Base44 app, then typed every invoice into Xero by hand and matched payments afterwards, across two separate Xero organisations.",
    did: [
      "Connected the app to Xero so each new job creates its invoice and the invoice number is written back to the job.",
      "Recorded HitPay payments in Xero against the right invoice automatically.",
      "Made it work across both Xero organisations, by editing the app's code directly.",
    ],
    result: "Delivered and accepted. The client came back for follow-on work on the same app.",
    stack: "Base44, Xero API, HitPay",
    media: { flow: ["Job booked", "Invoice raised in Xero", "Number written back", "Payment recorded"] },
    links: [],
  },
];

const flagship = new Set(studies.flatMap((c) => [c.media.web, ...(c.media.phones ?? [])]));
const archive = workItems.filter((p) => !flagship.has(p.name));
const deck = archive.filter((p) => p.shot?.kind === "web" && p.name !== "RANT.Passport").slice(0, 4);
const mobileCount = workItems.filter((p) => p.group === "Mobile apps").length;
const figures = [
  { n: String(live.length), label: "projects live right now, each with its link below" },
  { n: String(mobileCount), label: "apps on the App Store" },
  { n: String(other.length), label: "more client builds without a public link" },
];

const hireWays = [
  {
    title: "Fix and launch",
    who: "For an app started in Lovable, Base44, Replit, Bolt or Emergent that is stuck.",
    points: [
      "A review of what works and what does not",
      "Bugs, sign-in, payments and database security fixed",
      "Deployed on your own domain and hosting, or submitted to the app stores",
    ],
    length: "Usually one to three weeks",
  },
  {
    title: "Build from scratch",
    who: "For a web app, mobile app, website or AI agent that does not exist yet.",
    points: [
      "Scope agreed in milestones before work starts",
      "Front end, backend, sign-in and payments",
      "You approve each milestone before the next one begins",
    ],
    length: "Usually four to ten weeks",
  },
  {
    title: "Monthly partner",
    who: "For agencies and product teams with steady work.",
    points: [
      "New builds and edits on a flat monthly arrangement",
      "I work in your GitHub and your tools",
      "Month to month, no long commitment",
    ],
    length: "Month to month",
  },
];

/* Set to a file in /public to show a photo beside the story. */
const ABOUT_PHOTO: string | null = null;

export default function Home() {
  return (
    <>
      <Effects />
      <Motion />
      <div className="intro" aria-hidden="true">
        <span className="intro-orbit">
          {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => (
            <i key={k} style={{ "--k": k } as React.CSSProperties} />
          ))}
        </span>
        <span className="intro-word display">victor</span>
        <span className="intro-live">
          <i className="dot" />
          {live.length} projects live
        </span>
        <span className="intro-wave">
          <svg viewBox="0 0 1200 100" preserveAspectRatio="none">
          <path d="M0 0 H1200 V50 C1100 110,1000 -10,900 50 C800 110,700 -10,600 50 C500 110,400 -10,300 50 C200 110,100 -10,0 50 Z" />
        </svg>
        </span>
      </div>
      <nav className="nav">
        <div className="wrap nav-in">
          <a href="#top" className="brand">victor</a>
          <div className="nav-links">
            <a href="#cases">
              Case<span className="nav-long"> studies</span>
              <span className="nav-short" />
            </a>
            <a href="#work">Work</a>
            <a href="#services">
              Hire<span className="nav-long"> me</span>
            </a>
            <a href="#about" className="nav-wide">About</a>
            <a href="#contact">Contact</a>
          </div>
          <a href="#contact" className="btn btn-ink btn-sm nav-cta">
            Get a quote
          </a>
        </div>
      </nav>

      <header id="top" className="hero">
        <canvas className="hero-field" aria-hidden="true" />
        <div className="wrap">
          <h1 className="display" aria-label="I build and ship apps, websites and AI agents.">
            {["I build and ship", "apps, websites", "and AI agents."].map((line, i) => (
              <span className="ln" key={line} aria-hidden="true">
                <span style={{ "--i": i } as React.CSSProperties}>{line}</span>
              </span>
            ))}
          </h1>
          <p className="hero-sub">
            I&apos;m Victor, a full-stack developer. I build web apps, mobile apps, websites and
            AI agents from scratch. I also take over apps started in Lovable, Base44, Replit,
            Bolt, Emergent or Cursor and get them launched.
          </p>
          <div className="hero-cta">
            <a href="#cases" className="btn btn-ink">
              See case studies
            </a>
            <a href="#contact" className="btn btn-line">
              Get a quote
            </a>
          </div>
        </div>

        <div className="wrap">
          <div className="stage">
            {heroWeb && (
              <a href={heroWeb.href} target="_blank" rel="noopener" className="stage-web">
                <Frame
                  name={heroWeb.name}
                  host={heroWeb.host}
                  shot={heroWeb.shot}
                  tint={heroWeb.tint}
                  priority
                  sizes="(min-width: 900px) 880px, 100vw"
                />
              </a>
            )}
            {heroPhone && heroPhone.shot?.kind === "phone" && (
              <a href={heroPhone.href} target="_blank" rel="noopener" className="stage-phone">
                <div className="phone" data-tilt>
                  <Image
                    src={`/shots/${heroPhone.shot.file}`}
                    alt={`${heroPhone.name} on iPhone`}
                    fill
                    sizes="(max-width: 767px) 90px, 250px"
                    priority
                  />
                </div>
              </a>
            )}
          </div>
<ul className="jobs">
            {jobs.map((j) => (
              <li key={j.title}>
                <strong>{j.title}</strong>
                <span>{j.body}</span>
              </li>
            ))}
          </ul>
                    <p className="stage-note">
            {live.length} projects live right now, including {heroWeb?.name}
            {heroPhone?.shot?.kind === "phone" ? ` and ${heroPhone.name}` : ""}. Four are
            explained in full below, and every one has its link.
          </p>
        </div>
      </header>

      <div className="band" aria-hidden="true">
        <div className="band-row band-a">
          {[0, 1, 2].map((k) => (
            <span key={k}>
              Web apps <i /> Mobile apps <i /> Websites <i /> AI agents <i />
            </span>
          ))}
        </div>
        <div className="band-row band-b">
          {[0, 1, 2].map((k) => (
            <span key={k}>
              Built from scratch <i /> Fixed and launched <i /> On your own domain <i />
            </span>
          ))}
        </div>
      </div>

      <section id="cases" className="sec">
        <div className="wrap">
          <h2 className="display">Four projects, start to finish</h2>
          <p className="sec-lede">
            What the client needed, what I did, and what they have now.
          </p>
          <div className="cases">
            {studies.map((c) => {
              const web = c.media.web ? byName(c.media.web) : undefined;
              const phones = (c.media.phones ?? []).map(byName).filter(Boolean) as typeof workItems;
              return (
                <article key={c.id} id={`case-${c.id}`} className="case">
                  <div className="case-text">
                    <p className="case-kind">{c.kind}</p>
                    <h3>{c.title}</h3>
                    <p className="case-sum">{c.summary}</p>
                    <dl className="case-steps">
                      <div>
                        <dt>The problem</dt>
                        <dd>{c.problem}</dd>
                      </div>
                      <div>
                        <dt>What I did</dt>
                        <dd>
                          <ul>
                            {c.did.map((d) => (
                              <li key={d}>{d}</li>
                            ))}
                          </ul>
                        </dd>
                      </div>
                      <div>
                        <dt>The result</dt>
                        <dd>{c.result}</dd>
                      </div>
                    </dl>
                    <p className="case-stack">{c.stack}</p>
                    {c.links.length > 0 && (
                      <div className="case-links">
                        {c.links.map((l) => {
                          const item = byName(l.name);
                          return item ? (
                            <a key={l.label} href={item.href} target="_blank" rel="noopener" className="btn btn-line btn-sm">
                              {l.label}
                            </a>
                          ) : null;
                        })}
                      </div>
                    )}
                  </div>
                  <div className="case-media">
                    {web && (
                      <a href={web.href} target="_blank" rel="noopener">
                        <Frame
                          name={web.name}
                          host={web.host}
                          shot={web.shot}
                          tint={web.tint}
                          sizes="(min-width: 980px) 600px, 100vw"
                        />
                      </a>
                    )}
                    {phones.length > 0 && (
                      <div className="case-phones">
                        {phones.map((ph) =>
                          ph.shot?.kind === "phone" ? (
                            <a key={ph.name} href={ph.href} target="_blank" rel="noopener" className="case-phone">
                              <div className="phone" data-tilt>
                                <Image
                                  src={`/shots/${ph.shot.file}`}
                                  alt={`${ph.name} on iPhone`}
                                  fill
                                  sizes="(max-width: 767px) 40vw, 230px"
                                />
                              </div>
                              <span>{ph.name}</span>
                            </a>
                          ) : null
                        )}
                      </div>
                    )}
                    {c.media.flow && (
                      <ol className="case-flow" aria-label="How the sync works">
                        {c.media.flow.map((step) => (
                          <li key={step}>{step}</li>
                        ))}
                      </ol>
                    )}
                  </div>
                </article>
              );
            })}
          </div>

          <dl className="figures">
            {figures.map((f) => (
              <div key={f.label}>
                <dt data-count={f.n}>{f.n}</dt>
                <dd>{f.label}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section id="work" className="sec">
        <div className="wrap">
          <h2 className="display">More shipped work</h2>
          <p className="sec-lede">Every project below is live. Open any of them and try it.</p>
          <div className="deck" aria-hidden="true">
            {deck.map((d, k) => (
              <div key={d.name} className="deck-card" style={{ "--k": k } as React.CSSProperties}>
                <Image src={`/shots/${d.shot!.file}`} alt="" fill sizes="(max-width: 767px) 60vw, 420px" />
              </div>
            ))}
          </div>
          <WorkList items={archive} />

          <h3 className="more-h">More client work</h3>
          <p className="sec-lede">Builds without a public link, including work still in progress.</p>
          <div className="more">
            {other.map((p) => (
              <div key={p.name} className="more-item">
                <div className="more-top">
                  <span className="more-name">{p.name}</span>
                  {p.tag.includes("IN PROGRESS") && <span className="badge">In progress</span>}
                </div>
                <p>{plain(p.desc)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="services" className="sec sec-tint">
        <div className="wrap">
          <h2 className="display">Three ways to work with me</h2>
          <p className="sec-lede">Pick the one closest to where you are. Every job starts with a clear scope and a price.</p>
          <div className="hire">
            {hireWays.map((w) => (
              <div key={w.title} className="hire-item">
                <h3>{w.title}</h3>
                <p className="hire-who">{w.who}</p>
                <ul>
                  {w.points.map((pt) => (
                    <li key={pt}>{pt}</li>
                  ))}
                </ul>
                <p className="hire-len">{w.length}</p>
              </div>
            ))}
          </div>
          <a href="#contact" className="btn btn-ink hire-cta">
            Tell me about your project
          </a>
        </div>
      </section>

      <section id="about" className="sec">
        <div className={ABOUT_PHOTO ? "wrap about about-photo" : "wrap about"}>
          {ABOUT_PHOTO && (
            <div className="about-img">
              <Image src={ABOUT_PHOTO} alt="Victor Nweze" fill sizes="(min-width: 900px) 320px, 60vw" />
            </div>
          )}
          <div>
            <h2 className="display">About me</h2>
            <div className="about-body">
              <p>
                I&apos;m Victor Nweze, a full-stack developer based in Nigeria. I work with founders,
                agencies and small businesses in the US, Europe, the Middle East and Asia.
              </p>
              <p>
                I build web apps, mobile apps, websites and AI agents from scratch. A lot of my work
                also starts where someone else stopped: an app made with an AI builder that almost
                works, a site that needs to move to hosting the owner controls, or a product that
                has to pass App Store review.
              </p>
              <p>
                I work in milestones. You get a written scope and a price before anything starts,
                you see each part working before the next one begins, and you talk to me directly
                from the first message to the handover.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="contact" className="sec sec-pine wavy">
        <div className="wave-top" aria-hidden="true">
          <svg viewBox="0 0 1200 100" preserveAspectRatio="none">
          <path d="M0 100 H1200 V50 C1100 110,1000 -10,900 50 C800 110,700 -10,600 50 C500 110,400 -10,300 50 C200 110,100 -10,0 50 Z" />
        </svg>
        </div>
        <div className="wrap contact-grid">
          <div>
            <h2 className="display">Tell me where it is stuck</h2>
            <p className="sec-lede">
              Send the app link and what is breaking. I reply with a clear scope and a price.
            </p>
            <div className="ways">
              <a href={WHATSAPP_URL} target="_blank" rel="noopener" className="way">
                WhatsApp<span>Chat with me</span>
              </a>
              <a href={MAILTO} className="way">
                Email<span>{EMAIL}</span>
              </a>
              <a href={FIVERR_URL} target="_blank" rel="noopener" className="way">
                Fiverr<span>View my gigs</span>
              </a>
            </div>
          </div>
          <div>
            <ContactForm />
          </div>
        </div>
      </section>

      <footer className="foot">
        <div className="wrap">© 2026 victor</div>
      </footer>
    </>
  );
}
