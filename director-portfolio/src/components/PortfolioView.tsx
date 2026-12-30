"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Award,
  ChevronDown,
  Clapperboard,
  Film,
  Lock,
  Mail,
  MapPin,
  Menu,
  Phone,
  Play,
  ScrollText,
  X,
} from "lucide-react";
import { fetchPortfolioSnapshot } from "@/lib/firebase/portfolio-service";
import {
  SEED_AWARDS,
  SEED_PROFILE,
  SEED_SCREENPLAYS,
  SEED_WORKS,
} from "@/lib/seed-data";
import { getVideoEmbedUrl } from "@/lib/media";
import type {
  AwardItem,
  ProfileData,
  ScreenplayItem,
  WorkItem,
} from "@/types/portfolio";
import { WorkModal } from "./WorkModal";
import { ContactForm } from "./ContactForm";

export function PortfolioView() {
  const [profile, setProfile] = useState<ProfileData>(SEED_PROFILE);
  const [works, setWorks] = useState<WorkItem[]>(SEED_WORKS);
  const [screenplays, setScreenplays] =
    useState<ScreenplayItem[]>(SEED_SCREENPLAYS);
  const [awards, setAwards] = useState<AwardItem[]>(SEED_AWARDS);
  const [dataSource, setDataSource] = useState<"loading" | "firestore" | "seed">(
    "loading"
  );

  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [selectedWork, setSelectedWork] = useState<WorkItem | null>(null);
  const [expandedScript, setExpandedScript] = useState<string | null>(
    SEED_SCREENPLAYS[0]?.id ?? null
  );
  const [reelOpen, setReelOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    let mounted = true;
    fetchPortfolioSnapshot().then((snapshot) => {
      if (!mounted) return;
      setProfile(snapshot.profile);
      setWorks(snapshot.works);
      setScreenplays(snapshot.screenplays);
      setAwards(snapshot.awards);
      setDataSource(snapshot.source);
      if (snapshot.screenplays.length > 0) {
        setExpandedScript(snapshot.screenplays[0].id);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(works.map((w) => w.category)));
    return ["All", ...unique];
  }, [works]);

  const filteredWorks = useMemo(() => {
    if (activeCategory === "All") return works;
    return works.filter((w) => w.category === activeCategory);
  }, [works, activeCategory]);

  const reelEmbedUrl = getVideoEmbedUrl(profile.showreelUrl);

  const activeSocials = useMemo(() => {
    const entries: { label: string; url: string }[] = [
      { label: "Instagram", url: profile.socials.instagram },
      { label: "IMDb", url: profile.socials.imdb },
      { label: "Letterboxd", url: profile.socials.letterboxd },
      { label: "Vimeo", url: profile.socials.vimeo },
      { label: "YouTube", url: profile.socials.youtube },
      { label: "LinkedIn", url: profile.socials.linkedin },
      { label: "X / Twitter", url: profile.socials.twitter },
    ];
    return entries.filter((e) => e.url && e.url.trim().length > 0);
  }, [profile.socials]);

  const navItems = [
    { label: "Works", href: "#works" },
    { label: "Screenplays", href: "#screenplays" },
    { label: "About", href: "#about" },
    { label: "Recognition", href: "#recognition" },
    { label: "Contact", href: "#contact" },
  ];

  return (
    <div className="relative min-h-screen bg-[#09090b] text-[#f5f0e8]">
      {/* Fixed Cinema Navigation */}
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
          scrolled
            ? "border-b border-[#f5f0e8]/10 bg-[#09090b]/90 backdrop-blur-md py-4"
            : "bg-gradient-to-b from-[#09090b]/85 to-transparent py-6"
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 md:px-10">
          <a
            href="#top"
            className="flex items-center gap-3 group"
            aria-label="Home"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-sm border border-[#d4a359]/50 font-mono-script text-[10px] tracking-widest text-[#d4a359] transition group-hover:bg-[#d4a359] group-hover:text-[#09090b]">
              {profile.shortName || "NWS"}
            </span>
            <span className="font-mono-script text-xs uppercase tracking-[0.26em] text-[#f5f0e8]">
              {profile.name}
            </span>
          </a>

          <nav className="hidden md:flex items-center gap-8">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="font-mono-script text-[11px] uppercase tracking-[0.22em] text-[#a19d94] transition hover:text-[#f5f0e8]"
              >
                {item.label}
              </a>
            ))}
            <Link
              href="/admin"
              title="Director Admin Studio"
              className="inline-flex items-center gap-1.5 rounded-sm border border-[#f5f0e8]/15 px-3 py-1.5 font-mono-script text-[10px] uppercase tracking-[0.2em] text-[#a19d94] transition hover:border-[#d4a359] hover:text-[#d4a359]"
            >
              <Lock className="h-3 w-3" />
              Admin
            </Link>
          </nav>

          <button
            className="md:hidden text-[#f5f0e8] p-1"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-b border-[#f5f0e8]/10 bg-[#0d0d11] px-6 py-6 space-y-4">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="block font-mono-script text-xs uppercase tracking-[0.25em] text-[#f5f0e8]/85 hover:text-[#d4a359]"
              >
                {item.label}
              </a>
            ))}
            <Link
              href="/admin"
              onClick={() => setMobileMenuOpen(false)}
              className="inline-flex items-center gap-2 pt-2 font-mono-script text-xs uppercase tracking-[0.25em] text-[#d4a359]"
            >
              <Lock className="h-3.5 w-3.5" /> Admin Studio
            </Link>
          </div>
        )}
      </header>

      {/* HERO SECTION */}
      <section
        id="top"
        className="relative flex min-h-screen flex-col justify-between overflow-hidden pt-32 pb-12"
      >
        <div className="hero-vignette pointer-events-none absolute inset-0" />
        {/* Subtle widescreen frame lines */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-6 md:inset-x-10 top-24 bottom-10 border-x border-[#f5f0e8]/[0.05]"
        />

        <div className="relative z-10 mx-auto my-auto w-full max-w-7xl px-6 md:px-10">
          <div className="max-w-5xl">
            <div className="mb-8 flex flex-wrap items-center gap-4 font-mono-script text-[11px] uppercase tracking-[0.28em] text-[#d4a359]">
              <span className="inline-block h-px w-10 bg-[#d4a359]/70" />
              <span>{profile.roles.join("  ·  ")}</span>
            </div>

            <h1 className="font-display text-5xl sm:text-7xl md:text-8xl lg:text-[6.8rem] font-light leading-[0.94] tracking-[-0.02em] text-[#f5f0e8]">
              {profile.name}
            </h1>

            <p className="font-display mt-8 max-w-3xl text-2xl sm:text-3xl md:text-4xl font-light italic leading-[1.2] text-[#f5f0e8]/90">
              {profile.heroHeadline}
            </p>

            <p className="mt-6 max-w-2xl text-sm md:text-base leading-relaxed text-[#a19d94]">
              {profile.heroSubheadline}
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-4">
              <a
                href="#works"
                className="inline-flex items-center gap-2.5 rounded-sm bg-[#d4a359] px-7 py-3.5 font-mono-script text-[11px] font-medium uppercase tracking-[0.22em] text-[#09090b] transition hover:bg-[#e3b771]"
              >
                <Clapperboard className="h-3.5 w-3.5" />
                Explore Works
              </a>

              {profile.showreelUrl ? (
                <button
                  onClick={() => setReelOpen(true)}
                  className="inline-flex items-center gap-2.5 rounded-sm border border-[#f5f0e8]/25 bg-transparent px-7 py-3.5 font-mono-script text-[11px] uppercase tracking-[0.22em] text-[#f5f0e8] transition hover:border-[#d4a359] hover:text-[#d4a359] cursor-pointer"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  Watch Showreel
                </button>
              ) : (
                <a
                  href="#screenplays"
                  className="inline-flex items-center gap-2.5 rounded-sm border border-[#f5f0e8]/25 bg-transparent px-7 py-3.5 font-mono-script text-[11px] uppercase tracking-[0.22em] text-[#f5f0e8] transition hover:border-[#d4a359] hover:text-[#d4a359]"
                >
                  <ScrollText className="h-3.5 w-3.5" />
                  Read Screenplays
                </a>
              )}

              <a
                href="#contact"
                className="px-3 py-3 font-mono-script text-[11px] uppercase tracking-[0.22em] text-[#a19d94] transition hover:text-[#f5f0e8]"
              >
                Get in Touch →
              </a>
            </div>
          </div>
        </div>

        {/* Hero Footer Metadata Strip */}
        <div className="relative z-10 mx-auto mt-16 w-full max-w-7xl px-6 md:px-10">
          <div className="flex flex-col gap-4 border-t border-[#f5f0e8]/12 pt-6 sm:flex-row sm:items-center sm:justify-between font-mono-script text-[10px] uppercase tracking-[0.22em] text-[#a19d94]">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              <span className="inline-flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#d4a359] animate-pulse" />
                {profile.availability}
              </span>
              {profile.location && (
                <span className="inline-flex items-center gap-1.5 text-[#6e6a62]">
                  <MapPin className="h-3 w-3" /> {profile.location}
                </span>
              )}
            </div>
            <div className="flex items-center gap-5 text-[#6e6a62]">
              <span>2.39:1 / 1.85:1</span>
              <span>{works.length} Films</span>
              <span>{screenplays.length} Scripts</span>
            </div>
          </div>
        </div>
      </section>

      {/* SELECTED WORKS SECTION */}
      <section
        id="works"
        className="border-t border-[#f5f0e8]/10 bg-[#0b0b0e] py-24 md:py-32"
      >
        <div className="mx-auto max-w-7xl px-6 md:px-10">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between mb-14">
            <div>
              <p className="font-mono-script text-[11px] uppercase tracking-[0.28em] text-[#d4a359]">
                01 / Filmography
              </p>
              <h2 className="font-display mt-3 text-5xl md:text-6xl font-light tracking-tight text-[#f5f0e8]">
                Selected Works
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`rounded-sm border px-4 py-1.5 font-mono-script text-[10px] uppercase tracking-[0.2em] transition cursor-pointer ${
                    activeCategory === cat
                      ? "border-[#d4a359] bg-[#d4a359] text-[#09090b]"
                      : "border-[#f5f0e8]/15 text-[#a19d94] hover:border-[#f5f0e8]/40 hover:text-[#f5f0e8]"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {filteredWorks.length === 0 ? (
            <div className="rounded-sm border border-[#f5f0e8]/10 py-20 text-center text-sm text-[#a19d94]">
              No projects in this category yet.
            </div>
          ) : (
            <div className="grid gap-8 md:grid-cols-2">
              {filteredWorks.map((work, index) => (
                <article
                  key={work.id}
                  onClick={() => setSelectedWork(work)}
                  className={`group cursor-pointer overflow-hidden rounded-sm border border-[#f5f0e8]/12 bg-[#111114] transition duration-500 hover:border-[#d4a359]/50 ${
                    index === 0 && activeCategory === "All"
                      ? "md:col-span-2"
                      : ""
                  }`}
                >
                  <div
                    className={`relative w-full overflow-hidden bg-[#09090b] ${
                      index === 0 && activeCategory === "All"
                        ? "aspect-[16/9] md:aspect-[21/9]"
                        : "aspect-[16/10]"
                    }`}
                  >
                    {work.posterUrl ? (
                      <img
                        src={work.posterUrl}
                        alt={work.title}
                        className="h-full w-full object-cover opacity-90 transition duration-700 group-hover:scale-105 group-hover:opacity-100"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#1b1814] via-[#101014] to-[#09090b] p-6 text-center transition duration-700 group-hover:scale-[1.02]">
                        <span className="font-mono-script text-[10px] uppercase tracking-[0.32em] text-[#d4a359]/80">
                          {work.aspectRatio || "2.39:1"} · {work.year}
                        </span>
                        <h3 className="font-display mt-3 text-3xl md:text-5xl font-light italic text-[#f5f0e8]/90">
                          {work.title}
                        </h3>
                        <span className="mt-4 h-px w-12 bg-[#d4a359]/40 transition-all duration-500 group-hover:w-24 group-hover:bg-[#d4a359]" />
                      </div>
                    )}

                    <div className="absolute inset-0 bg-gradient-to-t from-[#09090b]/90 via-[#09090b]/15 to-transparent" />

                    <div className="absolute top-4 left-4 flex flex-wrap gap-2">
                      <span className="rounded-sm border border-[#f5f0e8]/20 bg-black/65 px-2.5 py-1 font-mono-script text-[10px] uppercase tracking-[0.18em] text-[#f5f0e8] backdrop-blur-sm">
                        {work.category}
                      </span>
                      {work.featured && (
                        <span className="rounded-sm border border-[#d4a359]/50 bg-[#d4a359]/15 px-2.5 py-1 font-mono-script text-[10px] uppercase tracking-[0.18em] text-[#d4a359] backdrop-blur-sm">
                          Featured
                        </span>
                      )}
                    </div>

                    <div className="absolute bottom-4 right-4 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#f5f0e8]/25 bg-black/60 text-[#f5f0e8] opacity-80 transition group-hover:border-[#d4a359] group-hover:bg-[#d4a359] group-hover:text-[#09090b] group-hover:opacity-100">
                      <ArrowUpRight className="h-4 w-4" />
                    </div>
                  </div>

                  <div className="p-6 md:p-8">
                    <div className="flex flex-wrap items-center justify-between gap-2 font-mono-script text-[10px] uppercase tracking-[0.2em] text-[#a19d94]">
                      <span>
                        {work.role} · {work.year}
                      </span>
                      <span className="text-[#d4a359]">
                        {work.runtime} · {work.status}
                      </span>
                    </div>
                    <h3 className="font-display mt-3 text-3xl md:text-4xl font-light text-[#f5f0e8] transition group-hover:text-[#d4a359]">
                      {work.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-[#a19d94] line-clamp-2 max-w-3xl">
                      {work.logline}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* SCREENPLAYS SECTION */}
      <section
        id="screenplays"
        className="border-t border-[#f5f0e8]/10 bg-[#09090b] py-24 md:py-32"
      >
        <div className="mx-auto max-w-7xl px-6 md:px-10">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between mb-14">
            <div>
              <p className="font-mono-script text-[11px] uppercase tracking-[0.28em] text-[#d4a359]">
                02 / Screenwriting
              </p>
              <h2 className="font-display mt-3 text-5xl md:text-6xl font-light tracking-tight text-[#f5f0e8]">
                Scripts &amp; Loglines
              </h2>
            </div>
            <p className="max-w-md text-sm text-[#a19d94]">
              Original feature screenplays, shorts, and series pilots available
              for reading upon request.
            </p>
          </div>

          <div className="space-y-5">
            {screenplays.map((script, idx) => {
              const isOpen = expandedScript === script.id;
              return (
                <div
                  key={script.id}
                  className="screenplay-sheet rounded-sm transition hover:border-[#d4a359]/35"
                >
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedScript(isOpen ? null : script.id)
                    }
                    className="w-full p-6 md:p-8 text-left cursor-pointer"
                  >
                    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-3 font-mono-script text-[10px] uppercase tracking-[0.22em] text-[#a19d94]">
                          <span className="text-[#d4a359]">
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                          <span>{script.format}</span>
                          <span className="text-[#6e6a62]">·</span>
                          <span>{script.genre}</span>
                          <span className="text-[#6e6a62]">·</span>
                          <span>{script.pages} Pages</span>
                        </div>
                        <h3 className="font-mono-script text-xl md:text-2xl tracking-[0.12em] text-[#f5f0e8]">
                          {script.title}
                        </h3>
                      </div>

                      <div className="flex items-center gap-4">
                        <span className="rounded-sm border border-[#d4a359]/35 bg-[#d4a359]/10 px-3 py-1 font-mono-script text-[10px] uppercase tracking-[0.2em] text-[#d4a359]">
                          {script.status}
                        </span>
                        <span className="font-mono-script text-xs text-[#6e6a62]">
                          {script.year}
                        </span>
                        <ChevronDown
                          className={`h-4 w-4 text-[#a19d94] transition-transform duration-300 ${
                            isOpen ? "rotate-180 text-[#d4a359]" : ""
                          }`}
                        />
                      </div>
                    </div>

                    <p className="mt-4 max-w-4xl text-sm leading-relaxed text-[#f5f0e8]/80">
                      {script.logline}
                    </p>
                  </button>

                  {isOpen && (
                    <div className="border-t border-[#f5f0e8]/10 px-6 pb-8 pt-6 md:px-8 grid gap-8 md:grid-cols-5">
                      <div className="md:col-span-2 space-y-4">
                        <div>
                          <p className="font-mono-script text-[10px] uppercase tracking-[0.22em] text-[#d4a359] mb-2">
                            Story Overview
                          </p>
                          <p className="text-sm leading-relaxed text-[#a19d94]">
                            {script.synopsis || "Full synopsis available upon request."}
                          </p>
                        </div>
                        {script.coWriters && (
                          <p className="font-mono-script text-[11px] text-[#a19d94]">
                            Co-writer: <span className="text-[#f5f0e8]">{script.coWriters}</span>
                          </p>
                        )}
                        <a
                          href="#contact"
                          className="inline-flex items-center gap-2 font-mono-script text-[11px] uppercase tracking-[0.2em] text-[#d4a359] hover:underline pt-1"
                        >
                          Request Full Script <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      </div>

                      {script.excerpt && (
                        <div className="md:col-span-3 rounded-sm border border-[#f5f0e8]/10 bg-[#09090b] p-5 md:p-6">
                          <p className="font-mono-script text-[9px] uppercase tracking-[0.25em] text-[#6e6a62] mb-3">
                            Sample Opening Pages
                          </p>
                          <pre className="font-mono-script text-xs leading-relaxed text-[#f5f0e8]/85 whitespace-pre-wrap overflow-x-auto">
                            {script.excerpt}
                          </pre>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ABOUT & DIRECTOR'S STATEMENT */}
      <section
        id="about"
        className="border-t border-[#f5f0e8]/10 bg-[#0b0b0e] py-24 md:py-32"
      >
        <div className="mx-auto max-w-7xl px-6 md:px-10">
          <div className="grid gap-12 lg:grid-cols-12 items-start">
            <div className="lg:col-span-5">
              <p className="font-mono-script text-[11px] uppercase tracking-[0.28em] text-[#d4a359] mb-4">
                03 / The Filmmaker
              </p>
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-sm border border-[#f5f0e8]/15 bg-[#111114]">
                {profile.portraitUrl ? (
                  <img
                    src={profile.portraitUrl}
                    alt={profile.name}
                    className="h-full w-full object-cover grayscale contrast-110 transition duration-700 hover:grayscale-0"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-b from-[#161512] to-[#09090b] p-8 text-center">
                    <Film className="h-8 w-8 text-[#d4a359]/60 mb-4" />
                    <p className="font-display text-5xl font-light tracking-widest text-[#f5f0e8]/85">
                      {profile.shortName || "NWS"}
                    </p>
                    <p className="mt-3 font-mono-script text-[10px] uppercase tracking-[0.25em] text-[#6e6a62]">
                      Portrait can be uploaded in Admin
                    </p>
                  </div>
                )}
              </div>
              <div className="mt-4 flex items-center justify-between font-mono-script text-[10px] uppercase tracking-[0.2em] text-[#6e6a62]">
                <span>{profile.name}</span>
                <span>{profile.location}</span>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-8 lg:pt-8">
              <h2 className="font-display text-4xl md:text-6xl font-light leading-[1.06] text-[#f5f0e8]">
                {profile.tagline}
              </h2>

              <blockquote className="border-l-2 border-[#d4a359] pl-6 py-1">
                <p className="font-display text-2xl md:text-3xl italic font-light leading-snug text-[#f5f0e8]/95">
                  “{profile.directorStatement}”
                </p>
                <footer className="mt-3 font-mono-script text-[10px] uppercase tracking-[0.25em] text-[#d4a359]">
                  Director&apos;s Statement
                </footer>
              </blockquote>

              <div className="space-y-4 text-sm md:text-base leading-relaxed text-[#a19d94] whitespace-pre-line">
                {profile.fullBio}
              </div>

              <div className="grid gap-8 pt-6 border-t border-[#f5f0e8]/10 sm:grid-cols-2">
                <div>
                  <h4 className="font-mono-script text-[10px] uppercase tracking-[0.25em] text-[#d4a359] mb-3">
                    Disciplines
                  </h4>
                  <ul className="space-y-2 text-sm text-[#f5f0e8]/85">
                    {profile.disciplines.map((d, i) => (
                      <li key={i} className="flex items-center gap-2.5">
                        <span className="h-1 w-1 rounded-full bg-[#d4a359]" />
                        {d}
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="font-mono-script text-[10px] uppercase tracking-[0.25em] text-[#d4a359] mb-3">
                    Cinematic Influences
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {profile.influences.map((inf, i) => (
                      <span
                        key={i}
                        className="rounded-sm border border-[#f5f0e8]/12 bg-[#141418] px-3 py-1.5 text-xs text-[#f5f0e8]/85"
                      >
                        {inf}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* RECOGNITION & AWARDS */}
      <section
        id="recognition"
        className="border-t border-[#f5f0e8]/10 bg-[#09090b] py-24"
      >
        <div className="mx-auto max-w-7xl px-6 md:px-10">
          <div className="mb-12">
            <p className="font-mono-script text-[11px] uppercase tracking-[0.28em] text-[#d4a359]">
              04 / Laurels &amp; Credits
            </p>
            <h2 className="font-display mt-3 text-4xl md:text-5xl font-light text-[#f5f0e8]">
              Recognition
            </h2>
          </div>

          <div className="divide-y divide-[#f5f0e8]/10 border-t border-b border-[#f5f0e8]/10">
            {awards.map((award) => (
              <div
                key={award.id}
                className="grid gap-3 py-6 md:grid-cols-12 md:items-center transition hover:bg-[#111114]/60 px-2"
              >
                <span className="md:col-span-1 font-mono-script text-xs text-[#d4a359]">
                  {award.year}
                </span>
                <div className="md:col-span-4 flex items-center gap-2.5 text-[#f5f0e8] font-medium">
                  <Award className="h-4 w-4 text-[#d4a359]/80 shrink-0" />
                  <span>{award.festival}</span>
                </div>
                <span className="md:col-span-4 text-sm text-[#a19d94]">
                  {award.honor}
                </span>
                <span className="md:col-span-3 md:text-right font-mono-script text-[11px] uppercase tracking-[0.16em] text-[#f5f0e8]/75">
                  {award.projectTitle}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CONTACT SECTION */}
      <section
        id="contact"
        className="border-t border-[#f5f0e8]/10 bg-[#0b0b0e] py-24 md:py-32"
      >
        <div className="mx-auto max-w-7xl px-6 md:px-10">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-8">
              <div>
                <p className="font-mono-script text-[11px] uppercase tracking-[0.28em] text-[#d4a359]">
                  05 / Inquiries
                </p>
                <h2 className="font-display mt-3 text-5xl md:text-6xl font-light leading-tight text-[#f5f0e8]">
                  Let&apos;s make something worth remembering.
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-[#a19d94]">
                  For screenplays, directing collaborations, writing rooms, or
                  general conversations about cinema — reach out directly.
                </p>
              </div>

              <div className="space-y-4 border-t border-[#f5f0e8]/10 pt-6">
                {profile.email && (
                  <a
                    href={`mailto:${profile.email}`}
                    className="flex items-center gap-3 text-sm text-[#f5f0e8]/90 transition hover:text-[#d4a359]"
                  >
                    <Mail className="h-4 w-4 text-[#d4a359]" />
                    {profile.email}
                  </a>
                )}
                {profile.phone && (
                  <a
                    href={`tel:${profile.phone.replace(/\s+/g, "")}`}
                    className="flex items-center gap-3 text-sm text-[#f5f0e8]/90 transition hover:text-[#d4a359]"
                  >
                    <Phone className="h-4 w-4 text-[#d4a359]" />
                    {profile.phone}
                  </a>
                )}
                {profile.location && (
                  <p className="flex items-center gap-3 text-sm text-[#a19d94]">
                    <MapPin className="h-4 w-4 text-[#d4a359]" />
                    {profile.location}
                  </p>
                )}
              </div>

              {activeSocials.length > 0 && (
                <div className="pt-2">
                  <p className="font-mono-script text-[10px] uppercase tracking-[0.24em] text-[#6e6a62] mb-3">
                    Profiles &amp; Links
                  </p>
                  <div className="flex flex-wrap gap-2.5">
                    {activeSocials.map((s) => (
                      <a
                        key={s.label}
                        href={s.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-sm border border-[#f5f0e8]/15 px-3.5 py-2 font-mono-script text-[10px] uppercase tracking-[0.18em] text-[#f5f0e8]/85 transition hover:border-[#d4a359] hover:text-[#d4a359]"
                      >
                        {s.label} <ArrowUpRight className="h-3 w-3" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="lg:col-span-7">
              <ContactForm fallbackEmail={profile.email} />
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-[#f5f0e8]/10 bg-[#09090b] py-10">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-6 md:flex-row md:items-center md:justify-between md:px-10 font-mono-script text-[10px] uppercase tracking-[0.22em] text-[#6e6a62]">
          <p>
            © {new Date().getFullYear()} {profile.name}. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            {dataSource === "seed" && (
              <span className="text-[#d4a359]/80">Preview Data Mode</span>
            )}
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 transition hover:text-[#d4a359]"
            >
              <Lock className="h-3 w-3" /> Admin Login
            </Link>
          </div>
        </div>
      </footer>

      {/* Work Detail Modal */}
      <WorkModal work={selectedWork} onClose={() => setSelectedWork(null)} />

      {/* Showreel Modal */}
      {reelOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 md:p-8 backdrop-blur-md"
          onClick={() => setReelOpen(false)}
        >
          <div
            className="relative w-full max-w-5xl rounded-sm border border-[#f5f0e8]/15 bg-[#09090b] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setReelOpen(false)}
              className="absolute top-3 right-3 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#f5f0e8]/20 bg-black/75 text-[#f5f0e8] hover:border-[#d4a359] hover:text-[#d4a359] cursor-pointer"
              aria-label="Close showreel"
            >
              <X className="h-4 w-4" />
            </button>
            <div className="aspect-[16/9] w-full">
              {reelEmbedUrl ? (
                <iframe
                  src={reelEmbedUrl}
                  title="Director Showreel"
                  className="h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center p-8 text-center">
                  <p className="font-display text-3xl text-[#f5f0e8]">
                    Director&apos;s Showreel
                  </p>
                  <a
                    href={profile.showreelUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-4 inline-flex items-center gap-2 rounded-sm bg-[#d4a359] px-5 py-2.5 font-mono-script text-xs uppercase tracking-[0.2em] text-[#09090b]"
                  >
                    Open Showreel <ArrowUpRight className="h-4 w-4" />
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
