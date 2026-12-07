"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { WorkProject } from "@/components/work/types";
import styles from "./SomInspiredHome.module.css";

export default function SomInspiredHome({ projects }: { projects: readonly WorkProject[] }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const featured = projects[0];
  const secondary = projects.slice(1, 5);

  useEffect(() => {
    document.body.dataset.ecadPrototype = "true";
    const update = () => setScrolled(window.scrollY > 32);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      delete document.body.dataset.ecadPrototype;
      window.removeEventListener("scroll", update);
    };
  }, []);

  const nav = [
    { label: "Work", href: "/work" },
    { label: "Ideas", href: "/publications" },
    { label: "People", href: "/team" },
    { label: "Culture", href: "/culture" },
    { label: "Contact", href: "/contact" },
  ];

  return (
    <main className={styles.site} data-ecad-prototype>
      <header className={`${styles.header} ${scrolled ? styles.headerScrolled : ""}`}>
        <Link href="/" className={styles.brand} aria-label="ECAD Architects home">
          <Image src="/ecad-full-logo-home.svg" alt="ECAD Architects" width={150} height={34} priority unoptimized />
        </Link>
        <button className={styles.menuButton} onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen} aria-label="Toggle navigation">
          <span>{menuOpen ? "Close" : "Menu"}</span><i />
        </button>
        <nav className={`${styles.nav} ${menuOpen ? styles.navOpen : ""}`} aria-label="Main navigation">
          {nav.map((item) => <Link key={item.label} href={item.href} onClick={() => setMenuOpen(false)}>{item.label}</Link>)}
        </nav>
      </header>

      {featured ? (
        <section className={styles.hero}>
          <Image src={featured.imageSrc} alt={featured.imageAlt} fill priority sizes="100vw" className={styles.heroImage} />
          <div className={styles.heroShade} />
          <div className={styles.heroContent}>
            <p className={styles.kicker}>ECAD DESIGN ARCHITECTS · LAGOS, NIGERIA</p>
            <h1>Architecture shaped by context, purpose and people.</h1>
            <Link href={`/work/${featured.slug}`} className={styles.heroLink}>Explore featured project <span>↗</span></Link>
          </div>
          <div className={styles.heroFoot}><span>01 / FEATURED WORK</span><span>{featured.title} · {featured.location}</span></div>
        </section>
      ) : (
        <section className={styles.heroFallback}><p>ECAD DESIGN ARCHITECTS</p><h1>Architecture shaped by context, purpose and people.</h1></section>
      )}

      <section className={styles.intro}>
        <p className={styles.sectionLabel}>01 — THE PRACTICE</p>
        <div><h2>Designing places that shape how we live.</h2><p>We bring together architecture, planning and design to create enduring environments rooted in their context and made for the people who use them.</p><Link href="/culture" className={styles.textLink}>Discover ECAD <span>↗</span></Link></div>
      </section>

      <section className={styles.work} id="work">
        <div className={styles.sectionHeading}><div><p className={styles.sectionLabel}>02 — SELECTED WORK</p><h2>Projects</h2></div><Link href="/work" className={styles.textLink}>View all projects <span>↗</span></Link></div>
        <div className={styles.projectGrid}>
          {secondary.map((project, index) => (
            <Link href={`/work/${project.slug}`} className={`${styles.projectCard} ${index === 0 ? styles.projectWide : ""}`} key={project.slug}>
              <div className={styles.projectImage}><Image src={project.imageSrc} alt={project.imageAlt} fill sizes="(max-width: 760px) 100vw, 50vw" /></div>
              <div className={styles.projectMeta}><div><h3>{project.title}</h3><p>{[project.category, project.location].filter(Boolean).join(" · ")}</p></div><span>↗</span></div>
            </Link>
          ))}
        </div>
      </section>

      <section className={styles.ideas}>
        <div><p className={styles.sectionLabel}>03 — IDEAS & PERSPECTIVES</p><h2>Beyond the built environment.</h2><p>Explore the thinking, stories and milestones that continue to shape our practice.</p></div>
        <div className={styles.ideaLinks}><Link href="/publications"><span>01</span><strong>Publications</strong><b>↗</b></Link><Link href="/culture"><span>02</span><strong>Stories & Culture</strong><b>↗</b></Link><Link href="/work"><span>03</span><strong>Research through practice</strong><b>↗</b></Link></div>
      </section>

      <section className={styles.people}>
        <div className={styles.peopleCopy}><p className={styles.sectionLabel}>04 — PEOPLE & CULTURE</p><h2>Good work is made together.</h2><p>Our practice is built on collaboration, curiosity and the shared ambition to make a lasting contribution to the places around us.</p><Link href="/team" className={styles.lightLink}>Meet the team <span>↗</span></Link></div>
        <div className={styles.peopleImage}><Image src="/practice-collaboration.jpg" alt="ECAD design team collaborating" fill sizes="(max-width: 760px) 100vw, 55vw" /></div>
      </section>

      <footer className={styles.footer}><div><p className={styles.sectionLabel}>ECAD DESIGN ARCHITECTS</p><h2>Let’s make something meaningful.</h2><Link href="/contact" className={styles.lightLink}>Start a conversation <span>↗</span></Link></div><div className={styles.footerBottom}><span>Lagos, Nigeria</span><span>Architecture · Planning · Design</span><span>© ECAD Architects</span></div></footer>
    </main>
  );
}
