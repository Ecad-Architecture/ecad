"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { WorkProject } from "@/components/work/types";
import styles from "./SomInspiredHome.module.css";

export default function SomInspiredHome({ projects }: { projects: readonly WorkProject[] }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [menuOpen, setMenuOpen] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const slides = projects.slice(0, Math.max(1, Math.min(projects.length, 5)));
  const featured = slides[active] ?? projects[0];
  const stories = projects.slice(1, 5);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 24);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  useEffect(() => {
    if (paused || slides.length < 2) return;
    const timer = window.setInterval(() => setActive((current) => (current + 1) % slides.length), 6500);
    return () => window.clearInterval(timer);
  }, [paused, slides.length]);

  const menus = [
    { label: "Projects", links: [{ label: "All Projects", href: "/work" }, { label: "Residential", href: "/work" }, { label: "Commercial", href: "/work" }, { label: "Hospitality", href: "/work" }] },
    { label: "Ideas", links: [{ label: "Publications", href: "/publications" }, { label: "Culture", href: "/culture" }] },
    { label: "About", links: [{ label: "Our Practice", href: "/culture" }, { label: "Our People", href: "/team" }] },
  ];

  return (
    <main className={styles.site} data-ecad-prototype>
      <header className={`${styles.header} ${scrolled ? styles.headerScrolled : ""}`}>
        <Link href="/" className={styles.brand} aria-label="ECAD Architects home">
          <span className={styles.brandMark}>E</span><span>ECAD</span>
        </Link>
        <nav className={styles.nav} aria-label="Main navigation">
          {menus.map((menu) => (
            <div className={styles.navGroup} key={menu.label} onMouseEnter={() => setMenuOpen(menu.label)} onMouseLeave={() => setMenuOpen(null)}>
              <button onClick={() => setMenuOpen(menuOpen === menu.label ? null : menu.label)} aria-expanded={menuOpen === menu.label}>{menu.label}<span className={styles.chevron}>⌄</span></button>
              {menuOpen === menu.label && <div className={styles.dropdown}>{menu.links.map((link) => <Link key={link.label} href={link.href} onClick={() => setMenuOpen(null)}>{link.label}</Link>)}</div>}
            </div>
          ))}
          <Link href="/team">People</Link>
          <Link href="/contact">Contact</Link>
        </nav>
        <div className={styles.headerRight}><span>Lagos · NG</span><Link href="/contact" aria-label="Contact ECAD">↗</Link></div>
        <button className={styles.mobileMenu} onClick={() => setMenuOpen(menuOpen ? null : "mobile")}>{menuOpen ? "Close" : "Menu"}</button>
        {menuOpen === "mobile" && <div className={styles.mobilePanel}>{[["Projects","/work"],["Ideas","/publications"],["People","/team"],["Culture","/culture"],["Contact","/contact"]].map(([label,href]) => <Link key={label} href={href} onClick={() => setMenuOpen(null)}>{label}</Link>)}</div>}
      </header>

      {featured ? (
        <section className={styles.hero}>
          <Image key={featured.imageSrc} src={featured.imageSrc} alt={featured.imageAlt} fill priority sizes="100vw" className={styles.heroImage} />
          <div className={styles.heroShade} />
          <div className={styles.heroContent}>
            <p className={styles.heroType}>Featured project <span>·</span> {featured.category}</p>
            <h1>{featured.title}</h1>
            <p className={styles.heroLocation}>{featured.location}{featured.year ? ` · ${featured.year}` : ""}</p>
            <Link href={`/work/${featured.slug}`} className={styles.heroLink}>Discover the project <span>↗</span></Link>
          </div>
          <div className={styles.heroControls}>
            <div className={styles.dots}>{slides.map((slide, index) => <button key={slide.slug} aria-label={`Show project ${index + 1}: ${slide.title}`} aria-current={index === active} className={index === active ? styles.dotActive : ""} onClick={() => setActive(index)} />)}</div>
            <button className={styles.pause} onClick={() => setPaused(!paused)} aria-label={paused ? "Play slideshow" : "Pause slideshow"}>{paused ? "▶" : "Ⅱ"}</button>
          </div>
          <div className={styles.heroIndex}><span>ECAD DESIGN ARCHITECTS</span><span>{String(active + 1).padStart(2,"0")} / {String(slides.length).padStart(2,"0")}</span></div>
        </section>
      ) : <section className={styles.heroFallback}><p>ECAD DESIGN ARCHITECTS</p><h1>Architecture shaped by context, purpose and people.</h1></section>}

      <section className={styles.purpose}>
        <div className={styles.purposeNumber}>01 / OUR PURPOSE</div>
        <div><h2>We are a collective of architects and designers working together to shape the built environment.</h2><Link href="/culture" className={styles.textLink}>Discover ECAD <span>↗</span></Link></div>
      </section>

      <section className={styles.news}>
        <div className={styles.newsHeading}><p>02 / SELECTED WORK</p><h2>Projects</h2><Link href="/work">View all projects ↗</Link></div>
        <div className={styles.newsGrid}>
          {stories.map((project) => <Link href={`/work/${project.slug}`} className={styles.newsCard} key={project.slug}>
            <div className={styles.newsImage}><Image src={project.imageSrc} alt={project.imageAlt} fill sizes="(max-width: 760px) 100vw, 50vw" /></div>
            <div className={styles.newsMeta}><span>{project.category} {project.location ? `· ${project.location}` : ""}</span><span>↗</span></div><h3>{project.title}</h3>
          </Link>)}
        </div>
      </section>

      <section className={styles.spotlight}>
        <div className={styles.spotlightCopy}><p>03 / THE PRACTICE</p><h2>Thoughtful design. Lasting impact.</h2><p>From architecture and interiors to planning and development, our work is shaped by context, collaboration and a commitment to enduring value.</p><Link href="/culture">Explore our practice ↗</Link></div>
        <div className={styles.spotlightImage}><Image src="/practice-architectural-design.jpg" alt="Architectural design at ECAD" fill sizes="55vw" /></div>
      </section>

      <section className={styles.people}>
        <div className={styles.peopleTitle}><p>04 / PEOPLE & CULTURE</p><h2>Different perspectives. Shared ambition.</h2><Link href="/team">Meet our people ↗</Link></div>
        <div className={styles.peopleImage}><Image src="/practice-collaboration.jpg" alt="Design team collaborating" fill sizes="50vw" /></div>
      </section>

      <footer className={styles.footer}><div className={styles.footerTop}><span>ECAD DESIGN ARCHITECTS</span><h2>Building a better future, together.</h2><Link href="/contact">Contact us ↗</Link></div><div className={styles.footerBottom}><span>Lagos, Nigeria</span><span>Architecture · Planning · Design</span><span>© ECAD Architects</span></div></footer>
    </main>
  );
}
