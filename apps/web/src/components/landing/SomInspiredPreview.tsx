"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

import type { WorkProject } from "@/components/work/types";

const navigation = [
  { label: "Work", href: "/work" },
  { label: "Culture", href: "/culture" },
  { label: "Publications", href: "/publications" },
  { label: "Team", href: "/team" },
  { label: "Contact", href: "/contact" },
] as const;

const practiceAreas = [
  {
    title: "Architecture",
    detail: "Residential · Commercial · Hospitality",
    image: "/practice-architectural-design.jpg",
  },
  {
    title: "Master Planning",
    detail: "Urban strategy · Landscape · Infrastructure",
    image: "/practice-master-planning.jpg",
  },
  {
    title: "Collaborative Design",
    detail: "Research · Workshops · Coordination",
    image: "/practice-collaboration.jpg",
  },
  {
    title: "Technical Delivery",
    detail: "Documentation · Detailing · Delivery",
    image: "/practice-technical-delivery.jpg",
  },
];

export default function SomInspiredPreview({
  projects,
}: {
  projects: readonly WorkProject[];
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const activeProject = projects[activeIndex] ?? projects[0];
  const otherProjects = projects.filter((_, index) => index !== activeIndex);
  const heroImage = activeProject?.imageSrc ?? "/practice-architectural-design.jpg";

  const changeProject = (direction: -1 | 1) => {
    if (projects.length < 2) return;
    setActiveIndex((current) => (current + direction + projects.length) % projects.length);
  };

  return (
    <main className="som-preview flex-1 bg-white text-[#171a17]">
      <section className="relative isolate min-h-[720px] h-[100svh] max-h-[1100px] overflow-hidden bg-[#27352e] text-white">
        <Image
          src={heroImage}
          alt={activeProject?.imageAlt ?? "ECAD architectural project"}
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/5 to-black/55" />

        <header className="absolute inset-x-0 top-0 z-20 border-b border-white/20">
          <div className="mx-auto flex h-[78px] max-w-[1800px] items-center justify-between px-6 md:px-10 xl:px-16">
            <Link href="/" aria-label="ECAD Architects home" className="relative z-30">
              <Image src="/ecad-full-logo-white.svg" alt="ECAD Architects" width={126} height={34} className="h-auto w-[104px] md:w-[126px]" unoptimized />
            </Link>

            <nav aria-label="Main navigation" className="hidden items-center gap-8 lg:flex xl:gap-11">
              {navigation.map((item) => (
                <Link key={item.href} href={item.href} className="group relative py-3 text-[13px] font-medium tracking-[0.015em] text-white/95 transition-colors hover:text-[#FFF684]">
                  {item.label}
                  <span className="absolute inset-x-0 bottom-1 h-px origin-left scale-x-0 bg-[#FFF684] transition-transform duration-300 group-hover:scale-x-100" />
                </Link>
              ))}
            </nav>

            <button
              type="button"
              aria-expanded={menuOpen}
              aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
              onClick={() => setMenuOpen((open) => !open)}
              className="relative z-30 flex size-11 flex-col items-center justify-center gap-[5px] border border-white/55 lg:hidden"
            >
              <span className="h-px w-5 bg-white" />
              <span className="h-px w-5 bg-white" />
            </button>
          </div>
          {menuOpen ? (
            <nav aria-label="Mobile navigation" className="absolute inset-x-0 top-full z-20 grid gap-0 border-t border-white/15 bg-[#17251d]/95 px-6 py-4 backdrop-blur-xl lg:hidden">
              {navigation.map((item) => (
                <Link key={item.href} href={item.href} onClick={() => setMenuOpen(false)} className="border-b border-white/15 py-4 text-sm text-white">
                  {item.label}
                </Link>
              ))}
            </nav>
          ) : null}
        </header>

        <div className="absolute inset-x-0 bottom-0 z-10 mx-auto flex max-w-[1800px] flex-col gap-8 px-6 pb-12 md:px-10 md:pb-16 xl:px-16">
          <div className="max-w-4xl">
            <p className="mb-5 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#FFF684]">ECAD Design Architects · Lagos, Nigeria</p>
            <h1 className="max-w-5xl font-display text-[clamp(3.2rem,8.2vw,8.5rem)] font-medium leading-[0.91] tracking-[-0.055em]">
              Architecture shaped by context.
            </h1>
            <p className="mt-6 max-w-xl text-sm leading-6 text-white/85 md:text-base">
              We create enduring places through considered design, technical rigour and a deep understanding of people and place.
            </p>
            <Link href="/work" className="mt-8 inline-flex items-center gap-5 border-b border-[#FFF684] pb-2 text-xs font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:text-[#FFF684]">
              Explore our work <span aria-hidden="true">↗</span>
            </Link>
          </div>

          <div className="flex items-end justify-between border-t border-white/35 pt-4">
            <div className="min-w-0">
              <p className="text-[9px] uppercase tracking-[0.2em] text-white/65">Featured project</p>
              <p className="mt-1 truncate text-base font-medium md:text-xl">{activeProject?.title ?? "Selected ECAD projects"}</p>
              {activeProject ? <p className="mt-1 text-[11px] text-white/70">{[activeProject.category, activeProject.location, activeProject.year].filter(Boolean).join(" · ")}</p> : null}
            </div>
            {projects.length > 1 ? (
              <div className="flex shrink-0 items-center gap-3">
                <span className="mr-2 text-[10px] tabular-nums text-white/75">{String(activeIndex + 1).padStart(2, "0")} / {String(projects.length).padStart(2, "0")}</span>
                <button type="button" onClick={() => changeProject(-1)} aria-label="Previous featured project" className="grid size-10 place-items-center border border-white/55 text-xl transition-colors hover:border-[#FFF684] hover:text-[#FFF684]">←</button>
                <button type="button" onClick={() => changeProject(1)} aria-label="Next featured project" className="grid size-10 place-items-center border border-white/55 text-xl transition-colors hover:border-[#FFF684] hover:text-[#FFF684]">→</button>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1800px] gap-10 px-6 py-20 md:grid-cols-[0.8fr_1.2fr] md:px-10 md:py-28 xl:px-16">
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#14843b]">The practice</p>
        <div>
          <h2 className="max-w-5xl font-display text-[clamp(2.3rem,5.3vw,5.4rem)] font-medium leading-[1.02] tracking-[-0.05em]">
            We bring ideas, disciplines and people together to shape the built environment.
          </h2>
          <div className="mt-8 flex flex-col gap-6 border-t border-black/15 pt-5 md:flex-row md:items-start md:justify-between">
            <p className="max-w-xl text-sm leading-6 text-black/65">
              Grounded in experience and driven by progression, ECAD creates architecture that responds to people, context and time. Every project reflects a commitment to thoughtful design, technical excellence and enduring impact.
            </p>
            <Link href="/culture" className="shrink-0 border-b border-[#14843b] pb-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#14843b] hover:text-black">
              Discover ECAD <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-[#f2f2ef] px-6 py-16 md:px-10 md:py-24 xl:px-16">
        <div className="mx-auto max-w-[1800px]">
          <div className="mb-10 flex items-end justify-between gap-6">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#14843b]">Selected work</p>
              <h2 className="mt-3 font-display text-[clamp(2.5rem,5vw,5rem)] leading-none tracking-[-0.05em]">Projects</h2>
            </div>
            <Link href="/work" className="hidden border-b border-[#14843b] pb-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#14843b] md:inline-block">View all projects ↗</Link>
          </div>
          {projects.length ? (
            <div className="grid gap-5 md:grid-cols-2">
              {(activeProject ? [activeProject, ...otherProjects] : otherProjects).slice(0, 4).map((project, index) => (
                <Link key={project.slug} href={`/work/${project.slug}`} className={`group block ${index === 0 ? "md:col-span-2" : ""}`}>
                  <div className={`relative overflow-hidden bg-[#d8d8d2] ${index === 0 ? "aspect-[2.05/1]" : "aspect-[1.35/1]"}`}>
                    <Image src={project.imageSrc} alt={project.imageAlt} fill sizes={index === 0 ? "90vw" : "(min-width: 768px) 45vw, 90vw"} className="object-cover transition-transform duration-700 group-hover:scale-[1.035]" />
                    <span className="absolute bottom-4 right-4 grid size-10 place-items-center rounded-full bg-white text-lg text-black opacity-0 transition-opacity group-hover:opacity-100">↗</span>
                  </div>
                  <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-black/15 py-4">
                    <h3 className="text-lg font-medium tracking-[-0.025em] md:text-xl">{project.title}</h3>
                    <p className="text-[10px] uppercase tracking-[0.12em] text-black/55">{[project.category, project.location].filter(Boolean).join(" · ")}</p>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-sm text-black/60">Featured projects will appear here when available.</p>
          )}
          <Link href="/work" className="mt-8 inline-block border-b border-[#14843b] pb-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#14843b] md:hidden">View all projects ↗</Link>
        </div>
      </section>

      <section id="expertise" className="mx-auto max-w-[1800px] px-6 py-20 md:px-10 md:py-28 xl:px-16">
        <div className="mb-10 grid gap-5 md:grid-cols-[0.8fr_1.2fr]">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#14843b]">What we do</p>
          <div>
            <h2 className="font-display text-[clamp(2.5rem,5vw,5rem)] leading-none tracking-[-0.05em]">Expertise across scales.</h2>
            <p className="mt-5 max-w-xl text-sm leading-6 text-black/60">From individual buildings to wider environments, our work is informed by context, collaboration and considered delivery.</p>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {practiceAreas.map((area, index) => (
            <Link href="/culture" key={area.title} className="group">
              <div className="relative aspect-[4/5] overflow-hidden bg-[#e4e4df]">
                <Image src={area.image} alt={area.title} fill sizes="(min-width: 1024px) 23vw, (min-width: 640px) 45vw, 90vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
              </div>
              <p className="mt-4 text-lg font-medium tracking-[-0.025em]">{String(index + 1).padStart(2, "0")} / {area.title}</p>
              <p className="mt-2 text-[10px] leading-5 text-black/55">{area.detail}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-[#17251d] text-white">
        <div className="mx-auto grid max-w-[1800px] gap-10 px-6 py-16 md:grid-cols-2 md:items-center md:px-10 md:py-24 xl:px-16">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#FFF684]">Ideas · People · Practice</p>
            <h2 className="mt-5 max-w-2xl font-display text-[clamp(2.5rem,5.2vw,5.3rem)] leading-[0.98] tracking-[-0.05em]">A practice shaped by people and ideas.</h2>
            <p className="mt-6 max-w-lg text-sm leading-6 text-white/65">Explore the thinking, collaborations and milestones behind ECAD Architects.</p>
            <div className="mt-8 flex flex-wrap gap-6">
              <Link href="/team" className="border-b border-[#FFF684] pb-2 text-xs font-semibold uppercase tracking-[0.14em] hover:text-[#FFF684]">Meet the team ↗</Link>
              <Link href="/culture" className="border-b border-white/45 pb-2 text-xs font-semibold uppercase tracking-[0.14em] hover:text-[#FFF684]">Our culture ↗</Link>
            </div>
          </div>
          <Link href="/publications" className="group relative block overflow-hidden bg-[#27352e]">
            <div className="relative aspect-[1.35/1]">
              <Image src="/Front%20cover.png" alt="Thirty Years of Impact commemorative publication" fill sizes="(min-width: 768px) 45vw, 90vw" className="object-contain p-8 transition-transform duration-700 group-hover:scale-[1.025]" />
            </div>
            <div className="flex items-center justify-between border-t border-white/20 px-5 py-4">
              <div>
                <p className="text-[9px] uppercase tracking-[0.18em] text-[#FFF684]">ECAD publication</p>
                <p className="mt-1 text-base">Thirty Years of Impact</p>
              </div>
              <span aria-hidden="true" className="text-xl">↗</span>
            </div>
          </Link>
        </div>
      </section>

      <section className="mx-auto flex max-w-[1800px] flex-col gap-8 px-6 py-20 md:flex-row md:items-end md:justify-between md:px-10 md:py-28 xl:px-16">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#14843b]">Start a conversation</p>
          <h2 className="mt-4 max-w-4xl font-display text-[clamp(3rem,7vw,7rem)] leading-[0.92] tracking-[-0.055em]">Let’s shape what comes next.</h2>
        </div>
        <Link href="/contact" className="inline-flex w-fit items-center gap-8 border-b border-[#14843b] pb-3 text-xs font-semibold uppercase tracking-[0.15em] text-[#14843b] hover:text-black">Contact ECAD <span aria-hidden="true">↗</span></Link>
      </section>

      <footer className="border-t border-black/15 px-6 py-8 md:px-10 xl:px-16">
        <div className="mx-auto flex max-w-[1800px] flex-col gap-5 text-[10px] text-black/55 md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} ECAD DESIGN ARCHITECTS</p>
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            {navigation.map((item) => <Link key={item.href} href={item.href} className="hover:text-[#14843b]">{item.label}</Link>)}
          </div>
        </div>
      </footer>
    </main>
  );
}
