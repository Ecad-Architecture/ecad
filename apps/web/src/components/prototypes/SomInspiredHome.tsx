"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { WorkProject } from "@/components/work/types";
import styles from "./SomInspiredHome.module.css";

const navigation = [
  { label: "Projects", items: [{ label: "All projects", href: "/work" }] },
  { label: "Ideas", items: [{ label: "Publications", href: "/publications" }, { label: "Culture", href: "/culture" }] },
  { label: "People", items: [{ label: "Our team", href: "/team" }] },
  { label: "News", items: [{ label: "Latest stories", href: "/culture" }] },
  { label: "About", items: [{ label: "Our practice", href: "/culture" }, { label: "Contact", href: "/contact" }] },
];
export default function SomInspiredHome({ projects }: { projects: readonly WorkProject[] }) {
  const [activeSlide, setActiveSlide] = useState(0);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [paused, setPaused] = useState(false);
  const slides = projects.slice(0, 4);
  const featured = slides[activeSlide] ?? projects[0];
  const listings = projects.slice(0, 6);
  useEffect(() => {
    document.body.dataset.ecadPrototype = "true";
    return () => { delete document.body.dataset.ecadPrototype; };
  }, []);
  useEffect(() => {
    if (paused || slides.length < 2) return;
    const timer = window.setInterval(() => setActiveSlide((current) => (current + 1) % slides.length), 6500);
    return () => window.clearInterval(timer);
  }, [paused, slides.length]);
  return (
    <main className={styles.site} data-ecad-prototype onMouseLeave={() => setOpenMenu(null)}>
      <header className={styles.header}>
        <Link href="/" className={styles.wordmark} aria-label="ECAD Architects home"><span>ECAD</span><small>DESIGN ARCHITECTS</small></Link>
        <nav className={styles.nav} aria-label="Main navigation">
          {navigation.map((item) => <div className={styles.navItem} key={item.label}>
            <button type="button" aria-expanded={openMenu === item.label} onClick={() => setOpenMenu(openMenu === item.label ? null : item.label)} onMouseEnter={() => setOpenMenu(item.label)}>{item.label}<span className={styles.chevron}>⌄</span></button>
            {openMenu === item.label && <div className={styles.dropdown}>{item.items.map((child) => <Link key={child.href + child.label} href={child.href} onClick={() => setOpenMenu(null)}>{child.label}</Link>)}</div>}
          </div>)}
        </nav>
        <div className={styles.headerRight}><span>NG</span><i /><Link href="/contact">Contact</Link><button aria-label="Search" className={styles.search}>⌕</button></div>
        <button className={styles.mobileMenu} onClick={() => setOpenMenu(openMenu ? null : "mobile")} aria-expanded={openMenu === "mobile"}>Menu <span>☰</span></button>
      </header>
      {openMenu === "mobile" && <nav className={styles.mobilePanel}>{navigation.map((item) => item.items.map((child) => <Link href={child.href} key={child.label} onClick={() => setOpenMenu(null)}>{item.label} — {child.label}</Link>))}<Link href="/contact">Contact</Link></nav>}
      {featured ? <section className={styles.hero} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
        <Image key={featured.imageSrc} src={featured.imageSrc} alt={featured.imageAlt} fill priority sizes="100vw" className={styles.heroImage} />
        <div className={styles.heroShade} />
        <div className={styles.heroCaption}><p>{featured.category || "Featured project"}</p><Link href={`/work/${featured.slug}`}><h1>{featured.title}</h1></Link><span>{[featured.location, featured.year].filter(Boolean).join(" · ")}</span></div>
        <div className={styles.heroControls}><div className={styles.dots}>{slides.map((slide, index) => <button key={slide.slug} aria-label={`Show featured project ${index + 1}`} aria-current={activeSlide === index} onClick={() => setActiveSlide(index)} />)}</div><button className={styles.pause} onClick={() => setPaused(!paused)} aria-label={paused ? "Play slideshow" : "Pause slideshow"}>{paused ? "▶" : "Ⅱ"}</button></div>
      </section> : <section className={styles.emptyHero}><p>ECAD DESIGN ARCHITECTS</p><h1>Architecture shaped by context, purpose and people.</h1></section>}
      <section className={styles.projectsSection}><div className={styles.sectionTop}><p>Selected work</p><Link href="/work">Explore all projects ↗</Link></div><div className={styles.projectList}>
        {listings.map((project, index) => <Link href={`/work/${project.slug}`} className={styles.projectRow} key={project.slug}><div className={styles.projectThumb}><Image src={project.imageSrc} alt={project.imageAlt} fill sizes="(max-width: 700px) 38vw, 220px" /></div><div className={styles.projectTitle}><span>{String(index + 1).padStart(2, "0")}</span><h2>{project.title}</h2><p>{[project.category, project.location].filter(Boolean).join(" · ")}</p></div><span className={styles.projectYear}>{project.year}</span><span className={styles.arrow}>↗</span></Link>)}
      </div></section>
      <section className={styles.practice}><div className={styles.practiceTitle}><p>ECAD Architects</p><h2>Architecture in Nigeria.<br />A practice shaped by people, places and possibility.</h2></div><div className={styles.practiceBody}><p>We bring together architecture, planning and design to create considered places that respond to their context and stand the test of time.</p><Link href="/culture">Discover our practice ↗</Link></div></section>
      <section className={styles.people}><div className={styles.peopleImage}><Image src="/practice-collaboration.jpg" alt="Design team collaborating around a table" fill sizes="55vw" /></div><div className={styles.peopleText}><p>People</p><h2>Good architecture is a collective endeavour.</h2><Link href="/team">Meet our people ↗</Link></div></section>
      <section className={styles.news}><div className={styles.newsIntro}><p>News & ideas</p><h2>Perspectives from our practice.</h2><Link href="/culture">Explore stories ↗</Link></div><Link href="/publications" className={styles.publicationFeature}><div className={styles.publicationImage}><Image src="/Front%20cover.png" alt="ECAD commemorative publication cover" fill sizes="60vw" /></div><div><span>Publication · 2025</span><h3>Thirty Years of Impact</h3><p>Three decades of people, places and practice.</p></div></Link></section>
      <footer className={styles.footer}><div className={styles.footerMain}><p>ECAD DESIGN ARCHITECTS</p><h2>Let’s make something meaningful.</h2><Link href="/contact">Contact ECAD ↗</Link></div><div className={styles.footerBottom}><span>Lagos, Nigeria</span><span>Architecture · Planning · Design</span><span>© ECAD Architects</span></div></footer>
    </main>
  );
}