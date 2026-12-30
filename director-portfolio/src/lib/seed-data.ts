import type {
  AwardItem,
  ProfileData,
  ScreenplayItem,
  WorkItem,
} from "@/types/portfolio";

export const SEED_PROFILE: ProfileData = {
  name: "NITHISH WARAN S",
  shortName: "NWS",
  tagline: "Director & Screenwriter",
  roles: ["Director", "Screenwriter", "Visual Storyteller"],
  heroHeadline: "Stories framed in silence, shadow, and human truth.",
  heroSubheadline:
    "Independent filmmaker and writer crafting grounded, emotionally resonant cinema — from intimate character dramas to atmospheric neo-noir narratives rooted in everyday South Indian life.",
  availability: "Open for collaborations, writing rooms & short/feature projects",
  location: "Chennai, India",
  email: "nithishwaran.film@gmail.com",
  phone: "+91 98765 43210",
  representation: "Independent / Direct Representation",
  portraitUrl: "",
  showreelUrl: "",
  shortBio:
    "Nithish Waran S is an aspiring film director and screenwriter drawn to morally layered characters, quiet tension, and the poetry of everyday spaces.",
  fullBio:
    "Driven by a deep love for world cinema and rooted regional storytelling, Nithish Waran S writes and directs narratives that linger long after the credits roll. His work explores memory, ambition, alienation, and the fragile bonds that define ordinary lives placed in extraordinary moments.\n\nOver the past four years, he has written three short screenplays, a limited-series pilot, and a feature-length neo-noir drama currently in its second draft. Whether blocking a single-take dialogue scene inside a midnight bus or shaping the emotional arc of a 110-page script, he treats every frame as a sentence — favoring visual subtext, deliberate pacing, and lived-in performances over exposition.",
  directorStatement:
    "Cinema is at its most powerful when it trusts the audience to sit with ambiguity. I want to build worlds that smell like monsoon asphalt, hum with unspoken regret, and illuminate the quiet grace of people trying to be understood.",
  influences: [
    "Mani Ratnam",
    "Vetrimaaran",
    "Wong Kar-wai",
    "Denis Villeneuve",
    "Bong Joon-ho",
    "Céline Sciamma",
    "Asghar Farhadi",
  ],
  disciplines: [
    "Narrative Direction",
    "Feature Screenwriting",
    "Story Development",
    "Visual Treatment & Lookbooks",
    "Shot Design & Blocking",
    "Script Doctoring",
  ],
  socials: {
    instagram: "https://instagram.com/",
    imdb: "https://imdb.com/",
    letterboxd: "https://letterboxd.com/",
    vimeo: "https://vimeo.com/",
    youtube: "https://youtube.com/",
    linkedin: "https://linkedin.com/",
    twitter: "",
  },
  updatedAt: new Date().toISOString(),
};

export const SEED_WORKS: WorkItem[] = [
  {
    id: "work-last-bus-home",
    title: "The Last Bus Home",
    category: "Short Film",
    year: "2025",
    runtime: "14 MIN",
    role: "Writer & Director",
    language: "Tamil · English Sub",
    status: "Festival Circuit",
    logline:
      "During a midnight downpour, two estranged brothers share the final bus across the city — and a silence that finally breaks before the last stop.",
    synopsis:
      "When an unexpected hospital call forces Karthik and his younger brother Arun onto the same late-night MTC bus, years of unspoken resentment collide inside the dim fluorescent glow of the carriage. As the rain intensifies outside, small gestures reveal how much both have changed — and what remains unforgivable.",
    directorNote:
      "We shot inside a moving bus at 2 AM with practical sodium lighting and long static takes, letting the rhythm of wipers and distant traffic carry the emotional turns before the dialogue catches up.",
    posterUrl: "",
    videoUrl: "",
    aspectRatio: "2.39:1",
    format: "Digital · 4K Anamorphic",
    laurels: [
      "Official Selection — Madras Independent Film Festival 2025",
      "Best Screenplay Finalist — South Shore Shorts 2025",
      "Jury Mention (Sound & Atmosphere) — FrameByFrame Chennai",
    ],
    credits: [
      { role: "Writer & Director", name: "Nithish Waran S" },
      { role: "Cinematography", name: "Pranav Raj" },
      { role: "Editor", name: "Kavya Subramanian" },
      { role: "Sound Design", name: "Rohan Dev" },
      { role: "Original Score", name: "Siddharth Menon" },
      { role: "Producer", name: "Nithish Waran S" },
    ],
    featured: true,
    order: 0,
  },
  {
    id: "work-echoes-in-amber",
    title: "Echoes in Amber",
    category: "Short Film",
    year: "2024",
    runtime: "09 MIN",
    role: "Writer & Director",
    language: "Tamil · English Sub",
    status: "Released",
    logline:
      "An aging cassette restorer discovers an unlabeled wedding tape from 1994 that forces him to confront a promise he never kept.",
    synopsis:
      "Tucked inside a narrow lane of old repair shops in Triplicane, Manohar spends his days rescuing fragile voices from magnetic tape. One humid afternoon, a reel arrives with no name and a familiar melody humming beneath the static.",
    directorNote:
      "Built around tactile close-ups, warm tungsten palettes, and the physical hiss of analog audio. The film is a quiet meditation on memory as something we continually rewrite.",
    posterUrl: "",
    videoUrl: "",
    aspectRatio: "1.85:1",
    format: "Digital · 4K Spherical",
    laurels: [
      "Official Selection — IndieReel Showcase 2024",
      "Best Editing — Deccan Student Film Circle 2024",
    ],
    credits: [
      { role: "Writer & Director", name: "Nithish Waran S" },
      { role: "Cinematography", name: "Arjun Balaji" },
      { role: "Editor", name: "Meenakshi R." },
      { role: "Sound Design", name: "Vignesh Kumar" },
    ],
    featured: true,
    order: 1,
  },
  {
    id: "work-salt-and-concrete",
    title: "Salt & Concrete",
    category: "Documentary",
    year: "2024",
    runtime: "12 MIN",
    role: "Director & Researcher",
    language: "Tamil · English Sub",
    status: "Post-Production",
    logline:
      "An observational portrait of coastal night-shift workers watching a glass skyline rise over the shoreline they grew up calling home.",
    synopsis:
      "Blending sparse narration with ambient soundscapes, Salt & Concrete moves between dawn harbor auctions and midnight construction towers, tracing the quiet collision of livelihood, memory, and rapid urban expansion.",
    directorNote:
      "No talking heads, no forced nostalgia — only patience, framing, and letting people speak on their own terms.",
    posterUrl: "",
    videoUrl: "",
    aspectRatio: "16:9",
    format: "Digital · Handheld",
    laurels: ["Work-in-Progress Grant — Coastal Voices Lab 2024"],
    credits: [
      { role: "Direction & Research", name: "Nithish Waran S" },
      { role: "Camera & Field Audio", name: "Deepak Narayanan" },
      { role: "Edit Consultant", name: "Kavya Subramanian" },
    ],
    featured: false,
    order: 2,
  },
  {
    id: "work-midnight-brew",
    title: "After Hours — Spec Film",
    category: "Commercial / Spec",
    year: "2025",
    runtime: "01 MIN 30 SEC",
    role: "Director & Concept",
    language: "Ambient / Visual",
    status: "Released",
    logline:
      "A moody, rhythmic visual spot capturing the stillness of a 24-hour South Indian filter coffee stall through the eyes of night-shift strangers.",
    synopsis:
      "Conceived as a director's spec piece exploring high-contrast night lighting, slow-motion steam textures, and diegetic sound rhythm — turning an ordinary brass tumbler pour into a cinematic ritual.",
    directorNote:
      "Every cut hits on a real-world sound: a steel vessel clink, a scooter indicator, rain drumming on corrugated tin.",
    posterUrl: "",
    videoUrl: "",
    aspectRatio: "2.39:1",
    format: "Digital · 4K 60fps",
    laurels: ["Featured — Visual Storytellers India Curated Pick"],
    credits: [
      { role: "Director & Concept", name: "Nithish Waran S" },
      { role: "Cinematography", name: "Pranav Raj" },
      { role: "Colorist", name: "Harish Shankar" },
    ],
    featured: false,
    order: 3,
  },
  {
    id: "work-paper-boats",
    title: "Paper Boats in October",
    category: "Music Video",
    year: "2023",
    runtime: "04 MIN 18 SEC",
    role: "Director",
    language: "Tamil",
    status: "Released",
    logline:
      "An intimate visual poem for an independent acoustic single following a young woman returning to her childhood home before it is sold.",
    synopsis:
      "Shot entirely during golden hour and blue hour with natural light, the piece balances gentle camera movement with nostalgic match-cuts bridging twenty years inside a single courtyard.",
    directorNote:
      "Inspired by the warmth of old family photographs and the fleeting blue light right after dusk.",
    posterUrl: "",
    videoUrl: "",
    aspectRatio: "1.66:1",
    format: "Digital · Vintage Primes",
    laurels: [],
    credits: [
      { role: "Director", name: "Nithish Waran S" },
      { role: "Music Artist", name: "Kavin & The Rain Collective" },
      { role: "DOP", name: "Arjun Balaji" },
    ],
    featured: false,
    order: 4,
  },
];

export const SEED_SCREENPLAYS: ScreenplayItem[] = [
  {
    id: "script-glass-harbor",
    title: "GLASS HARBOR",
    format: "Feature Screenplay",
    genre: "Neo-Noir / Crime Drama",
    pages: 108,
    year: "2026",
    status: "Second Draft",
    logline:
      "When a junior shipping clerk uncovers a ledger of missing containers, he has forty-eight hours to expose the dockside syndicate before his own brother becomes the fall guy.",
    synopsis:
      "Set across one humid weekend in a port city, Glass Harbor weaves a slow-burn moral thriller around family loyalty, institutional rot, and the cost of looking the other way. Structured across three taut nights leading to a monsoon dawn.",
    excerpt: `EXT. PORT ROAD - NIGHT (RAIN)

Sodium lamps bleed amber across wet tarmac. A lone freight truck idles, diesel smoke curling into the dark.

Inside the gatehouse, VIKRAM (26) stares at a manifest sheet. One column of ink is smudged — deliberately.

                SECURITY GUARD (O.S.)
        You're still here, kid?

Vikram folds the page cleanly into his palm.

                VIKRAM
        Just counting what shouldn't be missing.`,
    coWriters: "",
    order: 0,
  },
  {
    id: "script-sunday-letters",
    title: "SUNDAY LETTERS",
    format: "Short Screenplay",
    genre: "Drama / Coming-of-Age",
    pages: 18,
    year: "2025",
    status: "Shooting Script",
    logline:
      "Every Sunday, a college dropout writes letters to his future self from a quiet terrace — until his estranged father accidentally reads the latest one.",
    synopsis:
      "An intimate two-hander driven by restraint and warmth. Over the course of one golden-hour afternoon, pride gives way to an unexpected conversation between two men who speak different emotional languages.",
    excerpt: `EXT. APARTMENT TERRACE - DUSK

Laundry snaps softly against a copper sky. A blue plastic chair faces the railway line.

On the parapet sits a stack of rubber-banded envelopes. Only the top one is unsealed.

Down the stairwell, a faint metallic clink — keys, approaching slowly.`,
    coWriters: "",
    order: 1,
  },
  {
    id: "script-dead-frequency",
    title: "DEAD FREQUENCY",
    format: "Pilot / Series",
    genre: "Psychological Mystery",
    pages: 52,
    year: "2025",
    status: "In Development",
    logline:
      "A nocturnal radio host in a sleepy hill town starts receiving late-night calls predicting accidents that haven't happened yet — each one tied to a night she tried to forget.",
    synopsis:
      "An atmospheric six-part limited series balancing grounded police procedural tension with slow-building psychological dread.",
    excerpt: `INT. RADIO BOOTH - 02:14 AM

The ON AIR bulb hums red. Outside the glass, the control room is empty.

Line Two blinks silently. Once. Twice. Three times.

ANANYA (29) lifts the receiver — doesn't speak. Just breathes with the static.`,
    coWriters: "",
    order: 2,
  },
  {
    id: "script-red-soil-quiet-sky",
    title: "RED SOIL, QUIET SKY",
    format: "Feature Screenplay",
    genre: "Rural Drama / Ensemble",
    pages: 96,
    year: "2024",
    status: "First Draft",
    logline:
      "During a scorching drought, a retired schoolteacher and a stubborn young surveyor clash over a forgotten subterranean canal that could save one village — or divide two.",
    synopsis:
      "An ensemble character study rooted in landscape, quiet humor, and generational memory.",
    excerpt: `EXT. DRY RESERVOIR - HIGH NOON

Cracked clay stretches like a pale mosaic toward distant palms. Heat shimmers off a rusted sluice gate.

A surveyor's red flag snaps against an empty sky.`,
    coWriters: "K. Madhavan",
    order: 3,
  },
];

export const SEED_AWARDS: AwardItem[] = [
  {
    id: "award-1",
    year: "2025",
    festival: "Madras Independent Film Festival",
    honor: "Official Selection — Narrative Short",
    projectTitle: "The Last Bus Home",
    category: "Direction & Screenplay",
    order: 0,
  },
  {
    id: "award-2",
    year: "2025",
    festival: "South Shore Shorts Showcase",
    honor: "Finalist — Best Original Short Screenplay",
    projectTitle: "The Last Bus Home",
    category: "Screenwriting",
    order: 1,
  },
  {
    id: "award-3",
    year: "2025",
    festival: "Regional Screenwriters Circle",
    honor: "Semi-Finalist — Feature Script Lab",
    projectTitle: "Glass Harbor",
    category: "Feature Screenplay",
    order: 2,
  },
  {
    id: "award-4",
    year: "2024",
    festival: "Coastal Voices Documentary Lab",
    honor: "Work-in-Progress Micro-Grant Recipient",
    projectTitle: "Salt & Concrete",
    category: "Documentary",
    order: 3,
  },
  {
    id: "award-5",
    year: "2024",
    festival: "Deccan Student Film Circle",
    honor: "Best Editing & Atmosphere Citation",
    projectTitle: "Echoes in Amber",
    category: "Short Film",
    order: 4,
  },
];
