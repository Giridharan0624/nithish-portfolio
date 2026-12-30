"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useScroll,
  useSpring,
} from "framer-motion";
import {
  Aperture,
  ArrowUpRight,
  Camera,
  Film,
  Lock,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  MonitorPlay,
  Palette,
  Phone,
  Play,
  SlidersHorizontal,
  Sparkles,
  Sun,
  X,
} from "lucide-react";
import { fetchDopSnapshot } from "@/lib/firebase/dop-service";
import {
  SEED_DOP_GEAR,
  SEED_DOP_PROFILE,
  SEED_DOP_WORKS,
} from "@/lib/seed-data";
import { getVideoEmbedUrl, isDirectVideoUrl } from "@/lib/media";
import type { DopProfile, DopWork, GearItem } from "@/types/dop";
import { CinemaIntro } from "./CinemaIntro";
import { DopWorkModal } from "./DopWorkModal";
import { DopContactForm } from "./DopContactForm";
import { GearWireframe } from "./GearWireframe";

const CRAFT_TICKER = [
  "CINEMATOGRAPHY",
  "VIDEO EDITING",
  "ANAMORPHIC 2.39:1",
  "COLOR GRADING",
  "24.000 FPS",
  "SOUND-LED CUTS",
  "NATURAL LIGHT",
  "DAVINCI RESOLVE",
  "PREMIERE PRO",
  "HANDHELD NARRATIVE",
];

const SERVICES_LIST = [
  {
    num: "01",
    title: "Cinematography",
    tag: "On Set",
    desc: "Atmospheric framing, natural and practical lighting, and disciplined camera movement crafted for narrative shorts, independent features, and observational documentaries.",
    deliverables: ["Shot Lists", "Lighting Plots", "Anamorphic / Spherical", "Handheld & Gimbal"],
  },
  {
    num: "02",
    title: "Video Editing",
    tag: "Timeline",
    desc: "Rhythmic narrative pacing, sound-led cuts, and clean visual storytelling shaped from rough assembly through final locked picture.",
    deliverables: ["Offline & Online", "Sound-Led Pacing", "Narrative Assembly", "Trailers & Cuts"],
  },
  {
    num: "03",
    title: "Color Grading",
    tag: "Finishing",
    desc: "Film-emulation contrast, rich shadow density, and natural skin tones built with disciplined color pipelines inside DaVinci Resolve Studio.",
    deliverables: ["DaVinci Resolve", "Show LUTs", "Skin Balance", "Print Emulation"],
  },
  {
    num: "04",
    title: "Brand & Reels",
    tag: "Commercial",
    desc: "High-impact product spots, brand films, and stylized music videos tailored to move seamlessly from widescreen cinema to vertical social.",
    deliverables: ["Commercial Spots", "Music Videos", "Spec Films", "Social Cutdowns"],
  },
];

const PROCESS_STEPS = [
  {
    step: "01",
    title: "Brief & Discovery",
    desc: "Understand your story, audience, references, timeline, and final delivery format.",
  },
  {
    step: "02",
    title: "Visual Plan",
    desc: "Lock shot list, lens character, lighting mood, and pacing rhythm before shoot day.",
  },
  {
    step: "03",
    title: "Production",
    desc: "Focused, adaptable cinematography capturing intentional light, texture, and performance.",
  },
  {
    step: "04",
    title: "Edit & Sound",
    desc: "Shape the emotional arc on the timeline with tight cuts, sound design, and tempo.",
  },
  {
    step: "05",
    title: "Grade & Delivery",
    desc: "Final DaVinci color grade and master exports ready for festivals, web, or broadcast.",
  },
];

const EASE = [0.22, 1, 0.36, 1] as const;

export function DopPortfolioView() {
  const [profile, setProfile] = useState<DopProfile>(SEED_DOP_PROFILE);
  const [works, setWorks] = useState<DopWork[]>(SEED_DOP_WORKS);
  const [gear, setGear] = useState<GearItem[]>(SEED_DOP_GEAR);
  const [source, setSource] = useState<"loading" | "firestore" | "seed">(
    "loading"
  );

  const [activeCategory, setActiveCategory] = useState("All");
  const [activeGearTab, setActiveGearTab] = useState<string>("All");
  const [activeGearId, setActiveGearId] = useState<string>(
    SEED_DOP_GEAR[0]?.id ?? ""
  );
  const [activeServiceNum, setActiveServiceNum] = useState<string>("01");
  const [selectedWork, setSelectedWork] = useState<DopWork | null>(null);
  const [hoveredWorkId, setHoveredWorkId] = useState<string>(
    SEED_DOP_WORKS[0]?.id ?? ""
  );
  const [reelOpen, setReelOpen] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("");
  const [introDone, setIntroDone] = useState(false);

  // Scroll-linked timeline spine draw
  const timelineRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress: timelineProgress } = useScroll({
    target: timelineRef,
    offset: ["start 75%", "end 70%"],
  });
  const spineScaleY = useSpring(timelineProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  useEffect(() => {
    let mounted = true;
    fetchDopSnapshot().then((snap) => {
      if (!mounted) return;
      setProfile(snap.profile);
      setWorks(snap.works);
      setGear(snap.gear);
      setSource(snap.source);
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    const sectionIds = [
      "hero",
      "work",
      "about",
      "services",
      "kit",
      "process",
      "contact",
    ];
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
      const pos = window.scrollY + window.innerHeight * 0.38;
      let current = "";
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        if (el.offsetTop <= pos) {
          current = id === "hero" ? "" : `#${id}`;
        }
      }
      if (
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 70
      ) {
        current = "#contact";
      }
      setActiveSection(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(works.map((w) => w.category)))],
    [works]
  );

  const filteredWorks = useMemo(
    () =>
      activeCategory === "All"
        ? works
        : works.filter((w) => w.category === activeCategory),
    [works, activeCategory]
  );

  const previewWork = useMemo(() => {
    const found = filteredWorks.find((w) => w.id === hoveredWorkId);
    return found ?? filteredWorks[0] ?? null;
  }, [filteredWorks, hoveredWorkId]);

  // Distinct cinematic mood palette per project when no still is uploaded yet
  const WORK_MOODS = [
    "from-[#2c1f10] via-[#121114] to-[#080809]", // Amber Sodium Night
    "from-[#231812] via-[#140e0c] to-[#080809]", // Roasted Espresso Tungsten
    "from-[#1b222c] via-[#0e1217] to-[#080809]", // October Blue Hour
    "from-[#121f24] via-[#0b1114] to-[#080809]", // Coastal Harbor Teal
    "from-[#1e1a24] via-[#110f14] to-[#080809]", // Nocturne Chiaroscuro
  ];

  const gearCategories = useMemo(
    () => ["All", ...Array.from(new Set(gear.map((g) => g.category)))],
    [gear]
  );

  const filteredGear = useMemo(
    () =>
      activeGearTab === "All"
        ? gear
        : gear.filter((g) => g.category === activeGearTab),
    [gear, activeGearTab]
  );

  const showcaseGear = useMemo(() => {
    const found = filteredGear.find((g) => g.id === activeGearId);
    return found ?? filteredGear[0] ?? null;
  }, [filteredGear, activeGearId]);

  const reelEmbedUrl = getVideoEmbedUrl(profile.reelUrl);
  const reelIsDirectVideo = isDirectVideoUrl(profile.reelUrl);

  const socials = useMemo(() => {
    return [
      { label: "Instagram", url: profile.socials.instagram },
      { label: "Vimeo", url: profile.socials.vimeo },
      { label: "YouTube", url: profile.socials.youtube },
      { label: "IMDb", url: profile.socials.imdb },
      { label: "LinkedIn", url: profile.socials.linkedin },
    ].filter((s) => s.url && s.url.trim().length > 0);
  }, [profile.socials]);

  const whatsappDigits = (profile.phone || "").replace(/\D/g, "");
  const whatsappUrl = whatsappDigits
    ? `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
        `Hi ${profile.name}, I'd love to discuss a cinematography / editing project!`
      )}`
    : "";

  const craftTicker =
    profile.craftTicker && profile.craftTicker.length > 0
      ? profile.craftTicker
      : SEED_DOP_PROFILE.craftTicker;
  const servicesList =
    profile.services && profile.services.length > 0
      ? profile.services
      : SEED_DOP_PROFILE.services;
  const processSteps =
    profile.processSteps && profile.processSteps.length > 0
      ? profile.processSteps
      : SEED_DOP_PROFILE.processSteps;

  // Exact top-to-bottom section order
  const navLinks = [
    { label: "Work", href: "#work" },
    { label: "About", href: "#about" },
    { label: "Services", href: "#services" },
    { label: "Kit", href: "#kit" },
    { label: "Process", href: "#process" },
    { label: "Contact", href: "#contact" },
  ];

  return (
    <div className="relative min-h-screen bg-[#080809] text-[#f4f1ec]">
      {/* Cinematic Aperture / Shutter Intro */}
      <CinemaIntro
        name={profile.name}
        onComplete={() => setIntroDone(true)}
      />

      {/* Minimal Floating Bottom-Right CTA */}
      <motion.a
        href="#contact"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: introDone ? 1 : 0, y: introDone ? 0 : 16 }}
        transition={{ duration: 0.5, ease: EASE }}
        className="fixed bottom-6 right-5 z-30 inline-flex items-center gap-2 rounded-full bg-[#c8a96b] px-5 py-2.5 text-xs font-semibold tracking-wide text-[#080809] shadow-[0_6px_26px_rgba(200,169,107,0.32)] transition hover:bg-[#e0c790]"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-[#080809] animate-pulse" />
        Book Shoot
      </motion.a>

      {/* Clean Floating Pill Navbar (Scroll-Spy Glow, No Dot) */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: introDone ? 1 : 0, y: introDone ? 0 : -20 }}
        transition={{ duration: 0.6, ease: EASE }}
        className="fixed top-5 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-4xl"
      >
        <div
          className={`flex items-center justify-between rounded-full px-5 py-2.5 transition-all duration-300 ${
            scrolled ? "glass-pill shadow-2xl" : "glass-pill bg-[#0c0c0e]/45"
          }`}
        >
          <a href="#hero" className="flex items-center gap-2.5 group">
            <img
              src={profile.portraitUrl || "/images/IMG_8581.PNG"}
              alt={profile.name}
              className="h-7 w-7 rounded-full object-cover object-top border border-[#c8a96b]/65 transition-transform duration-300 group-hover:scale-105 shrink-0"
            />
            <span className="font-display text-base sm:text-lg tracking-[0.12em] text-[#f4f1ec] group-hover:text-[#c8a96b] transition-colors whitespace-nowrap">
              {profile.name.split(" ").slice(0, -1).join(" ")}{" "}
              <span className="text-[#c8a96b]">
                {profile.name.split(" ").slice(-1)[0]}
              </span>
            </span>
          </a>

          <nav className="hidden md:flex items-center gap-6">
            {navLinks.map((n) => {
              const isActive = activeSection === n.href;
              return (
                <a
                  key={n.href}
                  href={n.href}
                  className={`text-xs font-medium tracking-wide transition-all duration-300 ${
                    isActive
                      ? "text-[#e0c790] drop-shadow-[0_0_10px_rgba(200,169,107,0.85)]"
                      : "text-[#94908a] hover:text-[#f4f1ec]"
                  }`}
                >
                  {n.label}
                </a>
              );
            })}
            <Link
              href="/admin"
              className="inline-flex items-center gap-1 font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[#c8a96b] hover:text-[#e0c790]"
              title="Admin Studio"
            >
              <Lock className="h-3 w-3" /> Admin
            </Link>
          </nav>

          <button
            className="md:hidden p-1 text-[#f4f1ec]"
            onClick={() => setMobileMenu((v) => !v)}
            aria-label="Toggle menu"
          >
            {mobileMenu ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileMenu && (
          <div className="md:hidden mt-2.5 glass-pill rounded-2xl p-5 space-y-3 shadow-2xl">
            {navLinks.map((n) => {
              const isActive = activeSection === n.href;
              return (
                <a
                  key={n.href}
                  href={n.href}
                  onClick={() => setMobileMenu(false)}
                  className={`block text-sm font-medium transition-all ${
                    isActive
                      ? "text-[#e0c790] drop-shadow-[0_0_8px_rgba(200,169,107,0.8)]"
                      : "text-[#f4f1ec]/90 hover:text-[#c8a96b]"
                  }`}
                >
                  {n.label}
                </a>
              );
            })}
            <Link
              href="/admin"
              onClick={() => setMobileMenu(false)}
              className="inline-flex items-center gap-1.5 pt-2 font-mono-tech text-xs uppercase tracking-[0.18em] text-[#c8a96b]"
            >
              <Lock className="h-3.5 w-3.5" /> Admin
            </Link>
          </div>
        )}
      </motion.header>

      {/* 01 — HERO (Personal, Attractive, High-Impact) */}
      <section
        id="hero"
        className="hero-glow relative flex min-h-screen flex-col justify-between overflow-hidden pt-28 pb-0"
      >
        {/* Subtle viewfinder corner marks */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-5 md:inset-x-10 top-24 bottom-8"
        >
          <span className="absolute top-0 left-0 h-5 w-5 border-t border-l border-[#c8a96b]/30" />
          <span className="absolute top-0 right-0 h-5 w-5 border-t border-r border-[#c8a96b]/30" />
          <span className="absolute bottom-0 left-0 h-5 w-5 border-b border-l border-[#c8a96b]/30" />
          <span className="absolute bottom-0 right-0 h-5 w-5 border-b border-r border-[#c8a96b]/30" />
        </div>

        <div className="relative z-10 mx-auto my-auto grid w-full max-w-6xl gap-14 px-6 py-8 md:px-10 lg:grid-cols-12 lg:items-center">
          {/* Left — Who He Is & What He Does */}
          <div className="lg:col-span-7 space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: introDone ? 1 : 0, y: introDone ? 0 : 12 }}
              transition={{ duration: 0.55, delay: 0.04, ease: EASE }}
              className="inline-flex items-center gap-2.5 rounded-full border border-[#c8a96b]/30 bg-[#c8a96b]/[0.07] px-4 py-1.5 font-mono-tech text-[10px] uppercase tracking-[0.22em] text-[#e0c790]"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_#34d399]" />
              Available for Shoots &amp; Edits · {profile.baseLocation}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: introDone ? 1 : 0, y: introDone ? 0 : 22 }}
              transition={{ duration: 0.7, delay: 0.12, ease: EASE }}
              className="space-y-2"
            >
              <h1 className="font-display whitespace-nowrap text-[clamp(2.25rem,7.8vw,5.8rem)] leading-[0.9] tracking-[0.02em] text-[#f4f1ec]">
                {profile.name.split(" ").slice(0, -1).join(" ")}{" "}
                <span className="text-[#c8a96b]">
                  {profile.name.split(" ").slice(-1)[0]}
                </span>
              </h1>
              <p className="font-mono-tech text-xs sm:text-sm uppercase tracking-[0.22em] text-[#f4f1ec]/80">
                Cinematographer <span className="text-[#c8a96b] mx-1.5">/</span> Video Editor <span className="text-[#c8a96b] mx-1.5">/</span> Colorist
              </p>
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: introDone ? 1 : 0, y: introDone ? 0 : 18 }}
              transition={{ duration: 0.65, delay: 0.22, ease: EASE }}
              className="max-w-xl text-sm sm:text-base leading-relaxed text-[#a9a49c]"
            >
              I shoot and edit <span className="text-[#f4f1ec]">narrative films</span>,{" "}
              <span className="text-[#f4f1ec]">commercial spots</span>, and{" "}
              <span className="text-[#f4f1ec]">music videos</span> — turning real
              locations into atmospheric visual stories built with natural light,
              rhythmic cuts, and cinema-grade color.
            </motion.p>

            {/* Primary Actions */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: introDone ? 1 : 0, y: introDone ? 0 : 16 }}
              transition={{ duration: 0.6, delay: 0.3, ease: EASE }}
              className="flex flex-wrap items-center gap-3.5 pt-1"
            >
              <button
                onClick={() => setReelOpen(true)}
                className="inline-flex items-center gap-2.5 rounded-full bg-[#c8a96b] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#080809] shadow-[0_6px_28px_rgba(200,169,107,0.28)] transition hover:bg-[#e0c790] cursor-pointer"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                Watch Showreel ({profile.reelRuntime})
              </button>
              <a
                href="#work"
                className="inline-flex items-center gap-2 rounded-full border border-[#f4f1ec]/20 bg-[#f4f1ec]/[0.03] px-7 py-3.5 text-xs font-medium uppercase tracking-[0.16em] text-[#f4f1ec] transition hover:border-[#c8a96b] hover:text-[#c8a96b]"
              >
                Explore Work
              </a>
              <a
                href="#contact"
                className="px-2 py-2 font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[#94908a] transition hover:text-[#e0c790]"
              >
                Book →
              </a>
            </motion.div>

            {/* Instant Credibility Stats Row */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: introDone ? 1 : 0, y: introDone ? 0 : 14 }}
              transition={{ duration: 0.6, delay: 0.38, ease: EASE }}
              className="grid max-w-lg grid-cols-3 gap-4 border-t border-[#f4f1ec]/10 pt-6"
            >
              <div>
                <p className="font-display text-3xl sm:text-4xl leading-none text-[#f4f1ec]">
                  {works.length}+
                </p>
                <p className="mt-1 font-mono-tech text-[9px] uppercase tracking-[0.2em] text-[#94908a]">
                  Films &amp; Edits
                </p>
              </div>
              <div>
                <p className="font-display text-3xl sm:text-4xl leading-none text-[#f4f1ec]">
                  4K / 6K
                </p>
                <p className="mt-1 font-mono-tech text-[9px] uppercase tracking-[0.2em] text-[#94908a]">
                  Shoot &amp; Edit
                </p>
              </div>
              <div>
                <p className="font-display text-3xl sm:text-4xl leading-none text-[#c8a96b]">
                  2.39:1
                </p>
                <p className="mt-1 font-mono-tech text-[9px] uppercase tracking-[0.2em] text-[#94908a]">
                  Cinema Look
                </p>
              </div>
            </motion.div>
          </div>

          {/* Right — Rotating Lens Dial with Nithish Waran Portrait & Floating Tool Chips */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{
              opacity: introDone ? 1 : 0,
              scale: introDone ? 1 : 0.92,
            }}
            transition={{ duration: 0.85, delay: 0.22, ease: EASE }}
            className="lg:col-span-5 flex justify-center lg:justify-end"
          >
            <div className="relative flex items-center justify-center">
              {/* Floating Top-Left Camera Badge */}
              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
                className="hidden sm:flex items-center gap-2 rounded-full glass-pill px-3.5 py-1.5 font-mono-tech text-[9px] uppercase tracking-[0.18em] text-[#f4f1ec]/90 absolute -top-2 -left-4 z-20 shadow-xl"
              >
                <Camera className="h-3 w-3 text-[#c8a96b]" />
                Sony FX6 · ARRI
              </motion.div>

              {/* Floating Bottom-Right Editing Badge */}
              <motion.div
                animate={{ y: [0, 6, 0] }}
                transition={{
                  duration: 5.2,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: 0.6,
                }}
                className="hidden sm:flex items-center gap-2 rounded-full glass-pill px-3.5 py-1.5 font-mono-tech text-[9px] uppercase tracking-[0.18em] text-[#e0c790] absolute bottom-4 -right-3 z-20 shadow-xl"
              >
                <Aperture className="h-3 w-3 text-[#c8a96b]" />
                Resolve · Premiere
              </motion.div>

              <button
                onClick={() => setReelOpen(true)}
                className="group relative flex h-72 w-72 sm:h-96 sm:w-96 items-center justify-center rounded-full cursor-pointer"
                aria-label="Open showreel"
              >
                {/* Rotating precision optical dial */}
                <svg
                  viewBox="0 0 260 260"
                  fill="none"
                  className="animate-slow-spin absolute inset-0 h-full w-full text-[#f4f1ec]/20"
                >
                  <circle
                    cx="130"
                    cy="130"
                    r="124"
                    stroke="currentColor"
                    strokeWidth="1"
                  />
                  <circle
                    cx="130"
                    cy="130"
                    r="109"
                    stroke="#c8a96b"
                    strokeWidth="1"
                    strokeDasharray="3 10"
                    strokeOpacity="0.65"
                  />
                  {Array.from({ length: 24 }).map((_, i) => (
                    <line
                      key={i}
                      x1="130"
                      y1="10"
                      x2="130"
                      y2={i % 3 === 0 ? "22" : "16"}
                      stroke={i % 6 === 0 ? "#c8a96b" : "currentColor"}
                      strokeWidth="1"
                      transform={`rotate(${i * 15} 130 130)`}
                    />
                  ))}
                </svg>

                {/* Center circular portrait frame */}
                <div className="relative z-10 flex h-56 w-56 sm:h-72 sm:w-72 flex-col items-center justify-center overflow-hidden rounded-full border border-[#c8a96b]/30 bg-[#0e0e11] shadow-[0_0_60px_rgba(200,169,107,0.12)] transition duration-500 group-hover:border-[#c8a96b]/70">
                  {profile.portraitUrl ? (
                    <>
                      <img
                        src={profile.portraitUrl}
                        alt={profile.name}
                        className="h-full w-full object-cover object-top opacity-92 transition duration-700 group-hover:scale-105 group-hover:opacity-100"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080809]/70 via-transparent to-transparent" />
                      <span className="absolute bottom-4 inline-flex items-center gap-1.5 rounded-full border border-[#c8a96b]/50 bg-[#080809]/75 px-3 py-1 font-mono-tech text-[9px] uppercase tracking-[0.2em] text-[#c8a96b] opacity-0 backdrop-blur-sm transition duration-300 group-hover:opacity-100">
                        <Play className="h-2.5 w-2.5 fill-current" /> Play Reel
                      </span>
                    </>
                  ) : (
                    <div className="relative flex h-full w-full flex-col items-center justify-center bg-gradient-to-b from-[#1a1814] via-[#101012] to-[#080809] p-6 text-center">
                      <svg
                        viewBox="0 0 120 120"
                        fill="none"
                        className="h-28 w-28 sm:h-36 sm:w-36 text-[#c8a96b]/35 transition duration-500 group-hover:text-[#c8a96b]/55"
                        aria-hidden="true"
                      >
                        <circle cx="60" cy="44" r="21" fill="currentColor" />
                        <path
                          d="M22 108c4-22 20-34 38-34s34 12 38 34"
                          fill="currentColor"
                        />
                      </svg>
                      <div className="mt-1 space-y-0.5">
                        <p className="font-mono-tech text-[9px] uppercase tracking-[0.24em] text-[#e0c790]">
                          {profile.name}
                        </p>
                        <p className="font-mono-tech text-[8px] uppercase tracking-[0.2em] text-[#6d6963]">
                          Add Portrait in /admin
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Bottom lens readout */}
                <span className="absolute -bottom-7 font-mono-tech text-[9px] uppercase tracking-[0.26em] text-[#57544f]">
                  24 FPS · T1.5 · 2.39:1
                </span>
              </button>
            </div>
          </motion.div>
        </div>

        {/* Docked Craft Marquee Strip — Visible Immediately on Opening Hero */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: introDone ? 1 : 0, y: introDone ? 0 : 12 }}
          transition={{ duration: 0.65, delay: 0.45, ease: EASE }}
          className="relative z-10 mt-8 w-full overflow-hidden border-y border-[#f4f1ec]/[0.08] bg-[#0c0c0e]/90 py-3.5 backdrop-blur-sm"
        >
          <div className="animate-marquee items-center gap-12 font-mono-tech text-[11px] uppercase tracking-[0.28em] text-[#94908a]">
            {[...craftTicker, ...craftTicker].map((item, i) => (
              <span key={i} className="inline-flex items-center gap-12 shrink-0">
                <span>{item}</span>
                <span className="h-1 w-1 rounded-full bg-[#c8a96b]" />
              </span>
            ))}
          </div>
        </motion.div>
      </section>

      {/* 01 — SELECTED WORK (Interactive Index + Sticky Monitor Stage) */}
      <section id="work" className="py-24 md:py-32">
        <div className="mx-auto max-w-6xl px-6 md:px-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.65, ease: EASE }}
            className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between mb-14"
          >
            <div>
              <p className="font-mono-tech text-[10px] uppercase tracking-[0.3em] text-[#c8a96b]">
                01 / Selected Filmography
              </p>
              <h2 className="font-display mt-2 text-5xl sm:text-7xl leading-none text-[#f4f1ec]">
                WORK
              </h2>
            </div>

            {/* Animated sliding pill category filter */}
            <div className="flex flex-wrap gap-1.5 rounded-full border border-[#f4f1ec]/10 bg-[#0e0e11] p-1">
              {categories.map((cat) => {
                const isActive = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => {
                      setActiveCategory(cat);
                      const first =
                        cat === "All"
                          ? works[0]
                          : works.find((w) => w.category === cat);
                      if (first) setHoveredWorkId(first.id);
                    }}
                    className={`relative rounded-full px-4 py-1.5 font-mono-tech text-[10px] uppercase tracking-[0.16em] transition cursor-pointer ${
                      isActive
                        ? "text-[#080809] font-medium"
                        : "text-[#94908a] hover:text-[#f4f1ec]"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="workFilterPill"
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                        className="absolute inset-0 rounded-full bg-[#c8a96b]"
                      />
                    )}
                    <span className="relative z-10">{cat}</span>
                  </button>
                );
              })}
            </div>
          </motion.div>

          {filteredWorks.length === 0 ? (
            <div className="rounded-sm border border-[#f4f1ec]/10 bg-[#0e0e11] py-20 px-6 text-center space-y-3">
              <Aperture className="mx-auto h-8 w-8 text-[#c8a96b]/60" />
              <p className="font-display text-3xl text-[#f4f1ec]">
                No Projects Yet
              </p>
              <p className="text-xs text-[#94908a]">
                Add your films, reels, and edits from the Admin Studio.
              </p>
              <Link
                href="/admin"
                className="mt-2 inline-flex items-center gap-2 rounded-full border border-[#c8a96b]/45 px-5 py-2 font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#c8a96b] hover:bg-[#c8a96b] hover:text-[#080809] transition"
              >
                Open Admin Studio
              </Link>
            </div>
          ) : (
            <div className="grid gap-10 lg:grid-cols-12 items-start">
            {/* LEFT — Interactive Numbered Film Ledger */}
            <div className="lg:col-span-6 divide-y divide-[#f4f1ec]/10 border-t border-b border-[#f4f1ec]/10">
              {filteredWorks.map((work, i) => {
                const isActive = previewWork?.id === work.id;
                return (
                  <motion.button
                    key={work.id}
                    type="button"
                    initial={{ opacity: 0, x: -16 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.45, delay: i * 0.05, ease: EASE }}
                    onMouseEnter={() => setHoveredWorkId(work.id)}
                    onFocus={() => setHoveredWorkId(work.id)}
                    onClick={() => setSelectedWork(work)}
                    className={`group relative flex w-full items-center justify-between gap-4 py-6 px-3 text-left transition-colors duration-300 cursor-pointer ${
                      isActive ? "bg-[#c8a96b]/[0.05]" : "hover:bg-[#f4f1ec]/[0.02]"
                    }`}
                  >
                    {/* Active Left Gold Bar */}
                    <motion.span
                      initial={false}
                      animate={{
                        scaleY: isActive ? 1 : 0,
                        opacity: isActive ? 1 : 0,
                      }}
                      transition={{ duration: 0.28, ease: EASE }}
                      className="absolute left-0 top-3 bottom-3 w-[2px] origin-center bg-[#c8a96b]"
                    />

                    <div className="flex items-baseline gap-4 min-w-0">
                      <span
                        className={`font-mono-tech text-[11px] transition-colors ${
                          isActive ? "text-[#c8a96b]" : "text-[#57544f]"
                        }`}
                      >
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <div className="min-w-0">
                        <h3
                          className={`font-display text-3xl sm:text-4xl leading-none tracking-wide transition-all duration-300 truncate ${
                            isActive
                              ? "text-[#f4f1ec] translate-x-1"
                              : "text-[#f4f1ec]/65 group-hover:text-[#f4f1ec]"
                          }`}
                        >
                          {work.title}
                        </h3>
                        <p className="mt-1.5 font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#94908a]">
                          {work.category} <span className="text-[#57544f]">·</span>{" "}
                          {work.role} <span className="text-[#57544f]">·</span>{" "}
                          {work.year}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`shrink-0 inline-flex h-9 w-9 items-center justify-center rounded-full border transition-all duration-300 ${
                        isActive
                          ? "border-[#c8a96b] bg-[#c8a96b] text-[#080809] translate-x-0"
                          : "border-[#f4f1ec]/15 text-[#94908a] group-hover:border-[#c8a96b] group-hover:text-[#c8a96b]"
                      }`}
                    >
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </motion.button>
                );
              })}
            </div>

            {/* RIGHT — Sticky Animated Cinema Monitor Preview Stage */}
            <div className="lg:col-span-6 lg:sticky lg:top-28">
              <div
                onClick={() => previewWork && setSelectedWork(previewWork)}
                className="group relative overflow-hidden rounded-sm border border-[#f4f1ec]/15 bg-[#0c0c0f] cursor-pointer shadow-2xl"
              >
                <AnimatePresence mode="wait">
                  {previewWork && (
                    <motion.div
                      key={previewWork.id}
                      initial={{ opacity: 0, scale: 1.04 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      transition={{ duration: 0.42, ease: EASE }}
                    >
                      {/* Widescreen Monitor Visual */}
                      <div
                        className={`relative aspect-[16/10] w-full overflow-hidden bg-gradient-to-br ${
                          WORK_MOODS[
                            works.findIndex((w) => w.id === previewWork.id) %
                              WORK_MOODS.length
                          ]
                        }`}
                      >
                        {previewWork.stillUrl ? (
                          <img
                            src={previewWork.stillUrl}
                            alt={previewWork.title}
                            className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                          />
                        ) : (
                          <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center">
                            {/* Subtle animated light flare */}
                            <motion.div
                              animate={{ opacity: [0.35, 0.65, 0.35] }}
                              transition={{
                                duration: 4,
                                repeat: Infinity,
                                ease: "easeInOut",
                              }}
                              className="pointer-events-none absolute -top-12 -right-12 h-56 w-56 rounded-full bg-[#c8a96b]/15 blur-3xl"
                            />
                            <Aperture className="h-9 w-9 text-[#c8a96b]/60 mb-3" />
                            <h3 className="font-display text-4xl sm:text-5xl tracking-wide text-[#f4f1ec]">
                              {previewWork.title}
                            </h3>
                            <p className="mt-2 font-mono-tech text-[10px] uppercase tracking-[0.26em] text-[#c8a96b]/85">
                              {previewWork.aspectRatio} · {previewWork.fpsAndShutter}
                            </p>
                          </div>
                        )}

                        {/* Monitor corner reticles */}
                        <span className="pointer-events-none absolute top-3 left-3 h-4 w-4 border-t border-l border-[#f4f1ec]/40" />
                        <span className="pointer-events-none absolute top-3 right-3 h-4 w-4 border-t border-r border-[#f4f1ec]/40" />
                        <span className="pointer-events-none absolute bottom-3 left-3 h-4 w-4 border-b border-l border-[#f4f1ec]/40" />
                        <span className="pointer-events-none absolute bottom-3 right-3 h-4 w-4 border-b border-r border-[#f4f1ec]/40" />

                        <div className="pointer-events-none absolute top-3.5 left-8 font-mono-tech text-[9px] uppercase tracking-[0.22em] text-[#f4f1ec]/80 flex items-center gap-1.5">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#e04f33]" />
                          {previewWork.runtime}
                        </div>

                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0c0c0f] via-transparent to-black/25" />
                      </div>

                      {/* Technical Readout Footer */}
                      <div className="p-6 space-y-4">
                        <p className="text-sm leading-relaxed text-[#a9a49c] line-clamp-2">
                          {previewWork.logline}
                        </p>

                        <div className="grid grid-cols-2 gap-3 border-t border-[#f4f1ec]/10 pt-4 font-mono-tech text-[10px]">
                          <div>
                            <span className="block text-[9px] uppercase tracking-[0.2em] text-[#57544f]">
                              Camera
                            </span>
                            <span className="text-[#f4f1ec]/90">
                              {previewWork.camera}
                            </span>
                          </div>
                          <div>
                            <span className="block text-[9px] uppercase tracking-[0.2em] text-[#57544f]">
                              Optics
                            </span>
                            <span className="text-[#f4f1ec]/90 truncate block">
                              {previewWork.lenses}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-1">
                          <span className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#c8a96b]">
                            {previewWork.colorPipeline.split("→")[1]?.trim() ||
                              previewWork.colorPipeline}
                          </span>
                          <span className="inline-flex items-center gap-1.5 font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#f4f1ec] group-hover:text-[#c8a96b] transition">
                            Open Specs <ArrowUpRight className="h-3.5 w-3.5" />
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
          )}
        </div>
      </section>

      {/* 02 — ABOUT (Crisp, Concise, Visual) */}
      <section
        id="about"
        className="border-t border-[#f4f1ec]/[0.08] bg-[#0b0b0d] py-24 md:py-32"
      >
        <div className="mx-auto max-w-6xl px-6 md:px-10">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.65, ease: EASE }}
            className="grid gap-12 lg:grid-cols-12 items-start"
          >
            <div className="lg:col-span-5">
              <p className="font-mono-tech text-[10px] uppercase tracking-[0.3em] text-[#c8a96b]">
                02 / About
              </p>
              <h2 className="font-display mt-2 text-5xl sm:text-6xl leading-[0.9] text-[#f4f1ec]">
                LIGHT IS THE <span className="text-[#c8a96b]">STORY.</span>
              </h2>
            </div>

            <div className="lg:col-span-7 space-y-6">
              <p className="text-lg md:text-xl font-light leading-relaxed text-[#f4f1ec]/90">
                “{profile.visualPhilosophy}”
              </p>
              <p className="text-sm leading-relaxed text-[#94908a]">
                {profile.bio.split("\n\n")[0]}
              </p>

              <div className="grid grid-cols-3 gap-3 sm:gap-4 border-t border-[#f4f1ec]/10 pt-6">
                <div>
                  <p className="font-display text-3xl sm:text-4xl text-[#c8a96b]">
                    {works.length}+
                  </p>
                  <p className="font-mono-tech text-[9px] uppercase tracking-[0.2em] text-[#94908a] mt-1">
                    Films &amp; Cuts
                  </p>
                </div>
                <div>
                  <p className="font-display text-3xl sm:text-4xl text-[#c8a96b]">
                    2.39:1
                  </p>
                  <p className="font-mono-tech text-[9px] uppercase tracking-[0.2em] text-[#94908a] mt-1">
                    Cinematography
                  </p>
                </div>
                <div>
                  <p className="font-display text-3xl sm:text-4xl text-[#c8a96b]">
                    RESOLVE
                  </p>
                  <p className="font-mono-tech text-[9px] uppercase tracking-[0.2em] text-[#94908a] mt-1">
                    Edit &amp; Grade
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 03 — SERVICES (Interactive Expanding Editorial Accordion) */}
      <section
        id="services"
        className="border-t border-[#f4f1ec]/[0.08] py-24 md:py-32"
      >
        <div className="mx-auto max-w-6xl px-6 md:px-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6, ease: EASE }}
            className="mb-14 flex flex-col gap-3 md:flex-row md:items-end md:justify-between"
          >
            <div>
              <p className="font-mono-tech text-[10px] uppercase tracking-[0.3em] text-[#c8a96b]">
                03 / Capabilities
              </p>
              <h2 className="font-display mt-2 text-5xl sm:text-7xl leading-none text-[#f4f1ec]">
                WHAT I DO
              </h2>
            </div>
            <p className="max-w-sm text-xs leading-relaxed text-[#94908a]">
              End-to-end visual craft — from the first light rigged on set to
              the final frame graded on the timeline.
            </p>
          </motion.div>

          <div className="divide-y divide-[#f4f1ec]/[0.09] border-t border-b border-[#f4f1ec]/[0.09]">
            {servicesList.map((svc, idx) => {
              const isOpen = activeServiceNum === svc.num;
              const Icon =
                idx === 0
                  ? Camera
                  : idx === 1
                  ? Film
                  : idx === 2
                  ? Palette
                  : Sparkles;
              return (
                <motion.div
                  key={svc.num}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: idx * 0.05, ease: EASE }}
                  onMouseEnter={() => setActiveServiceNum(svc.num)}
                  onClick={() => setActiveServiceNum(svc.num)}
                  className={`relative cursor-pointer transition-colors duration-300 ${
                    isOpen ? "bg-[#c8a96b]/[0.04]" : "hover:bg-[#f4f1ec]/[0.02]"
                  }`}
                >
                  {/* Animated left gold rail */}
                  <motion.span
                    initial={false}
                    animate={{
                      scaleY: isOpen ? 1 : 0,
                      opacity: isOpen ? 1 : 0,
                    }}
                    transition={{ duration: 0.28, ease: EASE }}
                    className="absolute left-0 top-0 bottom-0 w-[2px] origin-top bg-[#c8a96b]"
                  />

                  <div className="flex flex-col gap-4 py-7 px-4 md:px-6 md:flex-row md:items-center md:justify-between">
                    <div className="flex items-center gap-5 md:gap-8">
                      <span
                        className={`font-mono-tech text-xs transition-colors ${
                          isOpen ? "text-[#c8a96b]" : "text-[#57544f]"
                        }`}
                      >
                        {svc.num}
                      </span>
                      <div className="flex items-center gap-4">
                        <span
                          className={`inline-flex h-10 w-10 items-center justify-center rounded-full border transition-all duration-300 ${
                            isOpen
                              ? "border-[#c8a96b]/60 bg-[#c8a96b]/15 text-[#e0c790]"
                              : "border-[#f4f1ec]/12 text-[#57544f]"
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                        </span>
                        <h3
                          className={`font-display text-4xl sm:text-5xl leading-none tracking-wide transition-all duration-300 ${
                            isOpen
                              ? "text-[#f4f1ec] translate-x-1"
                              : "text-[#f4f1ec]/55"
                          }`}
                        >
                          {svc.title}
                        </h3>
                      </div>
                    </div>

                    <div className="flex items-center pl-10 md:pl-0">
                      <span
                        className={`rounded-full border px-3 py-1 font-mono-tech text-[9px] uppercase tracking-[0.22em] transition-colors ${
                          isOpen
                            ? "border-[#c8a96b]/45 text-[#e0c790]"
                            : "border-[#f4f1ec]/10 text-[#57544f]"
                        }`}
                      >
                        {svc.tag}
                      </span>
                    </div>
                  </div>

                  {/* Expandable Description + Deliverables Row */}
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        key="content"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.36, ease: EASE }}
                        className="overflow-hidden"
                      >
                        <div className="flex flex-col gap-6 pb-8 pl-4 pr-4 md:pl-[6.8rem] md:pr-6 lg:flex-row lg:items-end lg:justify-between">
                          <p className="max-w-xl text-sm leading-relaxed text-[#a9a49c]">
                            {svc.desc}
                          </p>
                          <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                            {svc.deliverables.map((del) => (
                              <span
                                key={del}
                                className="rounded-full border border-[#f4f1ec]/12 bg-[#141417] px-3 py-1 font-mono-tech text-[9px] uppercase tracking-[0.16em] text-[#f4f1ec]/80"
                              >
                                {del}
                              </span>
                            ))}
                            <a
                              href="#contact"
                              onClick={(e) => e.stopPropagation()}
                              className="ml-1 font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#c8a96b] hover:underline whitespace-nowrap"
                            >
                              Book →
                            </a>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 04 — CAMERA KIT (Animated Bento Spec Deck) */}
      <section
        id="kit"
        className="border-t border-[#f4f1ec]/[0.08] bg-[#0b0b0d] py-24 md:py-32"
      >
        <div className="mx-auto max-w-6xl px-6 md:px-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6, ease: EASE }}
            className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between mb-12"
          >
            <div>
              <p className="font-mono-tech text-[10px] uppercase tracking-[0.3em] text-[#c8a96b]">
                04 / Equipment &amp; Post Suite
              </p>
              <h2 className="font-display mt-2 text-5xl sm:text-7xl leading-none text-[#f4f1ec]">
                CAMERA KIT
              </h2>
              <p className="mt-3 font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#94908a]">
                {gear.length} Total{" "}
                <span className="text-[#57544f] mx-1.5">·</span>
                <span className="text-[#c8a96b]">
                  {gear.filter((g) => g.owned).length} Owner-Op
                </span>
                <span className="text-[#57544f] mx-1.5">·</span>
                {gear.filter((g) => !g.owned).length} Rental Exp.
              </p>
            </div>

            {/* Animated Sliding Pill Category Filter */}
            <div className="flex flex-wrap gap-1.5 rounded-full border border-[#f4f1ec]/10 bg-[#0e0e11] p-1">
              {gearCategories.map((gc) => {
                const isActive = activeGearTab === gc;
                const shortLabel =
                  gc === "Support & Movement"
                    ? "Movement"
                    : gc === "Monitoring & Workflow"
                    ? "Post / Monitor"
                    : gc === "Lenses & Optics"
                    ? "Lenses"
                    : gc === "Lighting & Grip"
                    ? "Lighting"
                    : gc;
                return (
                  <button
                    key={gc}
                    onClick={() => {
                      setActiveGearTab(gc);
                      const first =
                        gc === "All"
                          ? gear[0]
                          : gear.find((g) => g.category === gc);
                      if (first) setActiveGearId(first.id);
                    }}
                    className={`relative rounded-full px-3.5 py-1.5 font-mono-tech text-[10px] uppercase tracking-[0.14em] transition cursor-pointer ${
                      isActive
                        ? "text-[#080809] font-medium"
                        : "text-[#94908a] hover:text-[#f4f1ec]"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="kitFilterPill"
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 30,
                        }}
                        className="absolute inset-0 rounded-full bg-[#c8a96b]"
                      />
                    )}
                    <span className="relative z-10 whitespace-nowrap">
                      {shortLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          </motion.div>

          {filteredGear.length === 0 ? (
            <div className="rounded-sm border border-[#f4f1ec]/10 bg-[#0e0e11] py-16 px-6 text-center space-y-3">
              <Camera className="mx-auto h-8 w-8 text-[#c8a96b]/60" />
              <p className="font-display text-3xl text-[#f4f1ec]">
                No Equipment Listed Yet
              </p>
              <p className="text-xs text-[#94908a]">
                Add your cameras, lenses, lighting, and editing suite from the Admin Studio.
              </p>
            </div>
          ) : (
            <div className="grid gap-8 lg:grid-cols-12 items-start">
            {/* LEFT — Animated Equipment Selector Stack */}
            <div className="lg:col-span-5 divide-y divide-[#f4f1ec]/[0.08] border-t border-b border-[#f4f1ec]/[0.08]">
              {filteredGear.map((item, idx) => {
                const isSelected = showcaseGear?.id === item.id;
                const GearIcon =
                  item.category === "Cameras"
                    ? Camera
                    : item.category === "Lenses & Optics"
                    ? Aperture
                    : item.category === "Support & Movement"
                    ? SlidersHorizontal
                    : item.category === "Lighting & Grip"
                    ? Sun
                    : MonitorPlay;

                return (
                  <motion.button
                    key={item.id}
                    type="button"
                    initial={{ opacity: 0, x: -14 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{
                      duration: 0.4,
                      delay: Math.min(idx * 0.04, 0.22),
                      ease: EASE,
                    }}
                    onMouseEnter={() => setActiveGearId(item.id)}
                    onFocus={() => setActiveGearId(item.id)}
                    onClick={() => setActiveGearId(item.id)}
                    className={`group relative flex w-full items-center justify-between gap-3 py-4 px-3 text-left transition-colors duration-300 cursor-pointer ${
                      isSelected
                        ? "bg-[#c8a96b]/[0.06]"
                        : "hover:bg-[#f4f1ec]/[0.02]"
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="kitActiveBar"
                        transition={{
                          type: "spring",
                          stiffness: 400,
                          damping: 34,
                        }}
                        className="absolute left-0 top-2 bottom-2 w-[2px] bg-[#c8a96b]"
                      />
                    )}

                    <div className="flex items-center gap-3 min-w-0">
                      <GearIcon
                        className={`h-4 w-4 shrink-0 transition-colors ${
                          isSelected
                            ? "text-[#e0c790]"
                            : "text-[#57544f] group-hover:text-[#c8a96b]"
                        }`}
                      />
                      <div className="min-w-0">
                        <p
                          className={`text-sm font-medium truncate transition-all duration-300 ${
                            isSelected
                              ? "text-[#f4f1ec] translate-x-0.5"
                              : "text-[#94908a] group-hover:text-[#f4f1ec]"
                          }`}
                        >
                          {item.name}
                        </p>
                        <p className="font-mono-tech text-[9px] uppercase tracking-[0.18em] text-[#57544f]">
                          {item.category}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 font-mono-tech text-[8px] uppercase tracking-[0.16em] ${
                        item.owned
                          ? "bg-[#c8a96b]/15 text-[#e0c790]"
                          : "bg-[#f4f1ec]/[0.05] text-[#94908a]"
                      }`}
                    >
                      {item.owned ? "Owned" : "Rental"}
                    </span>
                  </motion.button>
                );
              })}
            </div>

            {/* RIGHT — Sticky Animated CAD Blueprint Showcase Stage */}
            <div className="lg:col-span-7 lg:sticky lg:top-28">
              <div className="relative overflow-hidden rounded-sm border border-[#f4f1ec]/12 bg-gradient-to-br from-[#121215] via-[#0b0b0e] to-[#080809] p-6 sm:p-8 shadow-2xl">
                {/* Animated subtle laser scanline sweeping vertically */}
                <motion.div
                  aria-hidden="true"
                  animate={{ y: ["-10%", "115%"] }}
                  transition={{
                    duration: 5.5,
                    repeat: Infinity,
                    ease: "linear",
                  }}
                  className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-transparent via-[#c8a96b]/[0.07] to-transparent"
                />

                <AnimatePresence mode="wait">
                  {showcaseGear && (
                    <motion.div
                      key={showcaseGear.id}
                      initial={{ opacity: 0, y: 14, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -10, scale: 0.98 }}
                      transition={{ duration: 0.38, ease: EASE }}
                      className="relative z-10 space-y-6"
                    >
                      {/* Stage Top Telemetry Bar */}
                      <div className="flex flex-wrap items-center justify-between gap-3 font-mono-tech text-[10px] uppercase tracking-[0.22em]">
                        <span className="text-[#c8a96b]">
                          SPEC //{" "}
                          {String(
                            gear.findIndex((g) => g.id === showcaseGear.id) + 1
                          ).padStart(2, "0")}{" "}
                          · {showcaseGear.category}
                        </span>
                        <span
                          className={`rounded-full border px-3 py-0.5 text-[9px] ${
                            showcaseGear.owned
                              ? "border-[#c8a96b]/45 bg-[#c8a96b]/12 text-[#e0c790]"
                              : "border-[#f4f1ec]/15 text-[#94908a]"
                          }`}
                        >
                          {showcaseGear.owned
                            ? "Owner-Operator Kit"
                            : "Rental Experience"}
                        </span>
                      </div>

                      {/* Giant Blueprint Wireframe Stage */}
                      <GearWireframe
                        category={showcaseGear.category}
                        name={showcaseGear.name}
                        large
                      />

                      {/* Title + Spec Chips */}
                      <div className="space-y-4">
                        <h3 className="font-display text-4xl sm:text-5xl leading-[0.95] tracking-wide text-[#f4f1ec]">
                          {showcaseGear.name}
                        </h3>

                        <div className="flex flex-wrap gap-2">
                          {showcaseGear.specs
                            .split("·")
                            .map((s) => s.trim())
                            .filter(Boolean)
                            .map((chip, cIdx) => (
                              <motion.span
                                key={chip}
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{
                                  duration: 0.3,
                                  delay: cIdx * 0.05,
                                  ease: EASE,
                                }}
                                className="rounded-sm border border-[#f4f1ec]/12 bg-[#08080a] px-3 py-1.5 font-mono-tech text-[10px] text-[#e0c790]/90"
                              >
                                {chip}
                              </motion.span>
                            ))}
                        </div>
                      </div>

                      {/* Action Footer */}
                      <div className="flex items-center justify-between border-t border-[#f4f1ec]/[0.08] pt-5">
                        <span className="font-mono-tech text-[9px] uppercase tracking-[0.22em] text-[#57544f]">
                          Hover or click items to inspect
                        </span>
                        <a
                          href="#contact"
                          className="inline-flex items-center gap-1.5 font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#c8a96b] hover:text-[#e0c790] transition"
                        >
                          Book With Kit <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
          )}
        </div>
      </section>

      {/* 05 — OUR PROCESS (Scroll-Linked Alternating Timeline) */}
      <section
        id="process"
        className="border-t border-[#f4f1ec]/[0.08] py-24 md:py-32"
      >
        <div className="mx-auto max-w-6xl px-6 md:px-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6, ease: EASE }}
            className="mb-16 md:text-center"
          >
            <p className="font-mono-tech text-[10px] uppercase tracking-[0.3em] text-[#c8a96b]">
              05 / Workflow
            </p>
            <h2 className="font-display mt-2 text-5xl sm:text-7xl leading-none text-[#f4f1ec]">
              OUR PROCESS
            </h2>
            <p className="mt-3 md:mx-auto max-w-md text-xs leading-relaxed text-[#94908a]">
              From initial creative brief to final DaVinci grade — every stage
              mapped like a clean editing timeline.
            </p>
          </motion.div>

          <div ref={timelineRef} className="relative mx-auto max-w-4xl">
            {/* Static subtle spine track */}
            <div
              aria-hidden="true"
              className="absolute left-5 md:left-1/2 top-2 bottom-2 w-px md:-translate-x-1/2 bg-[#f4f1ec]/10"
            />
            {/* Scroll-drawn glowing gold spine */}
            <motion.div
              aria-hidden="true"
              style={{ scaleY: spineScaleY, transformOrigin: "top" }}
              className="absolute left-5 md:left-1/2 top-2 bottom-2 w-[2px] md:-translate-x-1/2 bg-gradient-to-b from-[#c8a96b] via-[#e0c790] to-[#c8a96b]/60 shadow-[0_0_12px_rgba(200,169,107,0.65)]"
            />

            <div className="space-y-10 md:space-y-14">
              {processSteps.map((p, idx) => {
                const isLeft = idx % 2 === 0;
                return (
                  <motion.div
                    key={p.step}
                    initial={{ opacity: 0, y: 26 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.35 }}
                    transition={{ duration: 0.55, delay: 0.04, ease: EASE }}
                    className={`relative flex items-start md:items-center ${
                      isLeft ? "md:flex-row" : "md:flex-row-reverse"
                    }`}
                  >
                    {/* Glowing Node on Timeline Spine */}
                    <div className="absolute left-5 md:left-1/2 -translate-x-1/2 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-[#c8a96b]/60 bg-[#080809] shadow-[0_0_18px_rgba(200,169,107,0.28)]">
                      <span className="font-mono-tech text-[10px] font-medium text-[#e0c790]">
                        {p.step}
                      </span>
                    </div>

                    {/* Timeline Step Card */}
                    <div
                      className={`ml-14 md:ml-0 w-full md:w-[calc(50%-2.5rem)] ${
                        isLeft ? "md:pr-2 md:text-right" : "md:pl-2 md:text-left"
                      }`}
                    >
                      <div className="group rounded-sm border border-[#f4f1ec]/10 bg-[#101012] p-6 transition duration-300 hover:border-[#c8a96b]/55 hover:-translate-y-0.5">
                        <span className="font-mono-tech text-[9px] uppercase tracking-[0.24em] text-[#c8a96b]">
                          Stage {p.step}
                        </span>
                        <h3 className="font-display mt-1.5 text-3xl tracking-wide text-[#f4f1ec] group-hover:text-[#e0c790] transition-colors">
                          {p.title}
                        </h3>
                        <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#94908a]">
                          {p.desc}
                        </p>
                      </div>
                    </div>

                    {/* Empty spacer opposite side on desktop */}
                    <div className="hidden md:block md:w-[calc(50%-2.5rem)]" />
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 05 — CONTACT / BOOKING */}
      <section
        id="contact"
        className="border-t border-[#f4f1ec]/[0.08] bg-[#0b0b0d] py-24 md:py-32"
      >
        <div className="mx-auto max-w-6xl px-6 md:px-10">
          <div className="grid gap-12 lg:grid-cols-12">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.6, ease: EASE }}
              className="lg:col-span-5 space-y-6"
            >
              <p className="font-mono-tech text-[10px] uppercase tracking-[0.3em] text-[#c8a96b]">
                Booking
              </p>
              <h2 className="font-display text-6xl sm:text-7xl leading-[0.88] text-[#f4f1ec]">
                LET&apos;S <span className="text-[#c8a96b]">SHOOT.</span>
              </h2>
              <p className="text-sm leading-relaxed text-[#94908a]">
                Available for cinematography, video editing, and color grading
                bookings across narrative, commercial, and music video projects.
              </p>

              <div className="space-y-3 pt-2 text-sm text-[#f4f1ec]/90">
                <a
                  href={`mailto:${profile.email}`}
                  className="flex items-center gap-3 hover:text-[#c8a96b]"
                >
                  <Mail className="h-4 w-4 text-[#c8a96b]" />
                  {profile.email}
                </a>
                <a
                  href={`tel:${profile.phone.replace(/\s+/g, "")}`}
                  className="flex items-center gap-3 hover:text-[#c8a96b]"
                >
                  <Phone className="h-4 w-4 text-[#c8a96b]" />
                  {profile.phone}
                </a>
                <p className="flex items-center gap-3 text-[#94908a]">
                  <MapPin className="h-4 w-4 text-[#c8a96b]" />
                  {profile.baseLocation} · {profile.travelReady}
                </p>
              </div>

              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2.5 rounded-full border border-emerald-400/40 bg-emerald-500/10 px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-emerald-300 transition hover:bg-emerald-500 hover:text-[#080809]"
                >
                  <MessageCircle className="h-4 w-4" />
                  Chat on WhatsApp
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              )}

              {socials.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-2">
                  {socials.map((s) => (
                    <a
                      key={s.label}
                      href={s.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-full border border-[#f4f1ec]/15 px-3.5 py-1.5 font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#94908a] transition hover:border-[#c8a96b] hover:text-[#c8a96b]"
                    >
                      {s.label} <ArrowUpRight className="h-3 w-3" />
                    </a>
                  ))}
                </div>
              )}
            </motion.div>

            <div className="lg:col-span-7">
              <DopContactForm fallbackEmail={profile.email} />
            </div>
          </div>
        </div>
      </section>

      {/* MINIMAL FOOTER */}
      <footer className="border-t border-[#f4f1ec]/[0.08] py-8 pb-20 md:pb-8">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-6 md:flex-row md:items-center md:justify-between md:px-10 font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#57544f]">
          <p>© {new Date().getFullYear()} {profile.name}</p>
          <div className="flex items-center gap-5">
            {source === "seed" && (
              <span className="text-[#c8a96b]/80">Mock Preview</span>
            )}
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 hover:text-[#c8a96b]"
            >
              <Lock className="h-3 w-3" /> Admin
            </Link>
          </div>
        </div>
      </footer>

      <DopWorkModal work={selectedWork} onClose={() => setSelectedWork(null)} />

      {/* Showreel Modal */}
      {reelOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 p-4 md:p-8 backdrop-blur-md"
          onClick={() => setReelOpen(false)}
        >
          <div
            className="relative w-full max-w-5xl rounded-sm border border-[#f4f1ec]/15 bg-[#080809] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setReelOpen(false)}
              className="absolute top-3 right-3 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#f4f1ec]/20 bg-black/80 text-[#f4f1ec] hover:border-[#c8a96b] hover:text-[#c8a96b] cursor-pointer"
              aria-label="Close reel"
            >
              <X className="h-4 w-4" />
            </button>
            <div className="aspect-[16/9] w-full">
              {reelIsDirectVideo ? (
                <video
                  src={profile.reelUrl}
                  poster={profile.portraitUrl || undefined}
                  controls
                  autoPlay
                  playsInline
                  className="h-full w-full bg-black object-contain"
                />
              ) : reelEmbedUrl ? (
                <iframe
                  src={reelEmbedUrl}
                  title="DOP Showreel"
                  className="h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <div className="hero-glow flex h-full w-full flex-col items-center justify-center p-8 text-center">
                  <Aperture className="h-12 w-12 text-[#c8a96b] mb-3 animate-slow-spin" />
                  <h3 className="font-display text-4xl text-[#f4f1ec]">
                    SHOWREEL {profile.reelYear}
                  </h3>
                  <p className="mt-2 font-mono-tech text-xs text-[#94908a]">
                    {profile.telemetryLine} · {profile.reelRuntime}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
