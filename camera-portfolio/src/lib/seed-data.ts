import type { DopProfile, DopWork, GearItem } from "@/types/dop";

export const SEED_DOP_PROFILE: DopProfile = {
  name: "NITHISH WARAN S",
  monogram: "NWS",
  title: "Cinematographer & Video Editor",
  roles: ["Cinematographer", "Video Editor", "Colorist"],
  heroHeadline: "",
  heroSubheadline: "",
  telemetryLine: "4K / 6K RAW · 24.000 FPS · RESOLVE GRADE · 2.39:1",
  availability: "Available for projects",
  baseLocation: "Chennai, India",
  travelReady: "",
  email: "",
  phone: "",
  portraitUrl: "/images/IMG_8581.PNG",
  reelUrl: "",
  reelYear: "",
  reelRuntime: "",
  visualPhilosophy: "",
  bio: "",
  specialties: [],
  craftTicker: [
    "CINEMATOGRAPHY",
    "VIDEO EDITING",
    "COLOR GRADING",
    "ANAMORPHIC 2.39:1",
    "24.000 FPS",
    "SOUND-LED CUTS",
  ],
  services: [
    {
      num: "01",
      title: "Cinematography",
      tag: "On Set",
      desc: "Atmospheric framing, natural and practical lighting, and disciplined camera movement crafted for narrative shorts, independent features, and observational documentaries.",
      deliverables: [
        "Shot Lists",
        "Lighting Plots",
        "Anamorphic / Spherical",
        "Handheld & Gimbal",
      ],
    },
    {
      num: "02",
      title: "Video Editing",
      tag: "Timeline",
      desc: "Rhythmic narrative pacing, sound-led cuts, and clean visual storytelling shaped from rough assembly through final locked picture.",
      deliverables: [
        "Offline & Online",
        "Sound-Led Pacing",
        "Narrative Assembly",
        "Trailers & Cuts",
      ],
    },
    {
      num: "03",
      title: "Color Grading",
      tag: "Finishing",
      desc: "Film-emulation contrast, rich shadow density, and natural skin tones built with disciplined color pipelines inside DaVinci Resolve Studio.",
      deliverables: [
        "DaVinci Resolve",
        "Show LUTs",
        "Skin Balance",
        "Print Emulation",
      ],
    },
    {
      num: "04",
      title: "Brand & Reels",
      tag: "Commercial",
      desc: "High-impact product spots, brand films, and stylized music videos tailored to move seamlessly from widescreen cinema to vertical social.",
      deliverables: [
        "Commercial Spots",
        "Music Videos",
        "Spec Films",
        "Social Cutdowns",
      ],
    },
  ],
  processSteps: [
    {
      step: "01",
      title: "Brief & Discovery",
      desc: "Understand your story, audience, visual references, timeline, and final delivery format.",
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
  ],
  socials: {
    instagram: "",
    vimeo: "",
    youtube: "",
    imdb: "",
    behance: "",
    linkedin: "",
  },
  updatedAt: new Date().toISOString(),
};

export const SEED_DOP_WORKS: DopWork[] = [];

export const SEED_DOP_GEAR: GearItem[] = [];
